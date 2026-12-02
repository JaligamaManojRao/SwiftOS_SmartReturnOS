"use client";

import { useBrand } from "./BrandProvider";
import { BRANDS } from "@/config/brandConfig";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { User, Shield, Briefcase, Palette } from "lucide-react";

export type UserRole = 'customer' | 'admin' | 'ops';

export function DemoControls({ role, setRole }: { role: UserRole, setRole: (role: UserRole) => void }) {
    const { setBrand } = useBrand();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Demo controls"
                aria-expanded={isOpen}
                className="bg-primary text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
            >
                <Palette className="w-6 h-6" />
            </button>

            {isOpen && (
                <div className="absolute bottom-16 right-0 bg-white border border-border p-4 rounded-2xl shadow-xl w-64 animate-slide-up">
                    <h3 className="text-sm font-bold mb-4 uppercase tracking-wider text-secondary">Demo Controls</h3>

                    <div className="space-y-4">
                        <div>
                            <p className="text-[10px] font-black uppercase text-secondary mb-2">Switch Brand</p>
                            <div className="grid grid-cols-3 gap-2">
                                {Object.keys(BRANDS).map((b) => (
                                    <button
                                        key={b}
                                        onClick={() => setBrand(BRANDS[b])}
                                        className="p-1 border border-border rounded-lg hover:border-primary transition-colors text-[10px] font-medium"
                                    >
                                        {b.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-[10px] font-black uppercase text-secondary mb-2">User Role</p>
                            <div className="space-y-2">
                                <button
                                    onClick={() => setRole('customer')}
                                    className={cn(
                                        "w-full flex items-center gap-2 p-2 rounded-lg text-xs font-medium transition-all",
                                        role === 'customer' ? "bg-primary text-white" : "hover:bg-neutral-100"
                                    )}
                                >
                                    <User className="w-4 h-4" /> Customer Portal
                                </button>
                                <button
                                    onClick={() => setRole('admin')}
                                    className={cn(
                                        "w-full flex items-center gap-2 p-2 rounded-lg text-xs font-medium transition-all",
                                        role === 'admin' ? "bg-primary text-white" : "hover:bg-neutral-100"
                                    )}
                                >
                                    <Shield className="w-4 h-4" /> Admin ROI Dashboard
                                </button>
                                <button
                                    onClick={() => setRole('ops')}
                                    className={cn(
                                        "w-full flex items-center gap-2 p-2 rounded-lg text-xs font-medium transition-all",
                                        role === 'ops' ? "bg-primary text-white" : "hover:bg-neutral-100"
                                    )}
                                >
                                    <Briefcase className="w-4 h-4" /> Logistics / Ops
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
