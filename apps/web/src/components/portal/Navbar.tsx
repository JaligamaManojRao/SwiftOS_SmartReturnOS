import { User, LogOut } from "lucide-react";
import type { SessionUser } from "@/services/api";
import { useBrand } from "@/components/BrandProvider";

export type AppView = "customer" | "ops" | "admin";

interface NavbarProps {
    user: SessionUser | null;
    view: AppView;
    onViewChange: (view: AppView) => void;
    onSignOut: () => void;
}

export function Navbar({ user, view, onViewChange, onSignOut }: NavbarProps) {
    const { config } = useBrand();
    const isStaff = user?.role === "staff" || user?.role === "admin";

    const views: { id: AppView; label: string; show: boolean }[] = [
        { id: "ops", label: "Requests", show: isStaff },
        { id: "admin", label: "Dashboard", show: user?.role === "admin" },
    ];

    return (
        <nav className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-xl md:h-20 md:px-12">
            <div className="flex items-center gap-8">
                <span className="font-display text-2xl font-medium tracking-tight text-primary">
                    {config.name.split(' ')[0]}<span className="text-accent">OS</span>
                </span>

                {isStaff && (
                    <div className="flex items-center gap-1 text-sm font-medium">
                        {views.filter((v) => v.show).map((v) => (
                            <button
                                key={v.id}
                                onClick={() => onViewChange(v.id)}
                                aria-current={view === v.id ? "page" : undefined}
                                className={`rounded-lg px-3 py-1.5 transition ${view === v.id ? "bg-primary text-white" : "text-secondary hover:text-primary"}`}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {user && (
                <div className="flex items-center gap-3">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-medium leading-tight">{user.name}</p>
                        <p className="text-xs capitalize text-secondary">{user.role}</p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-secondary" aria-hidden>
                        <User className="h-5 w-5" />
                    </span>
                    <button
                        onClick={onSignOut}
                        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition hover:border-accent hover:text-accent"
                    >
                        <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
                    </button>
                </div>
            )}
        </nav>
    );
}
