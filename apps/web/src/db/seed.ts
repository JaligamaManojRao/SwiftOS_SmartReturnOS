import { count } from "drizzle-orm";
import type { Db } from "./index";
import { users, orders, tickets } from "./schema";
import { hashPassword } from "@/lib/server/password";
import { MOCK_ORDER_HISTORY, MOCK_TICKETS, MOCK_USERS } from "@swiftos/shared";

const DEMO_PASSWORD = "swiftos-demo-pass";

/** Inserts demo data on first run only. Never overwrites existing rows. */
export async function seed(db: Db) {
    const [{ value }] = await db.select({ value: count() }).from(users);
    if (value > 0) return;

    const isProd = process.env.NODE_ENV === "production";
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || (isProd ? "" : DEMO_PASSWORD);
    const staffPassword = process.env.SEED_STAFF_PASSWORD || (isProd ? "" : DEMO_PASSWORD);

    const rows: (typeof users.$inferInsert)[] = MOCK_USERS.map((u) => ({
        email: u.email, name: u.name, role: "customer", tier: u.tier, score: u.score,
    }));
    rows.push({ email: "user@example.com", name: "Alex Johnson", role: "customer", tier: 1, score: 82 });

    if (adminPassword) rows.push({ email: "admin@swiftos.dev", name: "Admin", role: "admin", passwordHash: await hashPassword(adminPassword) });
    else console.warn("[seed] SEED_ADMIN_PASSWORD not set in production: no admin account created.");
    if (staffPassword) rows.push({ email: "staff@swiftos.dev", name: "Ops Staff", role: "staff", passwordHash: await hashPassword(staffPassword) });

    await db.insert(users).values(rows).onConflictDoNothing();

    // Demo orders belong to the demo customers so each sees something on first sign-in.
    const demoEmails = ["user@example.com", ...MOCK_USERS.map((u) => u.email)];
    const orderRows = demoEmails.flatMap((email, i) =>
        MOCK_ORDER_HISTORY.map((o) => ({
            id: i === 0 ? o.id : `${o.id}-${i}`,
            customerEmail: email,
            status: o.status,
            orderDate: o.orderDate,
            deliveredDate: o.deliveredDate ?? null,
            total: o.total.toFixed(2),
            returnWindowDays: o.returnWindowDays,
            eligibility: o.eligibility,
            phone: o.phone,
            items: o.items,
        })),
    );
    await db.insert(orders).values(orderRows).onConflictDoNothing();

    await db.insert(tickets).values(MOCK_TICKETS.map((t) => ({
        id: t.id,
        // Demo orders for the second demo customer are suffixed "-2" (see above), so the sample ticket sits on their own order.
        orderId: `${t.orderId}-2`,
        customerEmail: "tier2@example.com",
        productId: "p1",
        status: t.status,
        description: t.description,
        aiAnalysis: {
            is_damaged: t.aiAnalysis.isDamaged,
            damage_type: t.aiAnalysis.damageType,
            fraud_risk_score: t.aiAnalysis.fraudScore,
            defect_confidence: t.aiAnalysis.confidence,
            is_minor: false,
        },
        productImageUrl: t.evidenceImage,
        greenChoice: t.greenChoice,
    }))).onConflictDoNothing();

    if (!isProd && adminPassword === DEMO_PASSWORD) {
        console.info("[seed] Demo staff accounts created: admin@swiftos.dev and staff@swiftos.dev (password: " + DEMO_PASSWORD + ")");
    }
}
