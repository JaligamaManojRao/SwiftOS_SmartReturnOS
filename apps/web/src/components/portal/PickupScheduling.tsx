import { useState } from "react";
import { Card } from "@/components/ui/Layout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Calendar, Clock, MapPin, CheckCircle2 } from "lucide-react";

export function PickupScheduling({ onConfirm }: { onConfirm: () => void }) {
    const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    const [time, setTime] = useState("09:00 - 12:00");

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold mb-2">Schedule Pickup</h1>
                <p className="text-secondary text-sm">When should we come by to collect the item?</p>
            </div>

            <div className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Pickup Date
                    </label>
                    <Input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1 flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Preferred Time Slot
                    </label>
                    <select
                        className="flex h-11 w-full rounded-xl border border-border bg-white px-4 py-2 text-base transition-all focus:outline-none focus:ring-1 focus:ring-primary"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                    >
                        <option>09:00 - 12:00</option>
                        <option>12:00 - 15:00</option>
                        <option>15:00 - 18:00</option>
                    </select>
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1 flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> Collection Address
                    </label>
                    <Card className="bg-neutral-50 border-neutral-100 p-4">
                        <p className="text-sm font-medium">John Doe</p>
                        <p className="text-xs text-secondary mt-1">123 Premium Lane, Suite 400<br />New York, NY 10001</p>
                        <button className="text-xs text-primary font-bold mt-2 hover:underline">Change Address</button>
                    </Card>
                </div>
            </div>

            <div className="pt-4">
                <Button className="w-full" onClick={onConfirm}>
                    Confirm Resolution
                    <CheckCircle2 className="ml-2 w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}
