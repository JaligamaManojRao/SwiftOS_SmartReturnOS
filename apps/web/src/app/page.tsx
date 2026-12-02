"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/portal/Navbar";
import { OrderHistory } from "@/components/portal/OrderHistory";
import { WalletView } from "@/components/portal/Wallet";
import { SuccessTimeline } from "@/components/portal/SuccessTimeline";
import { OrderLookup } from "@/components/portal/OrderLookup";
import { ItemSelection } from "@/components/portal/ItemSelection";
import { ReasonSelection } from "@/components/portal/ReasonSelection";
import { DecisionEngine } from "@/components/portal/DecisionEngine";
import { ResolutionOptions } from "@/components/portal/ResolutionOptions";
import { PickupScheduling } from "@/components/portal/PickupScheduling";
import { AdminView } from "@/components/views/AdminView";
import { OpsView } from "@/components/views/OpsView";
import { DemoControls, UserRole } from "@/components/DemoControls";
import { SupportChat } from "@/components/portal/SupportChat";
import { api, OrderHistoryItem } from "@/services/api";
import { Tabs } from "@/components/ui/Layout";
import confetti from "canvas-confetti";

export type ReturnStep =
  | 'ORDER_LOOKUP'
  | 'HISTORY'
  | 'SELECT_ITEM'
  | 'REASON_SELECTION'
  | 'RETURN_FLOW'
  | 'SUCCESS';

import { ReturnFlow } from "@/components/portal/ReturnFlow";
import { MOCK_USERS, type Product } from "@/data/mockData";

type SessionUser = { email: string; name: string; tier: number; score: number; role: string };
import { ArrowLeft } from "lucide-react";

export default function Home() {
  const [role, setRole] = useState<UserRole>('customer');
  const [step, setStep] = useState<ReturnStep>('ORDER_LOOKUP');

  // Return State
  const [user, setUser] = useState<SessionUser>(MOCK_USERS[0]);
  const [returnType, setReturnType] = useState<'return' | 'exchange'>('exchange');

  const [history, setHistory] = useState<OrderHistoryItem[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderHistoryItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<Product | null>(null);
  const [reason, setReason] = useState("");
  const [resolution, setResolution] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [activePortalTab, setActivePortalTab] = useState('returns');

  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    api.getOrderHistory().then(setHistory).catch((e: Error) => setHistoryError(e.message));
  }, []);

  const nextStep = (next: ReturnStep) => setStep(next);

  const handleBack = () => {
    switch (step) {
      case 'HISTORY': setStep('ORDER_LOOKUP'); break;
      case 'SELECT_ITEM': setStep('HISTORY'); break;
      case 'REASON_SELECTION': setStep('SELECT_ITEM'); break;
      case 'RETURN_FLOW': setStep('REASON_SELECTION'); break;
      default: break;
    }
  };

  const handleLogin = (loggedIn: SessionUser) => {
    setUser(loggedIn);
    nextStep('HISTORY');
  };

  const handleReturnComplete = (res: string) => {
    setResolution(res);
    setTrackingNumber("RET-" + crypto.randomUUID().slice(0, 8).toUpperCase());
    nextStep('SUCCESS');
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#000000', '#3B82F6', '#10B981']
    });
  };

  const renderPortalContent = () => {
    switch (step) {
      case 'ORDER_LOOKUP':
        return <OrderLookup onFound={handleLogin} />;
      case 'HISTORY':
        if (activePortalTab === 'wallet') return <WalletView />;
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
        return <ReturnFlow orderId={selectedOrder?.id || "ORD-12345"} productId={selectedItem?.id} reason={reason} returnType={returnType} onComplete={handleReturnComplete} />;
      case 'SUCCESS':
        return <SuccessTimeline trackingNumber={trackingNumber} resolution={resolution} />;
      default:
        return null;
    }
  };

  const renderView = () => {
    if (role === 'admin') return <AdminView />;
    if (role === 'ops') return <OpsView />;

    return (
      <main className="flex-1 flex flex-col items-center py-12 px-4 md:px-8">
        <div className="w-full max-w-2xl">
          {step !== 'ORDER_LOOKUP' && step !== 'SUCCESS' && (
            <button
              onClick={handleBack}
              className="mb-6 flex items-center gap-2 text-sm font-bold text-secondary hover:text-black transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}

          {step === 'HISTORY' && (
            <Tabs
              tabs={[{ id: 'returns', label: 'Returns & Orders' }, { id: 'wallet', label: 'Store Credit' }]}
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
      <Navbar role={role} userName={step === 'ORDER_LOOKUP' ? undefined : user.name} />
      {renderView()}
      <DemoControls role={role} setRole={setRole} />
      <SupportChat />

      <footer className="py-12 px-8 border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-bold text-secondary uppercase tracking-widest">&copy; {new Date().getFullYear()} SwiftOS Enterprise. All Rights Reserved.</p>
          <div className="flex gap-8 text-[10px] font-black uppercase text-secondary tracking-tighter">
            <a href="#privacy" className="hover:text-primary">Privacy Policy</a>
            <a href="#terms" className="hover:text-primary">Terms of Service</a>
            <a href="#gdpr" className="hover:text-primary">GDPR Compliance</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
