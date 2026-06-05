import { useState } from "react";
import { Product, REASONS } from "@/data/mockData";
import { Card } from "@/components/ui/Layout";
import { Button } from "@/components/ui/Button";
import { Sparkles, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReasonSelection({ item, onNext }: { item: Product, onNext: (reason: string) => void }) {
    const [selectedReason, setSelectedReason] = useState("");

    const isSizeIssue = selectedReason === "size_small" || selectedReason === "size_large";

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold mb-2">Reason for Return</h1>
                <p className="text-secondary text-sm">Tell us why you're returning your {item.name}.</p>
            </div>

            <div className="space-y-3">
                {REASONS.map((reason) => (
                    <label
                        key={reason.id}
                        className={cn(
                            "flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all hover:bg-neutral-50",
                            selectedReason === reason.id ? "border-primary bg-neutral-50 ring-1 ring-primary" : "border-border"
                        )}
                    >
                        <input
                            type="radio"
                            name="reason"
                            className="w-4 h-4 accent-primary"
                            checked={selectedReason === reason.id}
                            onChange={() => setSelectedReason(reason.id)}
                        />
                        <span className="font-medium">{reason.label}</span>
                    </label>
                ))}
            </div>

            {isSizeIssue && (
                <Card className="bg-blue-50/50 border-blue-100 flex gap-3 animate-slide-up">
                    <div className="bg-blue-100 p-2 rounded-lg h-fit">
                        <Sparkles className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-blue-900 text-sm">Smart Recommendation</h4>
                        <p className="text-blue-800 text-xs mt-1">
                            Based on your previous orders and feedback for the {item.name},
                            <strong> Size M</strong> may fit you better than your current {item.size}.
                        </p>
                    </div>
                </Card>
            )}

            <Button
                className="w-full mt-4"
                disabled={!selectedReason}
                onClick={() => onNext(selectedReason)}
            >
                Continue
            </Button>
        </div>
    );
}
