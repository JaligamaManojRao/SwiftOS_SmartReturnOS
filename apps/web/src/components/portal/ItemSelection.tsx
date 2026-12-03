import { useState } from "react";
import type { OrderHistoryItem, Product } from "@swiftos/shared";
import { Card, Badge, Tabs } from "@/components/ui/Layout";
import { Clock, ShieldCheck, AlertCircle, RefreshCcw, Undo2 } from "lucide-react";

export function ItemSelection({ order, onSelect }: { order: OrderHistoryItem, onSelect: (item: Product, type: 'return' | 'exchange') => void }) {
    const [activeTab, setActiveTab] = useState('exchange');

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">Choose an item</h1>
                <p className="text-secondary text-sm">Select items to {activeTab === 'exchange' ? 'exchange for a new size or color' : 'return for a refund'}.</p>
            </div>

            <Tabs
                tabs={[
                    { id: 'exchange', label: 'Exchange', icon: <RefreshCcw className="w-4 h-4" /> },
                    { id: 'return', label: 'Return for refund', icon: <Undo2 className="w-4 h-4" /> }
                ]}
                activeTab={activeTab}
                onChange={setActiveTab}
                className="mb-6"
            />

            <div className="grid gap-4">
                {order.items.map((item) => {
                    const requested = order.returns?.find((r) => r.productId === item.id);
                    return (
                    <Card
                        key={item.id}
                        className={`p-4 flex items-center gap-4 transition-all group relative overflow-hidden ${requested ? "opacity-70" : "cursor-pointer hover:border-primary"}`}
                        role="button"
                        aria-disabled={Boolean(requested)}
                        tabIndex={requested ? -1 : 0}
                        onKeyDown={(e) => { if (!requested && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onSelect(item, activeTab as 'return' | 'exchange'); } }}
                        onClick={() => { if (!requested) onSelect(item, activeTab as 'return' | 'exchange'); }}
                    >
                        <div className="w-24 h-24 bg-neutral-50 rounded-xl overflow-hidden flex-shrink-0 border border-border">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-bold truncate text-sm tracking-tight">{item.name}</h3>
                                <span className="font-semibold text-sm">${item.price}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs font-bold text-secondary mb-3">
                                <span>Size: {item.size}</span>
                                <span>•</span>
                                <span>Qty: 1</span>
                            </div>

                            <div className="flex items-center gap-2">
                                {requested ? (
                                    <Badge variant="default" className="text-xs py-0 px-2 font-semibold">Return requested · {requested.id}</Badge>
                                ) : (
                                    <Badge variant="success" className="text-xs py-0 px-2 font-semibold">Delivered</Badge>
                                )}
                                {order.returnWindowDays <= 5 ? (
                                    <div className="flex items-center gap-1 text-xs font-semibold text-orange-600">
                                        <Clock className="w-3 h-3" /> {order.returnWindowDays} Days Left
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1 text-xs font-semibold text-secondary">
                                        <ShieldCheck className="w-3 h-3" /> Eligible
                                    </div>
                                )}
                            </div>
                        </div>

                        {!requested && <div className="absolute right-4 bottom-4">
                            <div className="w-6 h-6 rounded-full border-2 border-border group-hover:border-primary flex items-center justify-center transition-all group-hover:bg-primary/5">
                                <div className="w-2 h-2 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-all scale-0 group-hover:scale-100" />
                            </div>
                        </div>}
                    </Card>
                    );
                })}
            </div>

            <Card className="bg-neutral-50 border-dashed border-2 flex items-center justify-center py-6 group cursor-pointer hover:bg-neutral-100 transition-colors">
                <div className="text-center">
                    <AlertCircle className="w-5 h-5 text-secondary mx-auto mb-2 group-hover:text-primary transition-colors" />
                    <p className="text-xs font-semibold text-secondary group-hover:text-primary">Item missing? Contact Support</p>
                </div>
            </Card>
        </div>
    );
}
