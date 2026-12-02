"use client";

import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Check, Flag, RefreshCw, Search, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, Badge } from "@/components/ui/Layout";
import { api, type TicketRecord } from "@/services/api";

type Ticket = TicketRecord;
type Filter = 'all' | Ticket['status'];

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'flagged', label: 'Flagged' },
    { id: 'approved', label: 'Approved' },
];

const STATUS_VARIANT = { pending: 'warning', approved: 'success', flagged: 'error', rejected: 'error' } as const;
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1551028919-ac66c5f8b63b?w=800&q=80";

const riskLevel = (score: number) => (score < 0.3 ? 'Low' : score < 0.7 ? 'Medium' : 'High');
const riskVariant = (score: number) => (score < 0.3 ? 'success' : score < 0.7 ? 'warning' : 'error') as 'success' | 'warning' | 'error';
const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const StaffScanner = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<Filter>('all');
    const [acting, setActing] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let active = true;
        api.getTickets()
            .then((data) => { if (active) { setTickets(data); setError(""); } })
            .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Failed to load tickets"); })
            .finally(() => { if (active) setIsLoading(false); });
        return () => { active = false; };
    }, [reloadKey]);

    const selected = tickets.find((t) => t.id === selectedId) ?? null;

    const counts = useMemo(() => ({
        all: tickets.length,
        pending: tickets.filter((t) => t.status === 'pending').length,
        flagged: tickets.filter((t) => t.status === 'flagged').length,
        approved: tickets.filter((t) => t.status === 'approved').length,
        rejected: 0,
    }), [tickets]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return tickets.filter((t) =>
            (filter === 'all' || t.status === filter) &&
            (!q || t.id.toLowerCase().includes(q) || t.order_id.toLowerCase().includes(q) || t.ai_analysis.damage_type.toLowerCase().includes(q)));
    }, [tickets, query, filter]);

    const refresh = () => { setIsLoading(true); setReloadKey((k) => k + 1); };

    const decide = async (status: Ticket['status']) => {
        if (!selected) return;
        setActing(true);
        setError("");
        try {
            const updated = await api.updateTicket(selected.id, status);
            setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not update this ticket");
        } finally {
            setActing(false);
        }
    };

    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-8">
            <AnimatePresence mode="wait">
                {!selected ? (
                    <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
                        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                            <div>
                                <h1 className="text-4xl">Return requests</h1>
                                <p className="mt-2 max-w-lg text-secondary">Review each request, check the photo and risk level, then approve or flag it.</p>
                            </div>
                            <button onClick={refresh} className="inline-flex items-center gap-2 self-start rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:border-accent hover:text-accent md:self-auto">
                                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} /> Refresh
                            </button>
                        </header>

                        <div className="grid grid-cols-3 gap-3 md:gap-4">
                            {[
                                { label: 'Waiting for review', value: counts.pending },
                                { label: 'Flagged', value: counts.flagged },
                                { label: 'Approved', value: counts.approved },
                            ].map((s) => (
                                <Card key={s.label} className="p-4 md:p-5">
                                    <p className="text-sm text-secondary">{s.label}</p>
                                    <p className="mt-1 font-display text-3xl md:text-4xl">{s.value}</p>
                                </Card>
                            ))}
                        </div>

                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto rounded-xl bg-neutral-100 p-1 no-scrollbar">
                                {FILTERS.map((f) => (
                                    <button
                                        key={f.id}
                                        role="tab"
                                        aria-selected={filter === f.id}
                                        onClick={() => setFilter(f.id)}
                                        className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition sm:px-4 ${filter === f.id ? 'bg-card shadow-sm' : 'text-secondary hover:text-foreground'}`}
                                    >
                                        {f.label} <span className="ml-1 text-neutral-400">{counts[f.id]}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="relative md:w-80">
                                <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                                <input
                                    type="search"
                                    aria-label="Search requests"
                                    placeholder="Search by ticket, order or issue"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    className="w-full rounded-xl border border-border bg-card py-2.5 pl-11 pr-4 text-sm placeholder:text-neutral-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                                />
                            </div>
                        </div>

                        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-[#8e2c2c]">{error}</p>}

                        <Card className="overflow-hidden p-0">
                            <ul className="divide-y divide-border md:hidden">
                                {isLoading ? (
                                    [...Array(3)].map((_, i) => <li key={i} className="animate-pulse p-5"><div className="h-4 w-2/3 rounded bg-neutral-100" /></li>)
                                ) : visible.length > 0 ? (
                                    visible.map((t) => (
                                        <li key={t.id}>
                                            <button onClick={() => setSelectedId(t.id)} className="flex w-full flex-col gap-2 p-5 text-left transition active:bg-neutral-50">
                                                <span className="flex items-center justify-between gap-3">
                                                    <span className="font-mono text-sm font-medium text-primary">{t.id}</span>
                                                    <Badge variant={STATUS_VARIANT[t.status]} className="capitalize">{t.status}</Badge>
                                                </span>
                                                <span className="text-sm">{t.ai_analysis.damage_type} · {t.order_id}</span>
                                                <span className="flex items-center justify-between text-xs text-secondary">
                                                    <span>{formatDate(t.created_at)}</span>
                                                    <Badge variant={riskVariant(t.ai_analysis.fraud_risk_score)}>{riskLevel(t.ai_analysis.fraud_risk_score)} risk</Badge>
                                                </span>
                                            </button>
                                        </li>
                                    ))
                                ) : (
                                    <li className="px-6 py-12 text-center">
                                        <p className="font-display text-2xl">No requests found</p>
                                        <p className="mt-1 text-sm text-secondary">Try a different search or filter.</p>
                                    </li>
                                )}
                            </ul>
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full min-w-[640px] text-left">
                                    <thead className="border-b border-border bg-neutral-50 text-sm text-secondary">
                                        <tr>
                                            <th scope="col" className="px-6 py-4 font-medium">Ticket</th>
                                            <th scope="col" className="px-6 py-4 font-medium">Order</th>
                                            <th scope="col" className="px-6 py-4 font-medium">Issue found</th>
                                            <th scope="col" className="px-6 py-4 font-medium">Risk</th>
                                            <th scope="col" className="px-6 py-4 font-medium">Status</th>
                                            <th scope="col" className="px-6 py-4 font-medium">Received</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {isLoading ? (
                                            [...Array(4)].map((_, i) => (
                                                <tr key={i} className="animate-pulse"><td colSpan={6} className="px-6 py-6"><div className="h-4 w-2/3 rounded bg-neutral-100" /></td></tr>
                                            ))
                                        ) : visible.length > 0 ? (
                                            visible.map((t) => (
                                                <tr key={t.id} className="transition hover:bg-neutral-50">
                                                    <td className="px-6 py-4">
                                                        <button onClick={() => setSelectedId(t.id)} className="font-mono text-sm font-medium text-primary underline-offset-4 hover:underline">{t.id}</button>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm">{t.order_id}</td>
                                                    <td className="px-6 py-4 text-sm">{t.ai_analysis.damage_type}</td>
                                                    <td className="px-6 py-4"><Badge variant={riskVariant(t.ai_analysis.fraud_risk_score)}>{riskLevel(t.ai_analysis.fraud_risk_score)}</Badge></td>
                                                    <td className="px-6 py-4"><Badge variant={STATUS_VARIANT[t.status]} className="capitalize">{t.status}</Badge></td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-secondary">{formatDate(t.created_at)}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-16 text-center">
                                                    <p className="font-display text-2xl">No requests found</p>
                                                    <p className="mt-1 text-sm text-secondary">Try a different search or filter.</p>
                                                    {(query || filter !== 'all') && (
                                                        <button onClick={() => { setQuery(""); setFilter('all'); }} className="mt-4 text-sm font-medium text-accent hover:underline">Clear filters</button>
                                                    )}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </motion.div>
                ) : (
                    <motion.div key="detail" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
                        <button onClick={() => setSelectedId(null)} className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-foreground">
                            <ArrowLeft size={16} /> Back to requests
                        </button>

                        <header className="flex flex-wrap items-center gap-4">
                            <h1 className="text-3xl md:text-4xl">{selected.id}</h1>
                            <Badge variant={STATUS_VARIANT[selected.status]} className="capitalize">{selected.status}</Badge>
                            <span className="text-sm text-secondary">Received {formatDate(selected.created_at)}</span>
                        </header>

                        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-[#8e2c2c]">{error}</p>}

                        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
                            <div className="space-y-8">
                                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                    <figure>
                                        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-neutral-100">
                                            <img
                                                src={selected.user_image_data ? `data:image/jpeg;base64,${selected.user_image_data}` : FALLBACK_IMAGE}
                                                alt="Customer's photo"
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <figcaption className="mt-2 text-sm text-secondary">Customer photo</figcaption>
                                    </figure>
                                    <figure>
                                        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-neutral-100">
                                            <img src={selected.product_image_url || FALLBACK_IMAGE} alt="Product as sold" className="h-full w-full object-cover" />
                                        </div>
                                        <figcaption className="mt-2 text-sm text-secondary">Product as sold</figcaption>
                                    </figure>
                                </div>

                                <Card>
                                    <h2 className="text-2xl">Customer's description</h2>
                                    <p className="mt-3 leading-relaxed text-neutral-700">{selected.description || 'No description provided.'}</p>
                                </Card>
                            </div>

                            <aside className="space-y-6">
                                <Card>
                                    <h2 className="text-2xl">Photo review</h2>
                                    <dl className="mt-4 divide-y divide-border text-sm">
                                        <div className="flex justify-between py-3"><dt className="text-secondary">Issue found</dt><dd className="font-medium">{selected.ai_analysis.damage_type}</dd></div>
                                        <div className="flex justify-between py-3"><dt className="text-secondary">Damaged</dt><dd className="font-medium">{selected.ai_analysis.is_damaged ? (selected.ai_analysis.is_minor ? 'Yes, minor' : 'Yes') : 'No'}</dd></div>
                                        <div className="flex justify-between py-3"><dt className="text-secondary">Confidence</dt><dd className="font-medium">{Math.round(selected.ai_analysis.defect_confidence * 100)}%</dd></div>
                                        <div className="flex items-center justify-between py-3"><dt className="text-secondary">Fraud risk</dt><dd><Badge variant={riskVariant(selected.ai_analysis.fraud_risk_score)}>{riskLevel(selected.ai_analysis.fraud_risk_score)} ({Math.round(selected.ai_analysis.fraud_risk_score * 100)}%)</Badge></dd></div>
                                    </dl>
                                </Card>

                                <Card>
                                    <h2 className="text-2xl">Order</h2>
                                    <dl className="mt-4 divide-y divide-border text-sm">
                                        <div className="flex justify-between py-3"><dt className="text-secondary">Order</dt><dd className="font-medium">{selected.order_id}</dd></div>
                                        <div className="flex justify-between py-3"><dt className="text-secondary">Return type</dt><dd className="flex items-center gap-1.5 font-medium">{selected.green_choice && <Leaf size={14} className="text-emerald-700" />}{selected.green_choice ? 'Exchange' : 'Refund'}</dd></div>
                                        <div className="flex justify-between py-3"><dt className="text-secondary">Pickup</dt><dd className="font-medium">{selected.assigned_slot ? formatDate(selected.assigned_slot) : 'Not booked'}</dd></div>
                                    </dl>
                                </Card>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => decide('approved')}
                                        disabled={acting || selected.status === 'approved'}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-medium text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Check size={18} /> {selected.status === 'approved' ? 'Approved' : 'Approve return'}
                                    </button>
                                    <button
                                        onClick={() => decide('flagged')}
                                        disabled={acting || selected.status === 'flagged'}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-4 font-medium text-[#8e2c2c] transition hover:border-[#8e2c2c] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Flag size={18} /> {selected.status === 'flagged' ? 'Flagged for review' : 'Flag for manual review'}
                                    </button>
                                </div>
                            </aside>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
};
