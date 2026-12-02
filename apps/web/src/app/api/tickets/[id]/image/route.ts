import { eq } from "drizzle-orm";
import { fail, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { getStorage } from "@/lib/server/storage";
import { decodeBase64Image, sniffImageType } from "@/lib/server/image";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Photos are private: only staff, admins and the customer who uploaded them can view one. */
export const GET = route<Ctx>(async (_req, ctx) => {
    const user = await requireUser();
    const { id } = await ctx.params;
    const [ticket] = await (await getDb()).select().from(tickets).where(eq(tickets.id, id)).limit(1);
    if (!ticket || (user.role === "customer" && ticket.customerEmail !== user.email)) return fail("Photo not found", 404);

    let body: Buffer | null = null;
    let contentType = ticket.imageType;
    if (ticket.imageKey) {
        const stored = await getStorage().get(ticket.imageKey);
        if (stored) { body = stored.body; contentType = ticket.imageType || stored.contentType; }
    } else if (ticket.userImageData) {
        // Tickets created before photos moved to storage keep an inline copy.
        body = decodeBase64Image(ticket.userImageData);
        contentType = (body && sniffImageType(body)) || "image/jpeg";
    }
    if (!body) return fail("Photo not found", 404);

    return new Response(new Uint8Array(body), {
        headers: {
            "Content-Type": contentType,
            "Content-Length": String(body.length),
            "Cache-Control": "private, max-age=3600",
            "X-Content-Type-Options": "nosniff",
            "Content-Disposition": "inline",
        },
    });
});
