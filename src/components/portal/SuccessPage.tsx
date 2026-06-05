import { useEffect } from "react";
import { Product } from "@/data/mockData";
import { Card, Badge } from "@/components/ui/Layout";
import { Button } from "@/components/ui/Button";
import { CheckCircle, ArrowRight, Package, Download } from "lucide-react";
import confetti from "canvas-confetti";
import Link from "next/link";

export function SuccessPage({ resolution, item }: { resolution: string, item: Product }) {
    useEffect(() => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min: number, max: number) {
            return Math.random() * (max - min) + min;
        }

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="text-center space-y-8 animate-fade-in">
            <div className="relative inline-block">
                <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-20" />
                <div className="bg-green-100 p-4 rounded-full relative">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
            </div>

            <div>
                <h1 className="text-3xl font-black mb-2">Resolution Confirmed</h1>
                <p className="text-secondary">Your {resolution} is being processed.</p>
            </div>

            <Card className="max-w-md mx-auto text-left space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b border-border">
                    <div className="w-16 h-16 bg-neutral-100 rounded-lg overflow-hidden">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h4 className="font-bold">{item.name}</h4>
                        <p className="text-xs text-secondary">Returning for {resolution}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-[10px] uppercase font-bold text-secondary tracking-widest">Pickup Date</p>
                        <p className="font-bold text-sm">May 20, 2024</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase font-bold text-secondary tracking-widest">Tracking Status</p>
                        <Badge variant="success">Awaiting Pickup</Badge>
                    </div>
                </div>
            </Card>

            <div className="flex flex-col gap-3">
                <Button className="w-full">
                    Download Return Label
                    <Download className="ml-2 w-4 h-4" />
                </Button>
                <Link href="/">
                    <Button variant="ghost" className="w-full">
                        Back to Portal
                    </Button>
                </Link>
            </div>

            <div className="hidden">
                {/* Hidden metric for demo */}
                <p data-revenue-saved="45.00">Revenue Saved: $45.00</p>
            </div>
        </div>
    );
}
