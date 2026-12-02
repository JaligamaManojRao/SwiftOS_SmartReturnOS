"use client";

import { useState, useEffect, useCallback } from 'react';
import {
    Camera,
    ShieldCheck,
    CheckCircle,
    ChevronLeft,
    User,
    Package,
    AlertTriangle,
    Leaf,
    QrCode,
    Search,
    Clock,
    ArrowRight,
    Filter,
    MoreHorizontal,
    Monitor,
    Zap,
    ExternalLink,
    AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, Badge, Progress } from "@/components/ui/Layout";
import { api, type TicketRecord } from "@/services/api";

type Ticket = TicketRecord;

const refNumber = (id: string) => 100 + ([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 900);

export const StaffScanner = () => {
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [loadError, setLoadError] = useState("");
    const [acting, setActing] = useState(false);

    const fetchTickets = useCallback(async () => {
        try {
            setRecentTickets(await api.getTickets());
            setLoadError("");
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : "Failed to load tickets");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        api.getTickets()
            .then((data) => { if (active) { setRecentTickets(data); setLoadError(""); } })
            .catch((error) => { if (active) setLoadError(error instanceof Error ? error.message : "Failed to load tickets"); })
            .finally(() => { if (active) setIsLoading(false); });
        return () => { active = false; };
    }, []);

    const decide = async (status: Ticket["status"]) => {
        if (!selectedTicket) return;
        setActing(true);
        setLoadError("");
        try {
            const updated = await api.updateTicket(selectedTicket.id, status);
            setSelectedTicket(updated);
            setRecentTickets(prev => prev.map(t => (t.id === updated.id ? updated : t)));
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : "Update failed");
        } finally {
            setActing(false);
        }
    };

    const getRiskVariant = (score: number) => {
        if (score < 0.3) return 'success';
        if (score < 0.7) return 'warning';
        return 'error';
    };

    const getRiskLabel = (score: number) => {
        if (score < 0.3) return 'Low Risk';
        if (score < 0.7) return 'Medium Risk';
        return 'High Risk';
    };

    const filteredTickets = recentTickets.filter(t =>
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.order_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.ai_analysis.damage_type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#F9FAFB] text-neutral-900 font-sans antialiased overflow-x-hidden">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-blue-400/5 rounded-full blur-[100px]" />
            </div>

            <div className="max-w-[1400px] mx-auto p-6 lg:p-10 space-y-10 relative z-10">
                <AnimatePresence mode="wait">
                    {!selectedTicket ? (
                        <motion.div
                            key="list"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
                            transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                            className="space-y-8"
                        >
                            {/* Header Section */}
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-white/60 backdrop-blur-3xl p-10 rounded-[3rem] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.02)] ring-1 ring-neutral-200/50">
                                <div className="space-y-3">
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-neutral-900 text-white rounded-full mb-2 shadow-lg shadow-neutral-900/10">
                                        <Zap className="w-3.5 h-3.5 text-primary fill-primary" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Live Intelligence Feed</span>
                                    </div>
                                    <h1 className="text-5xl font-black tracking-tight text-neutral-900 flex items-center gap-4">
                                        Command <span className="text-primary underline decoration-neutral-200 underline-offset-8">Center</span>
                                    </h1>
                                    <p className="text-neutral-500 font-bold text-lg max-w-xl leading-relaxed">
                                        Sub-second visual verification and automated fraud detection for SwiftOS Enterprise.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="relative group flex-1 min-w-[300px]">
                                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-primary transition-all" />
                                        <input
                                            type="text"
                                            placeholder="Search IDs, Orders, or Issues..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="bg-neutral-100 border-none rounded-2xl pl-12 pr-6 py-4 text-sm font-bold w-full focus:outline-none focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all shadow-inner"
                                        />
                                    </div>
                                    <button className="p-4 bg-white border border-neutral-100 rounded-2xl hover:bg-neutral-50 transition-all shadow-sm hover:shadow-md active:scale-95">
                                        <Filter className="w-5 h-5 text-neutral-600" />
                                    </button>
                                    <button onClick={() => { setIsLoading(true); void fetchTickets(); }} className="p-4 bg-primary text-white rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-primary/20 active:scale-95 flex items-center gap-2 font-black text-xs uppercase tracking-widest">
                                        <QrCode className="w-5 h-5" />
                                        Refresh
                                    </button>
                                </div>
                            </div>

                            {/* Main Grid View */}
                            <Card className="p-0 overflow-hidden border-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.04)] rounded-[3rem] bg-white/80 backdrop-blur-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-neutral-50/50 border-b border-neutral-100/50">
                                                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Target Ticket</th>
                                                <th className="px-8 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Order System</th>
                                                <th className="px-8 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Vision Analysis</th>
                                                <th className="px-8 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Risk Profile</th>
                                                <th className="px-8 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 text-right">Activity</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-100/50">
                                            {loadError && (
                                                <tr><td colSpan={5} role="alert" className="px-10 py-6 text-sm font-bold text-red-600">{loadError}</td></tr>
                                            )}
                                            {isLoading ? (
                                                [...Array(6)].map((_, i) => (
                                                    <tr key={i} className="animate-pulse">
                                                        <td colSpan={5} className="px-10 py-8 bg-neutral-50/20">
                                                            <div className="h-4 bg-neutral-100 rounded-full w-[60%]" />
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : filteredTickets.length > 0 ? (
                                                filteredTickets.map((ticket, index) => (
                                                    <motion.tr
                                                        key={ticket.id}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: index * 0.05 }}
                                                        onClick={() => setSelectedTicket(ticket)}
                                                        className="group hover:bg-primary/5 transition-all cursor-pointer relative"
                                                    >
                                                        <td className="px-10 py-8">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center font-mono text-sm font-black text-neutral-500 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                                                                    {ticket.id.slice(0, 2)}
                                                                </div>
                                                                <div>
                                                                    <p className="font-mono text-xs font-black tracking-tight text-neutral-900">{ticket.id.slice(0, 16).toUpperCase()}...</p>
                                                                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Ref ID: WH-{refNumber(ticket.id)}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-8">
                                                            <div className="flex items-center gap-3">
                                                                <span className="w-8 h-8 rounded-full bg-neutral-50 border border-neutral-100 flex items-center justify-center">
                                                                    <Package className="w-4 h-4 text-neutral-400" />
                                                                </span>
                                                                <span className="text-base font-black text-neutral-900">#{ticket.order_id}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-8">
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                                                    <span className="text-sm font-black text-neutral-800">{ticket.ai_analysis.damage_type}</span>
                                                                </div>
                                                                <Progress value={ticket.ai_analysis.defect_confidence * 100} className="h-1 bg-neutral-100 w-32" />
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-8">
                                                            <Badge variant={getRiskVariant(ticket.ai_analysis.fraud_risk_score)} className="px-4 py-2 rounded-xl text-[10px] font-black border-none ring-1 ring-inset uppercase tracking-widest bg-white shadow-sm">
                                                                {getRiskLabel(ticket.ai_analysis.fraud_risk_score)}
                                                            </Badge>
                                                        </td>
                                                        <td className="px-8 py-8 text-right">
                                                            <div className="flex items-center justify-end gap-6">
                                                                <div className="text-right">
                                                                    <p className="text-sm font-black text-neutral-900">{new Date(ticket.created_at).toLocaleDateString()}</p>
                                                                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{new Date(ticket.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                                </div>
                                                                <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-100 transition-all group-hover:bg-primary group-hover:border-primary">
                                                                    <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-white transition-all transform group-hover:translate-x-1" />
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </motion.tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={5} className="px-10 py-32 text-center bg-neutral-50/30">
                                                        <div className="max-w-md mx-auto space-y-6">
                                                            <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mx-auto ring-1 ring-neutral-200">
                                                                <Monitor className="w-10 h-10 text-neutral-200" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-2xl font-black text-neutral-900">No telemetry found</h3>
                                                                <p className="text-neutral-500 font-bold mt-2">Adjust your filters or initiate a scan from the field.</p>
                                                            </div>
                                                            <button onClick={() => setSearchQuery("")} className="text-primary font-black uppercase text-xs tracking-[0.2em] hover:opacity-70">Clear Filters</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </Card>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="detail"
                            initial={{ opacity: 0, scale: 1.02, filter: 'blur(20px)' }}
                            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
                            className="space-y-10"
                        >
                            {/* Detail Header */}
                            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <button
                                    onClick={() => setSelectedTicket(null)}
                                    className="group flex items-center gap-4 px-8 py-4 bg-black text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-black/20 hover:translate-x-[-10px] transition-all"
                                >
                                    <ChevronLeft className="w-5 h-5 group-hover:translate-x-[-2px] transition-transform" />
                                    Return to Grid
                                </button>

                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col text-right">
                                        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Protocol ID</p>
                                        <p className="font-mono text-sm font-black text-neutral-900">{selectedTicket.id}</p>
                                    </div>
                                    <button className="p-4 bg-white border border-neutral-100 rounded-2xl hover:bg-neutral-50 transition-all shadow-sm">
                                        <ExternalLink className="w-5 h-5 text-neutral-600" />
                                    </button>
                                </div>
                            </header>

                            {/* Detailed Analysis Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                {/* Left Side: Visuals */}
                                <div className="lg:col-span-8 space-y-10">
                                    <Card className="rounded-[4rem] p-12 border-0 shadow-[0_32px_96px_rgba(0,0,0,0.06)] bg-white relative overflow-hidden group">
                                        {/* Grid background effect */}
                                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '40px 40px' }} />

                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 relative z-10">
                                            <div className="space-y-2">
                                                <h2 className="text-4xl font-black tracking-tight flex items-center gap-5">
                                                    <div className="w-14 h-14 rounded-[1.5rem] bg-neutral-900 flex items-center justify-center text-white shadow-xl rotate-[-3deg]">
                                                        <Camera size={24} />
                                                    </div>
                                                    Visual Verification
                                                </h2>
                                                <p className="text-neutral-500 font-bold text-lg max-w-lg">
                                                    Neural engine comparison between field capture and production master.
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="flex -space-x-4">
                                                    {[1, 2, 3].map(i => (
                                                        <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-neutral-100 flex items-center justify-center text-[10px] font-black">AI</div>
                                                    ))}
                                                </div>
                                                <span className="text-[11px] font-black uppercase text-neutral-400">Scan Points: 1,420</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between px-2">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                            <User size={18} />
                                                        </div>
                                                        <span className="text-xs font-black uppercase tracking-[0.2em] text-neutral-900 underline decoration-primary decoration-4 underline-offset-4">Capture Source</span>
                                                    </div>
                                                    <Badge variant="success" className="bg-green-500 text-white border-none shadow-lg shadow-green-500/20">LIVE</Badge>
                                                </div>
                                                <div className="aspect-[4/3] rounded-[3rem] bg-neutral-100 overflow-hidden border-8 border-white shadow-2xl relative group/img">
                                                    <img
                                                        src={selectedTicket.user_image_data ? `data:image/jpeg;base64,${selectedTicket.user_image_data}` : "https://images.unsplash.com/photo-1551028919-ac66c5f8b63b?w=800&q=80"}
                                                        className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover/img:scale-125"
                                                        alt="User Upload"
                                                    />
                                                    {/* Scanning Effect */}
                                                    <motion.div
                                                        animate={{ top: ['0%', '100%', '0%'] }}
                                                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent blur-[2px] z-20 pointer-events-none"
                                                    />
                                                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                                        <Search className="w-12 h-12 text-white" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between px-2">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                                                            <Package size={18} />
                                                        </div>
                                                        <span className="text-xs font-black uppercase tracking-[0.2em] text-neutral-900">Master Sample</span>
                                                    </div>
                                                    <span className="text-[10px] font-black text-neutral-400 uppercase">Library: V2.4</span>
                                                </div>
                                                <div className="aspect-[4/3] rounded-[3rem] bg-neutral-100 overflow-hidden border-8 border-white shadow-2xl relative group/img grayscale opacity-70">
                                                    <img
                                                        src={selectedTicket.product_image_url || "https://images.unsplash.com/photo-1551028919-ac66c5f8b63b?w=800&q=80"}
                                                        className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover/img:scale-110"
                                                        alt="Catalog Reference"
                                                    />
                                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-10">
                                                        <div className="w-full h-full border border-dashed border-white/50 rounded-[2rem] flex items-center justify-center">
                                                            <p className="bg-black/80 backdrop-blur-md px-6 py-3 rounded-2xl font-black text-[11px] shadow-2xl text-white uppercase tracking-[0.3em]">Neural Baseline</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* AI Assessment Card */}
                                    <div className="bg-neutral-900 text-white rounded-[4rem] p-12 shadow-[0_40px_100px_rgba(0,0,0,0.15)] relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 group-hover:bg-primary/30 transition-all duration-1000" />

                                        <div className="flex items-center gap-6 mb-12">
                                            <div className="w-16 h-16 rounded-[1.5rem] bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/40 group-hover:scale-110 group-hover:rotate-6 transition-all">
                                                <ShieldCheck size={36} />
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-black uppercase tracking-[0.1em]">Gemini Intelligence</h3>
                                                <p className="text-neutral-400 font-bold text-lg">Autonomous defect analysis and risk scoring.</p>
                                            </div>
                                        </div>

                                        <blockquote className="text-3xl font-black leading-tight mb-12 max-w-3xl italic">
                                            <span className="text-primary">"</span>Analysis confirms {selectedTicket.ai_analysis.damage_type.toLowerCase()} with a confidence interval of {(selectedTicket.ai_analysis.defect_confidence * 100).toFixed(1)}%. Behavior baseline indicates zero manual intervention needed.<span className="text-primary">"</span>
                                        </blockquote>

                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                                            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-3xl hover:bg-white/10 transition-all">
                                                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-3">Risk Vector</p>
                                                <p className={`text-xl font-black ${getRiskVariant(selectedTicket.ai_analysis.fraud_risk_score) === 'success' ? 'text-green-400' : 'text-yellow-400'}`}>
                                                    {getRiskLabel(selectedTicket.ai_analysis.fraud_risk_score)}
                                                </p>
                                            </div>
                                            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-3xl hover:bg-white/10 transition-all">
                                                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-3">Confidence</p>
                                                <p className="text-xl font-black text-white">{(selectedTicket.ai_analysis.defect_confidence * 100).toFixed(0)}%</p>
                                            </div>
                                            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-3xl hover:bg-white/10 transition-all">
                                                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-3">Condition</p>
                                                <p className="text-xl font-black text-white">Grade B+</p>
                                            </div>
                                            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-3xl hover:bg-white/10 transition-all">
                                                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-3">System Path</p>
                                                <p className="text-xl font-black text-primary">FastTrack</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Summary & Actions */}
                                <div className="lg:col-span-4 space-y-10">
                                    <div className="bg-white/60 backdrop-blur-2xl p-10 rounded-[4rem] border border-white shadow-[0_24px_48px_rgba(0,0,0,0.03)] ring-1 ring-neutral-200/50 sticky top-10">
                                        <h3 className="text-3xl font-black tracking-tight mb-10 flex items-center gap-3">
                                            Summary <span className="w-2 h-2 rounded-full bg-primary" />
                                        </h3>

                                        <div className="space-y-6">
                                            <div className="group">
                                                <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-3 group-hover:text-primary transition-colors">Transaction Details</p>
                                                <div className="grid grid-cols-1 gap-3">
                                                    {[
                                                        { label: 'Order ID', value: '#' + selectedTicket.order_id, icon: Clock },
                                                        { label: 'Warehouse ID', value: 'ECO-WEST-02', icon: Monitor },
                                                        { label: 'Return Mode', value: selectedTicket.green_choice ? 'Sustainable' : 'Standard', icon: Leaf, highlight: selectedTicket.green_choice },
                                                        { label: 'Escrow Key', value: selectedTicket.id.slice(-8).toUpperCase(), icon: Zap }
                                                    ].map((item, i) => (
                                                        <div key={i} className="flex justify-between items-center p-5 bg-neutral-100/50 hover:bg-white hover:shadow-xl hover:shadow-neutral-200/50 rounded-[1.5rem] border border-transparent hover:border-neutral-100 transition-all">
                                                            <div className="flex items-center gap-3">
                                                                <item.icon className={`w-4 h-4 ${item.highlight ? 'text-green-500 fill-green-500/20' : 'text-neutral-400'}`} />
                                                                <span className="text-xs font-bold text-neutral-500">{item.label}</span>
                                                            </div>
                                                            <span className={`text-sm font-black ${item.highlight ? 'text-green-600' : 'text-neutral-900'}`}>{item.value}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="pt-10 space-y-4">
                                                <button onClick={() => decide('approved')} disabled={acting || selectedTicket.status === 'approved'} className="w-full disabled:opacity-50 bg-black text-white py-8 rounded-[2.5rem] font-black text-lg uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-neutral-800 transition-all shadow-[0_20px_40px_rgba(0,0,0,0.2)] hover:shadow-[0_25px_50px_rgba(0,0,0,0.25)] group active:scale-[0.98]">
                                                    <CheckCircle className="w-6 h-6 text-primary group-hover:scale-125 transition-transform" />
                                                    {selectedTicket.status === 'approved' ? 'Approved' : 'Finalize Approval'}
                                                </button>
                                                <button onClick={() => decide('flagged')} disabled={acting || selectedTicket.status === 'flagged'} className="w-full disabled:opacity-50 bg-white border-2 border-red-50 text-red-600 py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-red-50 hover:border-red-200 transition-all group active:scale-[0.98]">
                                                    <AlertCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                                    Flag for Manual Review
                                                </button>
                                            </div>

                                            <div className="text-center pt-6">
                                                <div className="flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                                                    System Secure • OPS-SYS-772
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
