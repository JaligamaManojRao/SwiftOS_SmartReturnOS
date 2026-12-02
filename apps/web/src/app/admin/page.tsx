"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Navbar } from "@/components/portal/Navbar";
import { AdminView } from "@/components/views/AdminView";
import { api, type SessionUser } from "@/services/api";

export default function AdminPage() {
    const [user, setUser] = useState<SessionUser | null>(null);
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        let active = true;
        api.me()
            .then(({ user: u }) => { if (active) setUser(u); })
            .catch(() => { })
            .finally(() => { if (active) setChecked(true); });
        return () => { active = false; };
    }, []);

    const signOut = async () => {
        await api.logout().catch(() => { });
        setUser(null);
    };

    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Navbar user={user} view="admin" onViewChange={() => { }} onSignOut={signOut} />
            {!checked ? (
                <main className="flex flex-1 items-center justify-center" role="status" aria-label="Loading"><Loader2 className="h-6 w-6 animate-spin text-secondary" /></main>
            ) : user?.role === "admin" ? (
                <AdminView />
            ) : (
                <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                    <h1 className="text-3xl">Admin sign-in required</h1>
                    <p className="max-w-sm text-secondary">The dashboard is only available to admin accounts.</p>
                    <Link href="/" className="rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800">Go to sign in</Link>
                </main>
            )}
        </div>
    );
}
