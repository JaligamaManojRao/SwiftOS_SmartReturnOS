import { sql } from "drizzle-orm";
import { json, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { requireUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

const pct = (current: number, previous: number) => (previous === 0 ? null : Math.round(((current - previous) / previous) * 100));

/** Masks an email for the dashboard: "alex.j@example.com" becomes "a***@example.com". */
const mask = (email: string) => email.replace(/^(.)[^@]*(@.*)$/, "$1***$2");

export const GET = route(async () => {
    await requireUser("admin");
    const db = await getDb();

    const totals = (
        await db.execute(sql`
            SELECT
                count(*)::int AS total,
                count(*) FILTER (WHERE status = 'pending')::int AS pending,
                count(*) FILTER (WHERE status = 'approved')::int AS approved,
                count(*) FILTER (WHERE status = 'rejected')::int AS rejected,
                count(*) FILTER (WHERE status = 'flagged')::int AS flagged,
                count(*) FILTER (WHERE resolution = 'exchange')::int AS exchanges,
                count(*) FILTER (WHERE created_at >= now() - interval '30 days')::int AS total_30,
                count(*) FILTER (WHERE created_at >= now() - interval '60 days' AND created_at < now() - interval '30 days')::int AS total_prev_30,
                count(*) FILTER (WHERE resolution = 'exchange' AND created_at >= now() - interval '30 days')::int AS ex_30,
                count(*) FILTER (WHERE resolution = 'exchange' AND created_at >= now() - interval '60 days' AND created_at < now() - interval '30 days')::int AS ex_prev_30
            FROM tickets`)
    ).rows[0] as Record<string, number>;

    // Value of items customers chose to exchange instead of refunding.
    const kept = (
        await db.execute(sql`
            SELECT coalesce(sum((item->>'price')::numeric), 0)::float8 AS value
            FROM tickets t
            JOIN orders o ON o.id = t.order_id
            CROSS JOIN LATERAL jsonb_array_elements(o.items) item
            WHERE t.resolution = 'exchange' AND item->>'id' = t.product_id`)
    ).rows[0] as { value: number };

    const monthly = (
        await db.execute(sql`
            SELECT to_char(m, 'Mon') AS month, count(t.id)::int AS returns,
                   count(t.id) FILTER (WHERE t.resolution = 'exchange')::int AS exchanges
            FROM generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') m
            LEFT JOIN tickets t ON date_trunc('month', t.created_at) = m
            GROUP BY m ORDER BY m`)
    ).rows as { month: string; returns: number; exchanges: number }[];

    const alertRows = (
        await db.execute(sql`
            SELECT id, customer_email, status, created_at,
                   (ai_analysis->>'fraud_risk_score')::float8 AS risk,
                   ai_analysis->>'damage_type' AS damage
            FROM tickets
            WHERE status = 'flagged' OR (ai_analysis->>'fraud_risk_score')::float8 >= 0.5
            ORDER BY created_at DESC LIMIT 5`)
    ).rows as { id: string; customer_email: string; status: string; created_at: Date; risk: number | null; damage: string | null }[];

    return json({
        totalReturns: totals.total,
        exchangesCount: totals.exchanges,
        pendingTickets: totals.pending,
        approvedTickets: totals.approved,
        rejectedTickets: totals.rejected,
        flaggedTickets: totals.flagged,
        revenueKept: Math.round(kept.value * 100) / 100,
        returnsTrend: pct(totals.total_30, totals.total_prev_30),
        exchangesTrend: pct(totals.ex_30, totals.ex_prev_30),
        monthlyData: monthly,
        alerts: alertRows.map((a) => ({
            id: a.id,
            customer: mask(a.customer_email),
            status: a.status,
            risk: a.risk === null ? null : Math.round(a.risk * 100),
            reason: `${a.damage && a.damage !== "none" ? a.damage : "No damage found"}${a.risk === null ? "" : ` · ${Math.round(a.risk * 100)}% risk`}`,
            created_at: new Date(a.created_at).toISOString(),
        })),
    });
});
