"use client";

import type { AdminStats } from "@/services/api";
import { Card, Badge } from "@/components/ui/Layout";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import {
    TrendingUp,
    RefreshCcw,
    ShieldAlert,
    DollarSign,
    Package,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react";

export default function AdminDashboard({ data }: { data: AdminStats }) {
    const statsData = data;

    const stats = [
        { label: "Total return requests", value: statsData.totalReturns, icon: Package, trend: statsData.returnsTrend },
        { label: "Exchanges chosen", value: statsData.exchangesCount, icon: RefreshCcw, trend: statsData.exchangesTrend },
        { label: "Awaiting review", value: statsData.pendingTickets + statsData.flaggedTickets, icon: ShieldAlert, trend: null },
        { label: "Revenue kept by exchanges", value: `$${statsData.revenueKept.toLocaleString()}`, icon: DollarSign, trend: null },
    ];

    const chartData = statsData.monthlyData;

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">SwiftOS Dashboard</h1>
                        <p className="text-secondary mt-1">Live numbers from your return requests.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
                    {stats.map((stat, i) => (
                        <Card key={i} className="flex flex-col justify-between p-4 md:p-6 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="p-3 bg-neutral-100 rounded-xl">
                                    <stat.icon className="w-5 h-5 text-neutral-600" />
                                </div>
                                {stat.trend !== null && (
                                    <div className={stat.trend >= 0 ? "text-green-600" : "text-[#8e2c2c]"} title="Compared with the previous 30 days">
                                        <div className="flex items-center text-xs font-bold gap-1 bg-neutral-50 px-2 py-1 rounded-full border border-border">
                                            {stat.trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                            {stat.trend >= 0 ? "+" : ""}{stat.trend}%
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="mt-4">
                                <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
                                <div className="text-3xl font-semibold mt-1 tracking-tight">{stat.value}</div>
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chart */}
                    <Card className="lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-primary" />
                                Requests by month
                            </h3>
                            <div className="flex gap-2 text-xs font-bold">
                                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-neutral-300"></div> Returns</div>
                                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary"></div> Exchanges</div>
                            </div>
                        </div>
                        <div className="h-[300px] w-full min-w-0">
                            <ResponsiveContainer width="100%" height={300} minWidth={0}>
                                <BarChart data={chartData} barGap={0}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
                                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                                    <RechartsTooltip
                                        cursor={{ fill: '#f5f5f5' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                                    />
                                    <Bar dataKey="returns" fill="#c5c9c1" radius={[4, 4, 0, 0]} barSize={32} name="Total Returns" />
                                    <Bar dataKey="exchanges" fill="#17302a" radius={[4, 4, 0, 0]} barSize={32} name="Exchanges" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Fraud/Trust list */}
                    <Card>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold">Needs attention</h3>
                            <Badge variant="outline" className="text-xs">{statsData.flaggedTickets} flagged</Badge>
                        </div>
                        {statsData.alerts.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-secondary">
                                Nothing needs attention. Flagged or high-risk requests will show up here.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {statsData.alerts.map((alert) => (
                                    <div key={alert.id} className="flex items-center justify-between gap-3 p-3 border border-border rounded-xl">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="font-mono text-xs font-bold">{alert.id}</p>
                                                <span className="text-xs text-neutral-400 font-medium">{new Date(alert.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-secondary">{alert.customer} · {alert.reason}</p>
                                        </div>
                                        <Badge variant={alert.status === "flagged" ? "error" : alert.status === "approved" ? "success" : "warning"} className="text-xs font-bold capitalize">{alert.status}</Badge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>
            </main>
        </div>
    );
}
