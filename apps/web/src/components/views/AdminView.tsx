"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import AdminDashboard from "./AdminDashboard";
import { api, type AdminStats } from "@/services/api";

export function AdminView() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        api.getStats()
            .then((data) => { if (active) setStats(data); })
            .catch((e: Error) => { if (active) setError(e.message); });
        return () => { active = false; };
    }, []);

    if (error) return <main className="flex-1 p-8"><p role="alert" className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-[#8e2c2c]">{error}</p></main>;
    if (!stats) return <main className="flex flex-1 items-center justify-center" role="status" aria-label="Loading"><Loader2 className="h-6 w-6 animate-spin text-secondary" /></main>;
    return <AdminDashboard data={stats} />;
}
