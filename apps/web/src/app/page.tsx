"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import confetti from "canvas-confetti";
import { Navbar, type AppView } from "@/components/portal/Navbar";
import { OrderHistory } from "@/components/portal/OrderHistory";
import { WalletView } from "@/components/portal/Wallet";
import { MyReturns } from "@/components/portal/MyReturns";
import { SuccessTimeline } from "@/components/portal/SuccessTimeline";
import { SignIn } from "@/components/portal/SignIn";
import { ItemSelection } from "@/components/portal/ItemSelection";
import { ReasonSelection } from "@/components/portal/ReasonSelection";
import { ReturnFlow } from "@/components/portal/ReturnFlow";
import { SupportChat } from "@/components/portal/SupportChat";
import { AdminView } from "@/components/views/AdminView";
import { OpsView } from "@/components/views/OpsView";
import { DemoControls } from "@/components/DemoControls";
import { Tabs } from "@/components/ui/Layout";
import { api, UNAUTHORIZED_EVENT, type OrderHistoryItem, type SessionUser } from "@/services/api";
import type { Product } from "@/data/mockData";

export type ReturnStep =
  | 'HISTORY'
  | 'SELECT_ITEM'
  | 'REASON_SELECTION'
  | 'RETURN_FLOW'
  | 'SUCCESS';

const defaultView = (u: SessionUser): AppView => (u.role === 'admin' ? 'admin' : u.role === 'staff' ? 'ops' : 'customer');

