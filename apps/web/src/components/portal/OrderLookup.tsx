import { useState } from "react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, Badge } from "@/components/ui/Layout";
import { Loader2, ShieldCheck, ArrowRight } from "lucide-react";

export function OrderLookup({ onFound }: { onFound: (user: { email: string; name: string; tier: number; score: number; role: string }) => void }) {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [showOtp, setShowOtp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleInitialSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }
        setError("");
        setLoading(true);
        setTimeout(() => {
            setShowOtp(true);
            setLoading(false);
        }, 600);
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const { user } = await api.login(email.trim(), otp);
            onFound(user);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Verification failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
                <div className="bg-primary/5 p-3 rounded-2xl inline-flex items-center justify-center mb-4">
                    <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-3xl font-semibold tracking-tight">Welcome back</h2>
                <p className="text-secondary text-sm">Sign in with your email to see your orders and start a return.</p>
            </div>

            {!showOtp ? (
                <form onSubmit={handleInitialSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-secondary ml-1">Email address</label>
                        <Input
                            required
                            type="email"
                            autoComplete="email"
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="h-12 border-neutral-200 focus:border-primary transition-all rounded-xl"
                        />
                    </div>
                    {error && <p role="alert" className="text-xs font-bold text-red-600 ml-1">{error}</p>}
                    <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-xs" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <>Send my code <ArrowRight className="ml-2 w-4 h-4" /></>}
                    </Button>
                </form>
            ) : (
                <form onSubmit={handleOtpSubmit} className="space-y-4 animate-in fade-in slide-in-from-right-4">
                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center mb-1">
                            <label className="text-xs font-semibold text-secondary ml-1">Verification code</label>
                            <button type="button" onClick={() => { setShowOtp(false); setOtp(""); setError(""); }} className="text-xs font-semibold text-primary hover:underline">Change email</button>
                        </div>
                        <Input
                            required
                            placeholder="Enter 1234"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            className="h-12 text-center text-2xl font-semibold border-neutral-200 focus:border-primary transition-all rounded-xl"
                            maxLength={4}
                        />
                        <p className="text-xs text-center text-secondary font-medium mt-2">Code sent to {email}</p>
                    </div>
                    {error && <p role="alert" className="text-xs font-bold text-red-600 text-center">{error}</p>}
                    <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-xs" disabled={loading || otp.length !== 4}>
                        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Sign in"}
                    </Button>
                </form>
            )}

            <div className="mt-8 pt-6 border-t border-border flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-semibold text-secondary">Secure connection</span>
                </div>
                <div className="flex items-center gap-1 opacity-50 grayscale">
                    <span className="text-xs font-bold text-secondary mr-1">Compliance:</span>
                    <Badge className="text-xs px-1 py-0">GDPR</Badge>
                    <Badge className="text-xs px-1 py-0">PCI-DSS</Badge>
                </div>
            </div>
        </Card>
    );
}
