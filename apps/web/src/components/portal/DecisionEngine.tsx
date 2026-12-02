import { useState, useEffect } from "react";
import { Card, Badge, Progress } from "@/components/ui/Layout";
import { Button } from "@/components/ui/Button";
import { ShieldCheck, Upload, Loader2, CheckCircle2, Search, Zap, AlertTriangle, XCircle, Clock } from "lucide-react";

export function DecisionEngine({ item, reason, user, onNext }: { item: any, reason: string, user: any, onNext: () => void }) {
    const [step, setStep] = useState<'credit-check' | 'upload' | 'analyzing' | 'result'>('credit-check');
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);

    // Tier Logic
    const score = user.score;
    const isTier1 = score > 70; // Good
    const isTier2 = score >= 50 && score <= 70; // Mid
    const isTier3 = score < 50; // Bad

    useEffect(() => {
        if (step === 'credit-check') {
            // Simulate credit check delay
            const timer = setTimeout(() => {
                if (isTier3) {
                    setStep('result'); // Auto-deny low tier without upload
                } else {
                    setStep('upload'); // Proceed to upload for Tier 1 & 2
                }
            }, 2000);
            return () => clearTimeout(timer);
        }

        if (step === 'analyzing') {
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(interval);
                        setTimeout(() => setStep('result'), 800);
                        return 100;
                    }
                    return prev + 2;
                });
            }, 40);
            return () => clearInterval(interval);
        }
    }, [step, isTier3]);

    const handleUpload = () => {
        setUploading(true);
        setTimeout(() => {
            setUploading(false);
            setStep('analyzing');
        }, 1500);
    };

    if (step === 'credit-check') {
        return (
            <div className="text-center py-16 space-y-8 animate-in fade-in duration-700">
                <div className="relative w-24 h-24 mx-auto bg-neutral-100 rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-10 h-10 text-neutral-400 animate-pulse" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight uppercase">Checking Eligibility</h2>
                    <p className="text-secondary text-sm font-medium">Verifying return history and trust score...</p>
                </div>
            </div>
        )
    }

    if (step === 'upload') {
        return (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full mb-4">
                        <CameraIcon className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Visual Verification Required</span>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight">Proof of Condition</h1>
                    <p className="text-secondary text-sm">Great news! You are eligible for a return. Please upload a photo to verify condition.</p>
                </div>

                <div
                    className="group border-2 border-dashed border-border rounded-2xl p-12 text-center transition-all cursor-pointer hover:bg-primary/5 hover:border-primary hover:scale-[1.02] active:scale-[0.98]"
                    onClick={handleUpload}
                >
                    {uploading ? (
                        <div className="space-y-4">
                            <Loader2 className="w-10 h-10 mx-auto animate-spin text-primary" />
                            <p className="text-xs font-black uppercase text-primary tracking-widest">Uploading Securely...</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-neutral-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto group-hover:bg-primary group-hover:text-white transition-colors">
                                <Upload className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-lg font-black uppercase tracking-tight">Tap to Upload Photo</p>
                                <p className="text-sm text-secondary mt-1">AI will verify the product condition instantly</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (step === 'analyzing') {
        return (
            <div className="text-center py-16 space-y-8 animate-in fade-in duration-700">
                <div className="relative w-32 h-32 mx-auto">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-neutral-100" />
                        <circle
                            cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent"
                            strokeDasharray={377}
                            strokeDashoffset={377 - (377 * progress) / 100}
                            className="text-primary transition-all duration-300 ease-out"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Search className="w-10 h-10 text-primary animate-pulse" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight uppercase">AI Verification</h2>
                    <p className="text-secondary text-sm font-medium">Analyzing condition against catalog images...</p>
                    <div className="max-w-xs mx-auto mt-4 px-8">
                        <Progress value={progress} />
                    </div>
                </div>
            </div>
        );
    }

    // Result Step
    return (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
            <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                    <Badge className="bg-neutral-100 text-neutral-600 border-none text-[10px] font-black uppercase">Decision Finalized</Badge>
                </div>
                <h1 className="text-3xl font-black tracking-tight">Verification Result</h1>
            </div>

            <Card className="flex items-center justify-between p-5 bg-neutral-50/50 border-neutral-200">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${isTier1 ? 'bg-green-100' : isTier2 ? 'bg-yellow-100' : 'bg-red-100'}`}>
                        <ShieldCheck className={`w-6 h-6 ${isTier1 ? 'text-green-600' : isTier2 ? 'text-yellow-600' : 'text-red-600'}`} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-secondary">Trust Rating</p>
                        <p className={`font-black text-xl ${isTier1 ? 'text-green-600' : isTier2 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {score}/100 ({isTier1 ? 'TIER 1' : isTier2 ? 'TIER 2' : 'TIER 3'})
                        </p>
                    </div>
                </div>
            </Card>

            {!isTier3 && (
                <div className="bg-white border-2 border-green-100 rounded-2xl p-4 flex items-center gap-4 animate-in slide-in-from-bottom-2">
                    <img src="https://images.unsplash.com/photo-1551028919-ac66c5f8b63b?w=800&q=80" className="w-16 h-16 object-cover rounded-lg bg-neutral-100" />
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <span className="text-xs font-black uppercase text-green-600">Damage Confirmed</span>
                        </div>
                        <p className="text-xs text-secondary font-medium">AI successfully matched the damage pattern.</p>
                    </div>
                </div>
            )}

            {isTier1 && (
                <div className="bg-green-50 border border-green-100 rounded-3xl p-6 text-center space-y-4">
                    <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                        <Zap className="w-8 h-8 text-green-600 fill-green-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-green-800 uppercase tracking-tight">Instant Approval</h3>
                        <p className="text-green-700 text-sm mt-2 leading-relaxed">
                            Your strong history qualifies you for <strong>immediate resolution</strong>. No manual review is needed.
                        </p>
                    </div>
                    <Button onClick={onNext} className="w-full bg-green-600 hover:bg-green-700 text-white font-black uppercase tracking-widest py-6 rounded-2xl shadow-lg shadow-green-200">
                        Select Resolution
                    </Button>
                </div>
            )}

            {isTier2 && (
                <div className="bg-yellow-50 border border-yellow-100 rounded-3xl p-6 text-center space-y-4">
                    <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                        <Clock className="w-8 h-8 text-yellow-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-yellow-800 uppercase tracking-tight">Manual Review Required</h3>
                        <p className="text-yellow-700 text-sm mt-2 leading-relaxed">
                            Based on your profile, this request requires a <strong>brief team review</strong>. We've submitted your evidence.
                        </p>
                    </div>
                    <Button disabled className="w-full bg-yellow-400 text-yellow-900 border-none opacity-50 font-black uppercase tracking-widest py-6 rounded-2xl cursor-not-allowed">
                        Under Review (24-48h)
                    </Button>
                    <p className="text-[10px] font-bold text-yellow-600 uppercase">You will be notified via email</p>
                </div>
            )}

            {isTier3 && (
                <div className="bg-red-50 border border-red-100 rounded-3xl p-6 text-center space-y-4">
                    <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                        <XCircle className="w-8 h-8 text-red-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-red-800 uppercase tracking-tight">Request Denied</h3>
                        <p className="text-red-700 text-sm mt-2 leading-relaxed">
                            We cannot process an automated return for this order due to low trust score.
                        </p>
                    </div>
                    <Button className="w-full bg-white border-2 border-red-100 text-red-600 hover:bg-red-50 font-black uppercase tracking-widest py-6 rounded-2xl">
                        Contact Support Team
                    </Button>
                </div>
            )}
        </div>
    );
}

function CameraIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
        </svg>
    )
}
