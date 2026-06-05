import { Card, Badge } from "@/components/ui/Layout";
import { RefreshCcw, CreditCard, Undo2, Zap, Star, ShieldCheck, Leaf } from "lucide-react";

export function ResolutionOptions({ item, reason, onSelect }: { item: any, reason: string, onSelect: (res: string) => void }) {
    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full mb-4 border border-green-100">
                    <ShieldCheck className="w-3 h-3" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Enterprise Eligibility: Approved</span>
                </div>
                <h1 className="text-3xl font-black tracking-tight">How can we fix this?</h1>
                <p className="text-secondary text-sm">Our <strong>ValueEngine</strong> suggests the best options for your profile.</p>
            </div>

            <div className="space-y-4">
                {/* Option 1: Instant Exchange */}
                <Card
                    className="relative border-2 border-primary ring-2 ring-primary/5 cursor-pointer hover:bg-primary/[0.02] transition-all p-0 overflow-hidden group"
                    onClick={() => onSelect("Instant Exchange")}
                >
                    <div className="bg-primary text-white text-[10px] uppercase font-black tracking-widest px-4 py-2 flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                            <Star className="w-3 h-3 fill-current" />
                            Elite Recommendation
                        </div>
                        <div className="flex items-center gap-1">
                            <Zap className="w-3 h-3 fill-current text-orange-400" />
                            Eco-Fast
                        </div>
                    </div>
                    <div className="p-6 flex gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                            <RefreshCcw className="w-7 h-7 text-primary" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-black text-lg uppercase tracking-tight">Instant Exchange</h3>
                            </div>
                            <p className="text-sm text-secondary mt-1 leading-relaxed">Exchange for the correct size. <strong>Dispatched today</strong> via Express Logistics.</p>
                            <div className="flex gap-4 mt-4">
                                <div className="flex items-center gap-1 text-[10px] font-bold text-green-700">
                                    <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-[8px]">✓</div>
                                    Zero Fee
                                </div>
                                <div className="flex items-center gap-1 text-[10px] font-bold text-green-700">
                                    <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-[8px]">✓</div>
                                    Home Collection
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Option 2: Store Credit */}
                <Card
                    className="flex gap-4 cursor-pointer hover:border-primary transition-all p-6 group"
                    onClick={() => onSelect("Store Credit")}
                >
                    <div className="w-14 h-14 rounded-2xl bg-neutral-100 flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                        <CreditCard className="w-7 h-7" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-black text-sm uppercase">Store Credit + Bonus</h3>
                            <Badge className="bg-green-100 text-green-700 border-none font-black text-[9px] uppercase">Best Value</Badge>
                        </div>
                        <p className="text-sm text-secondary leading-relaxed">Get <strong>${(item.price * 1.15).toFixed(2)}</strong> credit including a <strong>$15 bonus</strong>. Issued instantly to your SwiftOS Wallet.</p>
                        <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-primary italic">
                            <Zap className="w-3 h-3 fill-current" /> Never Expires
                        </div>
                    </div>
                </Card>

                {/* Option 3: Refund */}
                <Card
                    className="flex gap-4 cursor-pointer hover:border-primary transition-all p-6 opacity-60 hover:opacity-100"
                    onClick={() => onSelect("Refund")}
                >
                    <div className="w-14 h-14 rounded-2xl bg-neutral-50 flex items-center justify-center flex-shrink-0">
                        <Undo2 className="w-7 h-7 text-neutral-400" />
                    </div>
                    <div>
                        <h3 className="font-black text-sm uppercase">Original Payment Method</h3>
                        <p className="text-sm text-secondary leading-relaxed">Refund to your Visa ending in 4242. Estimated arrival: 7-10 business days.</p>
                        <div className="mt-2 text-[10px] font-bold text-red-500 uppercase flex items-center gap-1">
                            Manual Inspection Required
                        </div>
                    </div>
                </Card>
            </div>

            <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase text-secondary mt-8 opacity-50">
                <Leaf className="w-3 h-3" />
                Exchanges reduce carbon footprint by 42%
            </div>
        </div>
    );
}
