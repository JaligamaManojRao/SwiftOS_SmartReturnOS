"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { api, type SessionUser } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Layout";
import { cn } from "@/lib/utils";

type Mode = "customer" | "staff";

export function SignIn({ onSignedIn }: { onSignedIn: (user: SessionUser) => void }) {
    const [mode, setMode] = useState<Mode>("customer");
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [devCode, setDevCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const switchMode = (next: Mode) => {
        setMode(next);
        setError("");
        setCodeSent(false);
        setCode("");
        setPassword("");
    };

    const run = async (task: () => Promise<void>) => {
        setError("");
        setLoading(true);
        try {
            await task();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const sendCode = (e: React.FormEvent) => {
        e.preventDefault();
        void run(async () => {
            const res = await api.requestOtp(email.trim());
            setDevCode(res.dev_code ?? "");
            setCodeSent(true);
        });
    };

    const verifyCode = (e: React.FormEvent) => {
        e.preventDefault();
        void run(async () => onSignedIn((await api.verifyOtp(email.trim(), code)).user));
    };

    const staffSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        void run(async () => onSignedIn((await api.staffLogin(email.trim(), password)).user));
    };

    const label = "text-sm font-medium text-secondary ml-1";
    const errorBox = error && <p role="alert" className="text-sm text-[#8e2c2c]">{error}</p>;

    return (
        <Card className="p-6 sm:p-8">
            <h2 className="text-center text-3xl">Welcome back</h2>
            <p className="mt-2 text-center text-sm text-secondary">
                {mode === "customer" ? "Sign in with your email to see your orders and start a return." : "Sign in with your staff account."}
            </p>

            <div role="tablist" aria-label="Account type" className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1">
                {(["customer", "staff"] as const).map((m) => (
                    <button
                        key={m}
                        type="button"
                        role="tab"
                        aria-selected={mode === m}
                        onClick={() => switchMode(m)}
                        className={cn("rounded-lg py-2 text-sm font-medium transition", mode === m ? "bg-card shadow-sm" : "text-secondary hover:text-foreground")}
                    >
                        {m === "customer" ? "Customer" : "Staff"}
                    </button>
                ))}
            </div>

            {mode === "customer" && !codeSent && (
                <form onSubmit={sendCode} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="email" className={label}>Email address</label>
                        <Input id="email" required type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
                    </div>
                    {errorBox}
                    <Button type="submit" className="h-12 w-full" disabled={loading}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Send my code <ArrowRight className="ml-2 h-4 w-4" /></>}
                    </Button>
                </form>
            )}

            {mode === "customer" && codeSent && (
                <form onSubmit={verifyCode} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label htmlFor="code" className={label}>6-digit code</label>
                            <button type="button" onClick={() => { setCodeSent(false); setCode(""); setError(""); }} className="text-sm font-medium text-accent hover:underline">Change email</button>
                        </div>
                        <Input
                            id="code"
                            required
                            autoFocus
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="000000"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                            className="h-12 text-center text-2xl tracking-[0.5em]"
                        />
                        <p className="text-center text-xs text-secondary">We sent a code to {email}. It expires in 10 minutes.</p>
                    </div>
                    {devCode && (
                        <p className="rounded-lg border border-dashed border-accent/50 bg-accent/5 px-3 py-2 text-center text-sm">
                            Development mode: no email service is set up, so your code is <strong className="font-mono">{devCode}</strong>.
                        </p>
                    )}
                    {errorBox}
                    <Button type="submit" className="h-12 w-full" disabled={loading || code.length !== 6}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
                    </Button>
                </form>
            )}

            {mode === "staff" && (
                <form onSubmit={staffSignIn} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="staff-email" className={label}>Work email</label>
                        <Input id="staff-email" required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="staff-password" className={label}>Password</label>
                        <Input id="staff-password" required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" />
                    </div>
                    {errorBox}
                    <Button type="submit" className="h-12 w-full" disabled={loading}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
                    </Button>
                </form>
            )}

            <p className="mt-6 border-t border-border pt-5 text-center text-xs text-secondary">
                Your session is private to this device and ends when you sign out.
            </p>
        </Card>
    );
}
