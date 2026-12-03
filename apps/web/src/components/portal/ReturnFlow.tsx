"use client";

import { useState, useEffect } from 'react';
import { Upload, Camera, CheckCircle2, Leaf, QrCode, Sparkles, ArrowRight, Clock, ShieldCheck, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from "@/services/api";

const steps = ['Photo', 'Details', 'Review', 'Pickup', 'Done'];

interface AnalysisResult {
    is_damaged: boolean;
    damage_type: string;
    fraud_risk_score: number;
    is_minor: boolean;
}

interface Ticket {
    id: string;
    qr: string;
    slot: string;
}

interface Slot {
    id: string;
    time: string;
    is_booked: boolean;
}

interface ReturnFlowProps {
    orderId: string;
    productId?: string;
    reason?: string;
    returnType?: 'return' | 'exchange';
    onComplete: (resolution: string) => void;
}

export const ReturnFlow = ({ orderId, productId, reason, returnType, onComplete }: ReturnFlowProps) => {
    const [error, setError] = useState('');
    const [choice, setChoice] = useState<'exchange' | 'refund'>(returnType === 'return' ? 'refund' : 'exchange');
    const [step, setStep] = useState(0);
    const [image, setImage] = useState<string | null>(null);
    const [description, setDescription] = useState('');
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [slots, setSlots] = useState<Slot[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

    const handleNext = () => setStep(step + 1);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
            if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB.'); return; }
            setError('');
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAnalysis = async () => {
        if (!image) return;

        setStep(2);
        setIsAnalyzing(true);
        setError("");

        try {
            const data = await api.verifyReturn({
                order_id: orderId,
                product_id: productId,
                description: [reason && `Reason: ${reason}`, returnType && `Type: ${returnType}`, description].filter(Boolean).join(". "),
                image_base64: image.split(',')[1] ?? "",
            });
            setAnalysis({
                is_damaged: data.ai_analysis.is_damaged,
                damage_type: data.ai_analysis.damage_type,
                fraud_risk_score: data.ai_analysis.fraud_risk_score,
                is_minor: data.ai_analysis.is_minor
            });
            setTicket({ id: data.id, qr: data.qr_data, slot: "Not Scheduled" });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Analysis failed. Please try again.");
            setStep(1);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const submitReturn = async () => {
        if (!ticket || !selectedSlot) return;
        setIsAnalyzing(true);
        setError("");
        try {
            const data = await api.bookSlot(ticket.id, selectedSlot, choice);
            setTicket(prev => prev ? ({ ...prev, slot: new Date(data.assigned_slot).toLocaleString() }) : null);
            setStep(4);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not book this slot.");
            api.getSlots().then(setSlots).catch(() => { });
            setSelectedSlot(null);
        } finally {
            setIsAnalyzing(false);
        }
    };

    useEffect(() => {
        if (step === 3) {
            api.getSlots()
                .then(setSlots)
                .catch((e: Error) => setError(e.message));
        }
    }, [step]);

    const riskLabel = analysis
        ? analysis.fraud_risk_score < 0.3 ? 'Low' : analysis.fraud_risk_score < 0.7 ? 'Medium' : 'High'
        : '';
    const panel = "rounded-2xl border border-border bg-card p-5 shadow-md sm:p-8 md:p-12";
    const primaryBtn = "flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-medium text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 disabled:shadow-none active:scale-[0.99]";

    return (
        <div className="mx-auto max-w-3xl text-neutral-900">
            <ol className="mb-10 flex items-center justify-between" aria-label="Progress">
                {steps.map((label, i) => (
                    <li key={label} className="flex flex-1 items-center last:flex-none" aria-current={i === step ? 'step' : undefined}>
                        <div className="flex flex-col items-center gap-2">
                            <span className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition-colors ${i < step ? 'border-primary bg-primary text-white' : i === step ? 'border-accent bg-card text-accent' : 'border-border bg-card text-neutral-400'}`}>
                                {i < step ? <Check size={16} /> : i + 1}
                            </span>
                            <span className={`text-xs ${i <= step ? 'text-neutral-800' : 'text-neutral-400'}`}>{label}</span>
                        </div>
                        {i < steps.length - 1 && <span className={`mx-1.5 mb-6 h-px flex-1 sm:mx-3 ${i < step ? 'bg-primary' : 'bg-border'}`} />}
                    </li>
                ))}
            </ol>

            {error && (
                <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-[#8e2c2c]">{error}</div>
            )}

            <AnimatePresence mode="wait">
                {step === 0 && (
                    <motion.section key="s0" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={panel}>
                        <h2 className="text-2xl sm:text-3xl">Show us the item</h2>
                        <p className="mt-2 max-w-md text-neutral-500">Add a clear, well-lit photo. It helps us approve your request faster.</p>

                        <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" id="img-up" />
                        <label htmlFor="img-up" className="mt-8 block cursor-pointer rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 transition hover:border-accent focus-within:border-accent">
                            {image ? (
                                <div className="group relative aspect-video overflow-hidden rounded-2xl">
                                    <img src={image} alt="Your uploaded item" className="h-full w-full object-cover" />
                                    <div className="absolute inset-0 flex items-center justify-center bg-primary/50 opacity-0 transition group-hover:opacity-100">
                                        <span className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium"><Camera size={16} /> Choose a different photo</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center px-6 py-16 text-center">
                                    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"><Upload size={22} /></span>
                                    <span className="text-lg font-medium">Choose a photo</span>
                                    <span className="mt-1 text-sm text-neutral-500">JPG, PNG or WEBP, up to 5 MB</span>
                                </div>
                            )}
                        </label>

                        <button onClick={handleNext} disabled={!image} className={`${primaryBtn} mt-8`}>Continue <ArrowRight size={18} /></button>
                    </motion.section>
                )}

                {step === 1 && (
                    <motion.section key="s1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={panel}>
                        <h2 className="text-3xl">What happened?</h2>
                        <p className="mt-2 max-w-md text-neutral-500">A sentence or two is plenty, for example where the damage is.</p>
                        <label htmlFor="desc" className="sr-only">Describe the issue</label>
                        <textarea
                            id="desc"
                            className="mt-8 h-44 w-full resize-none rounded-xl border border-border bg-neutral-50 p-5 text-base placeholder:text-neutral-400 focus:border-accent focus:bg-card focus:outline-none focus:ring-1 focus:ring-accent"
                            placeholder="The zipper stopped working after two wears…"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <div className="mt-2 flex justify-between text-xs text-neutral-500">
                            <span>{description.length < 5 ? 'Add at least 5 characters.' : ''}</span>
                            <span>{description.length}/1000</span>
                        </div>
                        <button onClick={handleAnalysis} disabled={description.trim().length < 5} className={`${primaryBtn} mt-6`}>
                            <Sparkles size={18} /> Check my photo
                        </button>
                    </motion.section>
                )}

                {step === 2 && (
                    <motion.section key="s2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`${panel} min-h-[420px]`}>
                        {isAnalyzing || !analysis ? (
                            <div className="flex min-h-[340px] flex-col items-center justify-center text-center" role="status">
                                <span className="mb-6 h-12 w-12 animate-spin rounded-full border-2 border-neutral-200 border-t-accent" />
                                <h2 className="text-2xl">Reviewing your photo</h2>
                                <p className="mt-2 text-neutral-500">This usually takes a few seconds.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex items-start gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                                    <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={22} />
                                    <div>
                                        <h2 className="text-2xl text-emerald-900">Your request is ready</h2>
                                        <p className="mt-1 text-emerald-800">We found: {analysis.damage_type}. Verification risk: {riskLabel}.</p>
                                    </div>
                                </div>

                                <div className="rounded-2xl bg-primary p-6 text-white md:p-10">
                                    <p className="flex items-center gap-2 text-sm text-white/70"><Leaf size={16} className="text-accent" /> Our suggestion</p>
                                    <h3 className="mt-3 font-display text-2xl sm:text-3xl">Exchange and get 10% extra credit</h3>
                                    <p className="mt-3 max-w-md text-white/70">Swap for the right size and we add a bonus to your store credit. Exchanges also avoid about 2.4 kg of CO₂.</p>
                                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                        <button onClick={() => { setChoice('exchange'); handleNext(); }} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 font-medium text-primary transition hover:bg-neutral-100">
                                            Exchange for credit <ArrowRight size={18} />
                                        </button>
                                        <button onClick={() => { setChoice('refund'); handleNext(); }} className="flex-1 rounded-xl border border-white/30 px-6 py-4 font-medium text-white transition hover:bg-white/10">
                                            Refund to my card
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.section>
                )}

                {step === 3 && (
                    <motion.section key="s3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={panel}>
                        <h2 className="text-3xl">Choose a pickup time</h2>
                        <p className="mt-2 max-w-md text-neutral-500">We'll collect the item from your address. Pick the slot that suits you.</p>

                        <div className="mt-8 grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3" role="radiogroup" aria-label="Pickup slots">
                            {slots.length > 0 ? slots.map((s) => {
                                const selected = selectedSlot === s.time;
                                return (
                                    <button
                                        key={s.id}
                                        role="radio"
                                        aria-checked={selected}
                                        onClick={() => !s.is_booked && setSelectedSlot(s.time)}
                                        disabled={s.is_booked}
                                        className={`rounded-xl border p-4 text-left transition ${selected ? 'border-primary bg-primary text-white' : s.is_booked ? 'cursor-not-allowed border-border bg-neutral-50 text-neutral-400' : 'border-border bg-card hover:border-accent'}`}
                                    >
                                        <span className={`block text-sm ${selected ? 'text-white/70' : 'text-neutral-500'}`}>
                                            {new Date(s.time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                        </span>
                                        <span className="mt-1 block text-xl font-medium">{new Date(s.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        {s.is_booked && <span className="mt-1 block text-xs">Fully booked</span>}
                                    </button>
                                );
                            }) : (
                                <div className="col-span-full flex flex-col items-center rounded-xl border border-dashed border-border py-16 text-neutral-500" role="status">
                                    <Clock className="mb-3" size={22} />
                                    Loading available times…
                                </div>
                            )}
                        </div>

                        <button onClick={submitReturn} disabled={!selectedSlot || isAnalyzing} className={`${primaryBtn} mt-8`}>
                            {isAnalyzing ? 'Booking…' : 'Confirm pickup'} <ArrowRight size={18} />
                        </button>
                    </motion.section>
                )}

                {step === 4 && ticket && (
                    <motion.section key="s4" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className={`${panel} relative overflow-hidden text-center`}>
                        <div className="hairline-gold absolute inset-x-0 top-0" />
                        <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"><ShieldCheck size={26} /></span>
                        <h2 className="text-3xl sm:text-4xl">You're all set</h2>
                        <p className="mx-auto mt-2 max-w-sm text-neutral-500">Show this code to the courier at pickup. It stays valid for 48 hours.</p>

                        <div className="mx-auto mt-8 inline-block rounded-2xl border border-border bg-card p-4 shadow-sm">
                            {ticket.qr ? (
                                <img src={`data:image/png;base64,${ticket.qr}`} alt={`QR code for return ${ticket.id}`} className="h-48 w-48" />
                            ) : (
                                <QrCode size={192} className="text-neutral-900" />
                            )}
                        </div>

                        <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-6 border-t border-border pt-8 text-left">
                            <div>
                                <dt className="text-sm text-neutral-500">Return reference</dt>
                                <dd className="mt-1 font-mono text-lg">{ticket.id}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-neutral-500">Pickup</dt>
                                <dd className="mt-1 text-lg font-medium">{ticket.slot}</dd>
                            </div>
                        </dl>

                        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                            <button onClick={() => onComplete(choice)} className={primaryBtn}>Done</button>
                            <button onClick={() => window.print()} className="w-full rounded-xl border border-border px-6 py-4 font-medium transition hover:border-accent hover:text-accent sm:w-auto sm:whitespace-nowrap">
                                Print this pass
                            </button>
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>
        </div>
    );
};
