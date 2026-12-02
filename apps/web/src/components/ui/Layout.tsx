import * as React from "react"
import { cn } from "@/lib/utils"

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("rounded-2xl border border-border bg-card shadow-sm p-6", className)}
            {...props}
        >
            {children}
        </div>
    )
}

export function Badge({ className, variant = 'default', children, ...props }: React.HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'success' | 'warning' | 'error' | 'outline' }) {
    const variants = {
        default: 'bg-neutral-100 text-neutral-800 border-transparent',
        success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        warning: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        error: 'bg-red-50 text-[#8e2c2c] border-red-200',
        outline: 'border border-border text-neutral-600',
    }

    return (
        <div
            className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors", variants[variant], className)}
            {...props}
        >
            {children}
        </div>
    )
}
export function Progress({ value = 0, className }: { value: number, className?: string }) {
    return (
        <div className={cn("h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800", className)}>
            <div
                className="h-full bg-primary transition-all duration-500 ease-in-out"
                style={{ width: `${value}%` }}
            />
        </div>
    )
}

export function Tabs({ tabs, activeTab, onChange, className }: { tabs: { id: string, label: string, icon?: React.ReactNode }[], activeTab: string, onChange: (id: string) => void, className?: string }) {
    return (
        <div className={cn("flex border-b border-border overflow-x-auto no-scrollbar", className)}>
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onChange(tab.id)}
                    className={cn(
                        "flex-1 justify-center px-3 py-3 text-sm font-medium transition-all relative whitespace-nowrap flex items-center gap-2 tracking-wide sm:flex-none sm:px-6",
                        activeTab === tab.id ? "text-primary" : "text-secondary hover:text-foreground"
                    )}
                >
                    {tab.icon}
                    {tab.label}
                    {activeTab === tab.id && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent animate-in fade-in slide-in-from-left-2" />
                    )}
                </button>
            ))}
        </div>
    )
}
