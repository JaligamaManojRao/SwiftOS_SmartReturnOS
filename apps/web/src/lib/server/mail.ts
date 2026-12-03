/** Sends a plain-text email through Resend. Returns false when no provider is configured or delivery fails. */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
    const key = process.env.RESEND_API_KEY;
    if (!key) return false;
    try {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({ from: process.env.MAIL_FROM || "SwiftOS <onboarding@resend.dev>", to, subject, text }),
            signal: AbortSignal.timeout(10_000),
        });
        return res.ok;
    } catch (e) {
        console.error("[mail] delivery failed", e);
        return false;
    }
}

/** A link to the customer's returns page, when the public address of the site is configured. */
const portalLink = () => (process.env.APP_URL ? `\n\nSee your return: ${process.env.APP_URL.replace(/\/$/, "")}` : "");

const DECISIONS: Record<string, { subject: (id: string) => string; body: (id: string) => string } | undefined> = {
    approved: {
        subject: (id) => `Your return ${id} is approved`,
        body: (id) => `Good news: your return ${id} has been approved.\n\nIf you booked a pickup, keep your QR code ready for the courier. Open the SwiftOS portal any time to see your return.${portalLink()}`,
    },
    rejected: {
        subject: (id) => `Update on your return ${id}`,
        body: (id) => `We reviewed your return ${id} and weren't able to approve it.\n\nIf you think this is a mistake, reply to this email or start a new request with clearer photos.${portalLink()}`,
    },
};

/** Tells a customer about a staff decision. Never throws: a mail problem must not undo the decision. */
export async function notifyDecision(to: string, ticketId: string, status: string): Promise<boolean> {
    const message = DECISIONS[status];
    if (!message) return false;
    return sendMail(to, message.subject(ticketId), message.body(ticketId));
}
