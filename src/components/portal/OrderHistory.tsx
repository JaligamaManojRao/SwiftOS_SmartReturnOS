"use client";

import { Card, Badge } from "@/components/ui/Layout";
import { OrderHistoryItem } from "@/services/mockApi";
import { Package, Truck, CheckCircle2, AlertCircle, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function OrderHistory({ orders, onSelectOrder }: { orders: OrderHistoryItem[], onSelectOrder: (order: OrderHistoryItem) => void }) {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-2xl font-black">Your Orders</h2>
                    <p className="text-secondary text-sm">Select an order to start a return or view tracking.</p>
                </div>
            </div>

            <div className="space-y-4">
                {orders.map((order) => (
                    <Card
                        key={order.id}
                        className={cn(
                            "hover:border-primary cursor-pointer transition-all group",
                            order.eligibility === 'final-sale' && "opacity-80"
                        )}
                        onClick={() => order.status === 'delivered' && onSelectOrder(order)}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-neutral-100 p-3 rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors">
                                    <Package className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-black tracking-tight">{order.id}</span>
                                        <Badge variant={order.status === 'delivered' ? 'success' : 'default'} className="text-[10px] uppercase">
                                            {order.status}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-secondary font-medium">Placed on {order.orderDate}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-black">${order.total.toFixed(2)}</p>
                                {order.returnWindowDays > 0 && order.status === 'delivered' ? (
                                    <p className="text-[10px] font-bold text-orange-600 uppercase flex items-center justify-end gap-1">
                                        <Clock className="w-3 h-3" /> {order.returnWindowDays} days left
                                    </p>
                                ) : order.status === 'delivered' && (
                                    <p className="text-[10px] font-bold text-red-600 uppercase">Return Window Closed</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                            {order.items.map((item, i) => (
                                <div key={i} className="w-12 h-12 rounded-lg bg-neutral-50 overflow-hidden border border-border">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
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
                            <button
                                className={cn(
                                    "flex items-center gap-1 text-sm font-black uppercase tracking-wider group-hover:translate-x-1 transition-transform",
                                    order.status === 'delivered' && order.returnWindowDays > 0 ? "text-primary" : "text-secondary cursor-not-allowed opacity-50"
                                )}
                            >
                                {order.status === 'returned' ? 'View Details' : 'Start Return'} <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
