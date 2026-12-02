import { useState } from "react";
import type { OrderHistoryItem, Product } from "@swiftos/shared";
import { Card, Badge, Tabs } from "@/components/ui/Layout";
import { Clock, ShieldCheck, AlertCircle, RefreshCcw, Undo2 } from "lucide-react";

export function ItemSelection({ order, onSelect }: { order: OrderHistoryItem, onSelect: (item: Product, type: 'return' | 'exchange') => void }) {
    const [activeTab, setActiveTab] = useState('exchange');

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full mb-4">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Enterprise Secured Flow</span>
                </div>
                <h1 className="text-3xl font-black tracking-tight">Select Items</h1>
                <p className="text-secondary text-sm">Select items to {activeTab === 'exchange' ? 'exchange for a new size or color' : 'return for a refund'}.</p>
            </div>

            <Tabs
                tabs={[
                    { id: 'exchange', label: 'Exchange (Recommended)', icon: <RefreshCcw className="w-4 h-4" /> },
                    { id: 'return', label: 'Return / Refund', icon: <Undo2 className="w-4 h-4" /> }
                ]}
                activeTab={activeTab}
                onChange={setActiveTab}
                className="mb-6"
            />

            <div className="grid gap-4">
                {order.items.map((item) => (
                    <Card
                        key={item.id}
                        className="p-4 flex items-center gap-4 cursor-pointer hover:border-primary transition-all group relative overflow-hidden"
                        onClick={() => onSelect(item, activeTab as 'return' | 'exchange')}
                    >
                        <div className="w-24 h-24 bg-neutral-50 rounded-xl overflow-hidden flex-shrink-0 border border-border">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-bold truncate text-sm uppercase tracking-tight">{item.name}</h3>
                                <span className="font-black text-sm">${item.price}</span>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] font-bold uppercase text-secondary mb-3">
                                <span>Size: {item.size}</span>
                                <span>•</span>
                                <span>Qty: 1</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Badge variant="success" className="text-[9px] py-0 px-2 uppercase font-black">Delivered</Badge>
                                {order.returnWindowDays <= 5 ? (
                                    <div className="flex items-center gap-1 text-[9px] font-black text-orange-600 uppercase">
                                        <Clock className="w-3 h-3" /> {order.returnWindowDays} Days Left
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1 text-[9px] font-black text-secondary uppercase">
                                        <ShieldCheck className="w-3 h-3" /> Eligible
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="absolute right-4 bottom-4">
                            <div className="w-6 h-6 rounded-full border-2 border-border group-hover:border-primary flex items-center justify-center transition-all group-hover:bg-primary/5">
                                <div className="w-2 h-2 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-all scale-0 group-hover:scale-100" />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <Card className="bg-neutral-50 border-dashed border-2 flex items-center justify-center py-6 group cursor-pointer hover:bg-neutral-100 transition-colors">
                <div className="text-center">
                    <AlertCircle className="w-5 h-5 text-secondary mx-auto mb-2 group-hover:text-primary transition-colors" />
                    <p className="text-[10px] font-black uppercase text-secondary group-hover:text-primary">Item missing? Contact Support</p>
                </div>
            </Card>
        </div>
    );
}
