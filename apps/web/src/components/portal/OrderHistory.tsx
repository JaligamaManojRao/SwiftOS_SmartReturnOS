"use client";

import { Card, Badge } from "@/components/ui/Layout";
import { OrderHistoryItem } from "@/services/api";
import { Package, CheckCircle2, AlertCircle, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function OrderHistory({ orders, error, onSelectOrder }: { orders: OrderHistoryItem[] | null, error?: string, onSelectOrder: (order: OrderHistoryItem) => void }) {
    const canReturn = (o: OrderHistoryItem) => o.status === 'delivered' && o.returnWindowDays > 0 && o.eligibility !== 'final-sale';
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-2xl font-semibold">Your Orders</h2>
                    <p className="text-secondary text-sm">Select an order to start a return or view tracking.</p>
                </div>
            </div>

            {error && <p role="alert" className="text-sm font-bold text-red-600">{error}</p>}
            {!error && orders === null && <p role="status" className="text-sm text-secondary">Loading your orders…</p>}
            {!error && orders?.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
                    <p className="font-display text-2xl">No orders yet</p>
                    <p className="mt-2 text-sm text-secondary">Orders placed with this email will appear here, ready to return or exchange.</p>
                </div>
            )}

            <div className="space-y-4">
                {(orders ?? []).map((order) => (
                    <Card
                        key={order.id}
                        className={cn(
                            "hover:border-primary cursor-pointer transition-all group",
                            order.eligibility === 'final-sale' && "opacity-80"
                        )}
                        role={canReturn(order) ? "button" : undefined}
                        tabIndex={canReturn(order) ? 0 : -1}
                        onKeyDown={(e) => { if (canReturn(order) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onSelectOrder(order); } }}
                        onClick={() => canReturn(order) && onSelectOrder(order)}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-neutral-100 p-3 rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors">
                                    <Package className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-semibold tracking-tight">{order.id}</span>
                                        <Badge variant={order.status === 'delivered' ? 'success' : 'default'} className="text-xs">
                                            {order.status}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-secondary font-medium">Placed on {order.orderDate}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-semibold">${order.total.toFixed(2)}</p>
                                {order.returnWindowDays > 0 && order.status === 'delivered' ? (
                                    <p className="text-xs font-bold text-orange-600 flex items-center justify-end gap-1">
                                        <Clock className="w-3 h-3" /> {order.returnWindowDays} days left
                                    </p>
                                ) : order.status === 'delivered' && (
                                    <p className="text-xs font-bold text-red-600">Return Window Closed</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                            {order.items.map((item, i) => (
                                <div key={i} className="w-12 h-12 rounded-lg bg-neutral-50 overflow-hidden border border-border">
                                    <img src={item.image} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                                </div>
                            ))}
                            {order.items.length > 4 && (
                                <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center text-xs font-bold border border-border">
                                    +{order.items.length - 4}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t border-border mt-4">
                            <div className="flex gap-4">
                                {order.eligibility === 'final-sale' ? (
                                    <span className="text-xs font-bold text-secondary flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" /> Final Sale
                                    </span>
                                ) : (
                                    <span className="text-xs font-bold text-primary flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" /> Eligible for Instant Resolution
                                    </span>
                                )}
                            </div>
                            <span
                                className={cn(
                                    "flex items-center gap-1 text-sm font-semibold   group-hover:translate-x-1 transition-transform",
                                    canReturn(order) ? "text-primary" : "text-secondary cursor-not-allowed opacity-50"
                                )}
                            >
                                {order.status === 'returned' ? 'View Details' : 'Start Return'} <ChevronRight className="w-4 h-4" />
                            </span>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
