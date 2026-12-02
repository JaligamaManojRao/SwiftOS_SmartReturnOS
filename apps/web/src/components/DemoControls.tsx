"use client";

import { useBrand } from "./BrandProvider";
import { BRANDS } from "@/config/brandConfig";
import { useState } from "react";
import { Palette } from "lucide-react";

export function DemoControls() {
    const { setBrand } = useBrand();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Brand preview"
                aria-expanded={isOpen}
                className="bg-primary text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
            >
                <Palette className="w-6 h-6" />
            </button>

            {isOpen && (
                <div className="absolute bottom-16 right-0 bg-white border border-border p-4 rounded-2xl shadow-xl w-64 animate-slide-up">
                    <h3 className="text-sm font-bold mb-4 text-secondary">Brand preview</h3>

                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-semibold text-secondary mb-2">Try another brand</p>
                            <div className="grid grid-cols-3 gap-2">
                                {Object.keys(BRANDS).map((b) => (
                                    <button
                                        key={b}
                                        onClick={() => setBrand(BRANDS[b])}
                                        className="p-1 border border-border rounded-lg hover:border-primary transition-colors text-xs font-medium"
                                    >
                                        {b.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}
