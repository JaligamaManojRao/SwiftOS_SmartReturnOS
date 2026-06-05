"use client";

import { Card, Badge, Progress } from "@/components/ui/Layout";
import { CheckCircle2, Truck, Search, Package, MapPin, Leaf, Calendar } from "lucide-react";
import { motion } from "framer-motion";

export function SuccessTimeline({ trackingNumber, resolution }: { trackingNumber: string, resolution: string }) {
    const steps = [
        { label: "Request Approved", status: "complete", date: "Today, 10:45 AM", icon: CheckCircle2 },
        { label: "Pickup Scheduled", status: "current", date: "Tomorrow, 2:00 PM - 5:00 PM", icon: Calendar },
        { label: "Item Collected", status: "pending", date: "Pending", icon: Package },
        { label: "Smart Inspection", status: "pending", date: "N/A", icon: Search },
        { label: "Resolution Completed", status: "pending", date: "N/A", icon: Truck },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 scale-110 animate-bounce">
                    <CheckCircle2 className="w-10 h-10" />
                </div>
                <h1 className="text-3xl font-black tracking-tight">{resolution} Confirmed!</h1>
                <p className="text-secondary max-w-sm mx-auto">
                    Your return has been processed. Our agent will collect the item from your doorstep.
                </p>
                <div className="inline-block px-4 py-2 bg-neutral-100 rounded-full">
                    <span className="text-xs font-black uppercase tracking-widest text-secondary mr-2">Track ID:</span>
                    <span className="text-sm font-black text-primary font-mono">{trackingNumber}</span>
                </div>
            </div>

            <Card className="p-8">
                <div className="relative space-y-8">
                    {/* Vertical Line */}
                    <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-neutral-100" />

                    {steps.map((step, i) => (
                        <div key={i} className="relative flex items-start gap-6 group">
                            <div className={cn(
                                "relative z-10 w-10 h-10 rounded-full border-4 border-white shadow-sm flex items-center justify-center transition-all duration-500",
                                step.status === 'complete' ? "bg-green-500 text-white" :
                                    step.status === 'current' ? "bg-primary text-white scale-125 ring-8 ring-primary/10" :
                                        "bg-neutral-100 text-neutral-400"
                            )}>
                                <step.icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 pt-1">
                                <div className="flex justify-between items-start">
                                    <h4 className={cn(
                                        "font-black text-sm uppercase tracking-wider",
                                        step.status === 'pending' ? "text-neutral-400" : "text-primary"
                                    )}>
                                        {step.label}
                                    </h4>
                                    <p className="text-[10px] font-bold text-secondary">{step.date}</p>
                                </div>
                                {step.status === 'current' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="mt-2 p-3 bg-primary/5 border border-primary/10 rounded-xl"
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <Truck className="w-3 h-3 text-primary" />
                                            <span className="text-[10px] font-black text-primary uppercase">Estimated Collection</span>
                                        </div>
                                        <p className="text-xs text-secondary font-medium italic">Our specialist "Rahul" is assigned to your area tomorrow.</p>
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="flex items-center gap-4 bg-green-50/50 border-green-100">
                    <div className="bg-green-100 p-3 rounded-2xl">
                        <Leaf className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                        <h4 className="font-black text-sm text-green-900 uppercase tracking-tight">Eco-Impact</h4>
                        <p className="text-xs text-green-800">You saved <strong>0.4kg of CO2</strong> by choosing our Smart Rerouting logistics.</p>
                    </div>
                </Card>

                <Card className="flex items-center gap-4 bg-blue-50/50 border-blue-100">
                    <div className="bg-blue-100 p-3 rounded-2xl">
                        <MapPin className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-black text-sm text-blue-900 uppercase tracking-tight">Rerouted To</h4>
                        <p className="text-xs text-blue-800">Item will be sent to <strong>Mumbai Hub</strong> for instant sanitization and restock.</p>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
