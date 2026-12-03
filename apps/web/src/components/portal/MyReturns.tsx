"use client";

import { useEffect, useState } from "react";
import { Card, Badge } from "@/components/ui/Layout";
import { api, type ReturnSummary } from "@/services/api";
import { CalendarClock, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS: Record<string, { label: string; note: string; variant: "default" | "success" | "warning" | "error" }> = {
    pending: { label: "In review", note: "We're reviewing your photo. You'll get an email as soon as there's a decision.", variant: "warning" },
    flagged: { label: "In review", note: "A member of our team is taking a closer look. You'll get an email with the outcome.", variant: "warning" },
    approved: { label: "Approved", note: "Your return is approved. Keep your QR code ready for the courier.", variant: "success" },
    rejected: { label: "Not approved", note: "We couldn't approve this return. You can start a new request with clearer photos.", variant: "error" },
};

const STEPS = ["Submitted", "Reviewed"];

/** How many steps are complete: submitted always, reviewed once staff have decided. */
const completed = (status: string) => (status === "approved" || status === "rejected" ? 2 : 1);

export function MyReturns({ onStartReturn }: { onStartReturn: () => void }) {
    const [returns, setReturns] = useState<ReturnSummary[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        api.getReturns()
            .then((r) => { if (active) setReturns(r); })
            .catch((e: Error) => { if (active) setError(e.message); });
        return () => { active = false; };
    }, []);

    return (
        <div className="space-y-6">
            <div className="mb-8">
                <h2 className="text-2xl font-semibold">Your returns</h2>
                <p className="text-sm text-secondary">Follow each request from review to decision.</p>
            </div>

            {error && <p role="alert" className="text-sm font-bold text-[#8e2c2c]">{error}</p>}
            {!error && returns === null && <p role="status" className="text-sm text-secondary">Loading your returns…</p>}
            {!error && returns?.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
                    <p className="font-display text-2xl">No returns yet</p>
                    <p className="mt-2 text-sm text-secondary">When you start a return, you can follow it here.</p>
                    <button onClick={onStartReturn} className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white">Start a return</button>
                </div>
            )}

            <div className="space-y-4">
                {(returns ?? []).map((r) => {
                    const info = STATUS[r.status] ?? STATUS.pending;
                    const done = completed(r.status);
                    return (
                        <Card key={r.id} className="space-y-4">
                            <div className="flex items-start gap-4">
                                {r.product_image_url && (
                                    <img src={r.product_image_url} alt="" className="h-16 w-16 flex-shrink-0 rounded-xl border border-border object-cover" />
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="truncate text-sm font-semibold">{r.product_name}</h3>
                                        <Badge variant={info.variant} className="text-xs">{info.label}</Badge>
                                    </div>
                                    <p className="mt-1 font-mono text-xs text-secondary">{r.id} · Order {r.order_id}</p>
                                    {r.resolution && (
                                        <p className="text-xs text-secondary">{r.resolution === "exchange" ? "Exchange for credit" : "Refund to card"}</p>
                                    )}
                                </div>
                            </div>

                            <ol className="flex items-center gap-2" aria-label="Progress">
                                {STEPS.map((label, i) => (
                                    <li key={label} className="flex flex-1 items-center gap-2">
                                        <span className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[10px]", i < done ? "bg-primary text-white" : "bg-neutral-100 text-neutral-400")}>
                                            {i < done ? <Check className="h-3 w-3" /> : i + 1}
                                        </span>
                                        <span className={cn("text-xs", i < done ? "font-medium text-primary" : "text-neutral-400")}>{label}</span>
                                        {i < STEPS.length - 1 && <span className="h-px flex-1 bg-border" />}
                                    </li>
                                ))}
                            </ol>

                            <p className="text-sm text-secondary">{info.note}</p>
                            {r.assigned_slot && r.status !== "rejected" && (
                                <p className="flex items-center gap-2 text-xs font-medium text-primary">
                                    <CalendarClock className="h-4 w-4" /> Pickup {new Date(r.assigned_slot).toLocaleString()}
                                </p>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
