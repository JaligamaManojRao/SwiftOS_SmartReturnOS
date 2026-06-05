"use client";

import { Card, Badge, Progress } from "@/components/ui/Layout";
import { Wallet as WalletIcon, Gift, History, ArrowUpRight, TrendingUp } from "lucide-react";

export function WalletView() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-2xl font-black">Store Credit Wallet</h2>
                    <p className="text-secondary text-sm">Manage your balances and earn rewards.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-primary text-white border-none overflow-hidden relative">
                    <div className="relative z-10">
                        <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">Total Balance</p>
                        <h3 className="text-4xl font-black mb-6 animate-in slide-in-from-bottom-2">$125.50</h3>
                        <div className="flex gap-3">
                            <Badge className="bg-white/20 text-white border-none backdrop-blur-md">
                                <Gift className="w-3 h-3 mr-1" /> Includes $15.50 Bonus
                            </Badge>
                        </div>
                    </div>
                    <WalletIcon className="absolute -right-8 -bottom-8 w-48 h-48 opacity-10 rotate-12" />
                </Card>

                <Card className="flex flex-col justify-between border-primary/20 bg-primary/5">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            <p className="text-xs font-bold uppercase tracking-widest text-primary">Earned This Year</p>
                        </div>
                        <h3 className="text-2xl font-black text-primary">+$45.00</h3>
                        <p className="text-xs text-secondary mt-1">By choosing Store Credit over Refunds.</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-primary/10">
                        <button className="text-xs font-black text-primary uppercase tracking-wider hover:underline underline-offset-4">
                            How to earn more credit →
                        </button>
                    </div>
                </Card>
            </div>

            <Card>
                <h4 className="font-bold mb-6 flex items-center gap-2">
                    <History className="w-4 h-4" /> Recent Transitions
                </h4>
                <div className="space-y-4">
                    {[
                        { label: "Exchange Credit - ORD-12345", amount: "+$45.00", date: "Oct 25, 2023", type: "credit" },
                        { label: "Bonus Reward - Eco Return", amount: "+$5.50", date: "Oct 25, 2023", type: "bonus" },
                        { label: "Winter Collection Purchase", amount: "-$25.00", date: "Sep 15, 2023", type: "debit" },
                    ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                            <div>
                                <p className="text-sm font-bold">{item.label}</p>
                                <p className="text-[10px] text-secondary font-medium">{item.date}</p>
                            </div>
                            <div className={cn("text-sm font-black", item.type === 'debit' ? "text-red-500" : "text-green-600")}>
                                {item.amount}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <Card className="bg-blue-50/50 border-blue-100">
                <div className="flex gap-4">
                    <div className="bg-blue-100 p-3 rounded-2xl h-fit">
                        <ArrowUpRight className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-blue-900">Next Payout: Nov 1st</h4>
                        <p className="text-xs text-blue-800 mt-1">
                            You have <strong>$75.00</strong> pending approval from your recent return.
                            This will be available as soon as your item is picked up!
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
