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
    ArrowLeft,
    Package,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/portal/Navbar";

export default function AdminDashboard() {
    const stats = [
        { label: "Total Return Requests", value: ADMIN_STATS.totalReturns, icon: Package, trend: "+12%", up: true },
        { label: "Refunds Avoided", value: ADMIN_STATS.refundsAvoided, icon: ShieldAlert, trend: "+24%", up: true },
        { label: "Exchanges Increased", value: ADMIN_STATS.exchangesCount, icon: RefreshCcw, trend: "+38%", up: true },
        { label: "Revenue Saved", value: `$${ADMIN_STATS.revenueSaved.toLocaleString()}`, icon: DollarSign, trend: "+15%", up: true },
    ];

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <Navbar role="admin" />

            <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">SwiftOS Dashboard</h1>
                        <p className="text-secondary mt-1">Real-time intelligence on your returns and exchanges.</p>
                    </div>
                    <Link href="/">
                        <button className="flex items-center gap-2 text-sm font-bold bg-white border border-border px-4 py-2 rounded-xl hover:bg-neutral-50 transition-all">
                            <ArrowLeft className="w-4 h-4" />
                            Portal View
                        </button>
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
                    {stats.map((stat, i) => (
                        <Card key={i} className="flex flex-col justify-between p-4 md:p-6">
                            <div className="flex justify-between items-start">
                                <div className="p-2 bg-neutral-100 rounded-lg">
                                    <stat.icon className="w-5 h-5 text-neutral-600" />
                                </div>
                                <div className={stat.up ? "text-green-600" : "text-red-600"}>
                                    <div className="flex items-center text-xs font-bold gap-1 bg-green-50 px-2 py-1 rounded-full">
                                        {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                        {stat.trend}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4">
                                <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
                                <div className="text-2xl font-semibold mt-1">{stat.value}</div>
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chart */}
                    <Card className="lg:col-span-2">
                        <h3 className="font-bold mb-6 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            Retention Performance
                        </h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height={300} minWidth={0}>
                                <BarChart data={ADMIN_STATS.monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <RechartsTooltip
                                        cursor={{ fill: '#f5f5f5' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="returns" fill="#c5c9c1" radius={[4, 4, 0, 0]} barSize={40} name="Total Returns" />
                                    <Bar dataKey="exchanges" fill="#17302a" radius={[4, 4, 0, 0]} barSize={40} name="Exchanges" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Fraud/Trust list */}
                    <Card>
                        <h3 className="font-bold mb-6">Fraud & Trust Alerts</h3>
                        <div className="space-y-4">
                            {[
                                { name: "John Wick", status: "Flagged", reason: "Serial returner (90% rate)", color: "error" },
                                { name: "Sarah Connor", status: "High Trust", reason: "Verified member since 2019", color: "success" },
                                { name: "Bruce Wayne", status: "Medium Trust", reason: "First time returner", color: "warning" },
                            ].map((alert, i) => (
                                <div key={i} className="flex items-center justify-between p-3 border border-border rounded-xl">
                                    <div>
                                        <p className="font-bold text-sm">{alert.name}</p>
                                        <p className="text-xs text-secondary">{alert.reason}</p>
                                    </div>
                                    <Badge variant={alert.color as any}>{alert.status}</Badge>
                                </div>
                            ))}
                        </div>
                        <button className="w-full text-center text-xs font-bold text-primary mt-6 hover:underline">View All Intelligence Reports</button>
                    </Card>
                </div>
            </main>
        </div>
    );
}
