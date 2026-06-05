"use client";

import { ADMIN_STATS } from "@/data/mockData";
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
import { Navbar } from "@/components/portal/Navbar";

export default function AdminDashboard({ data }: { data: typeof ADMIN_STATS }) {
    // Fallback to imported mock data if prop isn't passed (for safety)
    const statsData = data || ADMIN_STATS;

    const stats = [
        { label: "Total Return Requests", value: statsData.totalReturns, icon: Package, trend: "+12%", up: true, diff: 12 },
        { label: "Refunds Avoided", value: statsData.refundsAvoided, icon: ShieldAlert, trend: "+24%", up: true, diff: 24 },
        { label: "Exchanges Increased", value: statsData.exchangesCount, icon: RefreshCcw, trend: "+38%", up: true, diff: 38 },
        { label: "Revenue Saved", value: `$${statsData.revenueSaved.toLocaleString()}`, icon: DollarSign, trend: "+15%", up: true, diff: 15 },
    ];

    const chartData = [
        { month: 'Jan', returns: 400, exchanges: 240 },
        { month: 'Feb', returns: 300, exchanges: 139 },
        { month: 'Mar', returns: 200, exchanges: 980 },
        { month: 'Apr', returns: 278, exchanges: 390 },
        { month: 'May', returns: 189, exchanges: 480 },
        { month: 'Jun', returns: 239, exchanges: 380 },
    ];

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">SwiftOS Dashboard</h1>
                        <p className="text-secondary mt-1">Real-time intelligence on your returns and exchanges.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, i) => (
                        <Card key={i} className="flex flex-col justify-between hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="p-3 bg-neutral-100 rounded-xl">
                                    <stat.icon className="w-5 h-5 text-neutral-600" />
                                </div>
                                <div className={stat.up ? "text-green-600" : "text-red-600"}>
                                    <div className="flex items-center text-xs font-bold gap-1 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                                        {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                        {stat.trend}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4">
                                <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
                                <div className="text-3xl font-black mt-1 tracking-tight">{stat.value}</div>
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
                                Retention Performance
                            </h3>
                            <div className="flex gap-2 text-xs font-bold">
                                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-neutral-200"></div> Returns</div>
                                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-neutral-900"></div> Exchanges</div>
                            </div>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                <BarChart data={chartData} barGap={0}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                                    <RechartsTooltip
                                        cursor={{ fill: '#f5f5f5' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                                    />
                                    <Bar dataKey="returns" fill="#e5e5e5" radius={[4, 4, 0, 0]} barSize={32} name="Total Returns" />
                                    <Bar dataKey="exchanges" fill="#171717" radius={[4, 4, 0, 0]} barSize={32} name="Exchanges" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Fraud/Trust list */}
                    <Card>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold">Fraud & Trust Alerts</h3>
                            <Badge variant="outline" className="text-[10px]">Live Stream</Badge>
                        </div>
                        <div className="space-y-3">
                            {[
                                { name: "John Wick", status: "Flagged", reason: "Serial returner (90% rate)", color: "error", time: "2m ago" },
                                { name: "Sarah Connor", status: "High Trust", reason: "Verified member since 2019", color: "success", time: "15m ago" },
                                { name: "Bruce Wayne", status: "Medium Trust", reason: "First time returner", color: "warning", time: "1h ago" },
                                { name: "Tony Stark", status: "High Trust", reason: "VIP Customer", color: "success", time: "2h ago" },
                            ].map((alert, i) => (
                                <div key={i} className="flex items-center justify-between p-3 border border-border rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer group">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-sm">{alert.name}</p>
                                            <span className="text-[9px] text-neutral-400 font-medium">{alert.time}</span>
                                        </div>
                                        <p className="text-[10px] text-secondary mt-0.5 group-hover:text-neutral-900 transition-colors">{alert.reason}</p>
                                    </div>
                                    <Badge variant={alert.color as any} className="text-[9px] uppercase font-bold">{alert.status}</Badge>
                                </div>
                            ))}
                        </div>
                        <button className="w-full py-3 text-center text-xs font-black uppercase tracking-widest text-primary mt-4 hover:bg-primary/5 rounded-xl transition-colors border border-transparent hover:border-primary/10">
                            View All Intelligence Reports
                        </button>
                    </Card>
                </div>
            </main>
        </div>
    );
}