export default function Home() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [view, setView] = useState<AppView>('customer');
  const [step, setStep] = useState<ReturnStep>('HISTORY');

  const [returnType, setReturnType] = useState<'return' | 'exchange'>('exchange');
  const [history, setHistory] = useState<OrderHistoryItem[] | null>(null);
  const [historyError, setHistoryError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderHistoryItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<Product | null>(null);
  const [reason, setReason] = useState("");
  const [resolution, setResolution] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [activePortalTab, setActivePortalTab] = useState('returns');

  const loadOrders = useCallback(() => {
    setHistoryError("");
    api.getOrderHistory().then(setHistory).catch((e: Error) => setHistoryError(e.message));
  }, []);

  const startSession = useCallback((u: SessionUser) => {
    setUser(u);
    setView(defaultView(u));
    setStep('HISTORY');
    if (u.role === 'customer') loadOrders();
  }, [loadOrders]);

  const clearSession = useCallback(() => {
    setUser(null);
    setHistory(null);
    setSelectedOrder(null);
    setSelectedItem(null);
    setStep('HISTORY');
    setActivePortalTab('returns');
  }, []);

  // Restore an existing session on load.
  useEffect(() => {
    let active = true;
    api.me()
      .then(({ user: u }) => { if (active && u) startSession(u); })
      .catch(() => { })
      .finally(() => { if (active) setBooting(false); });
    return () => { active = false; };
  }, [startSession]);

  // An expired session on any request returns the person to sign-in.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, clearSession);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearSession);
  }, [clearSession]);

  const handleSignOut = async () => {
    await api.logout().catch(() => { });
    clearSession();
  };

  const handleBack = () => {
    switch (step) {
      case 'SELECT_ITEM': setStep('HISTORY'); break;
      case 'REASON_SELECTION': setStep('SELECT_ITEM'); break;
      case 'RETURN_FLOW': setStep('REASON_SELECTION'); break;
      default: break;
    }
  };

  const handleSignedIn = (u: SessionUser) => startSession(u);

  const handleReturnComplete = (res: string) => {
    setResolution(res === 'refund' ? 'Refund' : 'Exchange');
    setTrackingNumber("RET-" + crypto.randomUUID().slice(0, 8).toUpperCase());
    setStep('SUCCESS');
    loadOrders();
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#17302a', '#8a6a2f', '#d9c28f']
    });
  };

  const nextStep = (next: ReturnStep) => setStep(next);

  const renderPortalContent = () => {
    switch (step) {
      case 'HISTORY':
        if (activePortalTab === 'wallet') return <WalletView />;
        if (activePortalTab === 'status') return <MyReturns onStartReturn={() => setActivePortalTab('returns')} />;
        return <OrderHistory orders={history} error={historyError} onSelectOrder={(o) => { setSelectedOrder(o); nextStep('SELECT_ITEM'); }} />;
      case 'SELECT_ITEM':
        if (!selectedOrder) return null;
        return <ItemSelection
          order={selectedOrder}
          onSelect={(item, type) => {
            setSelectedItem(item);
            setReturnType(type);
            nextStep('REASON_SELECTION');
          }}
        />;
      case 'REASON_SELECTION':
        if (!selectedItem) return null;
        return <ReasonSelection item={selectedItem} onNext={(r) => { setReason(r); nextStep('RETURN_FLOW'); }} />;
      case 'RETURN_FLOW':
        return <ReturnFlow orderId={selectedOrder?.id ?? ""} productId={selectedItem?.id} reason={reason} returnType={returnType} onComplete={handleReturnComplete} />;
      case 'SUCCESS':
        return <SuccessTimeline trackingNumber={trackingNumber} resolution={resolution} />;
      default:
        return null;
    }
  };

  const renderView = () => {
    if (booting) {
      return (
        <main className="flex-1 flex items-center justify-center" role="status" aria-label="Loading">
          <Loader2 className="h-6 w-6 animate-spin text-secondary" />
        </main>
      );
    }

    if (!user) {
      return (
        <main className="flex-1 grid lg:grid-cols-[1.1fr_1fr]">
          <section className="relative hidden lg:flex flex-col justify-between gap-12 overflow-hidden bg-primary px-16 py-20 text-white">
            <div className="pointer-events-none absolute inset-6 rounded-2xl border border-accent/40" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-[32rem] w-[32rem] rounded-full border border-accent/30" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-[32rem] w-[32rem] rounded-full border border-accent/20" />
            <div className="relative max-w-lg pt-10">
              <h1 className="font-display text-6xl leading-[1.05] text-white">Returns, handled with care.</h1>
              <p className="mt-8 max-w-sm text-lg leading-relaxed text-white/70">
                Exchange for the right size, keep a store credit with a bonus, or send it back. We collect from your door.
              </p>
            </div>
            <ul className="relative max-w-sm space-y-4 pb-6 text-sm text-white/75">
              <li className="flex gap-3"><span className="mt-2 h-px w-8 bg-accent" />Free collection, no label to print</li>
              <li className="flex gap-3"><span className="mt-2 h-px w-8 bg-accent" />A decision within seconds of your photo</li>
              <li className="flex gap-3"><span className="mt-2 h-px w-8 bg-accent" />Store credit never expires</li>
            </ul>
          </section>
          <section className="flex items-center justify-center px-4 py-16 md:px-12">
            <div className="w-full max-w-md">
              <div className="mb-8 text-center lg:hidden">
                <p className="font-display text-4xl leading-tight">Returns, handled with care.</p>
                <p className="mt-3 text-secondary">Exchange, keep store credit or send it back. We collect from your door.</p>
              </div>
              <SignIn onSignedIn={handleSignedIn} />
            </div>
          </section>
        </main>
      );
    }

    if (view === 'admin' && user.role === 'admin') return <AdminView />;
    if (view === 'ops' && user.role !== 'customer') return <OpsView />;

    return (
      <main className="flex-1 flex flex-col items-center px-4 pb-32 pt-8 md:px-8 md:pb-12 md:pt-12">
        <div className="w-full max-w-2xl">
          {step !== 'SUCCESS' && step !== 'HISTORY' && (
            <button
              onClick={handleBack}
              className="mb-6 flex items-center gap-2 text-sm font-bold text-secondary hover:text-black transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}

          {step === 'HISTORY' && (
            <Tabs
              tabs={[{ id: 'returns', label: 'Orders' }, { id: 'status', label: 'My Returns' }, { id: 'wallet', label: 'Store Credit' }]}
              activeTab={activePortalTab}
              onChange={setActivePortalTab}
            />
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step + activePortalTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "circOut" }}
            >
              {renderPortalContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans selection:bg-primary selection:text-white">
      <Navbar user={user} view={view} onViewChange={setView} onSignOut={handleSignOut} />
      {renderView()}
      <DemoControls />
      <SupportChat />

      <footer className="py-10 px-6 pb-28 md:py-12 md:px-8 md:pb-12 border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6 text-center">
          <p className="text-xs font-bold text-secondary">&copy; {new Date().getFullYear()} SwiftOS Enterprise. All Rights Reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-secondary">
            <a href="#privacy" className="hover:text-primary">Privacy Policy</a>
            <a href="#terms" className="hover:text-primary">Terms of Service</a>
            <a href="#gdpr" className="hover:text-primary">GDPR Compliance</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
