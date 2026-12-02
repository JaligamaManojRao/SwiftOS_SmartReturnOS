import { Package, Bell, User, Globe } from "lucide-react";
import { useBrand } from "@/components/BrandProvider";

export function Navbar({ role, userName }: { role: string; userName?: string }) {
    const { config } = useBrand();

    return (
        <nav className="w-full h-20 px-4 md:px-12 flex items-center justify-between border-b border-border bg-white/70 backdrop-blur-xl sticky top-0 z-50">
            <div className="flex items-center gap-8">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-xl bg-primary">
                        <Package className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-black tracking-tighter uppercase">{config.name.split(' ')[0]}<span className="text-neutral-400 font-bold">OS</span></span>
                </div>

                {role === 'customer' && (
                    <div className="hidden md:flex items-center gap-6 text-xs font-black uppercase tracking-widest text-secondary">
                        <button className="hover:text-primary transition-colors">Track Order</button>
                        <button className="hover:text-primary transition-colors">Exchanges</button>
                        <button className="hover:text-primary transition-colors">Support</button>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-neutral-100 rounded-full text-[10px] font-black uppercase text-secondary border border-transparent hover:border-border transition-all cursor-pointer">
                    <Globe className="w-3 h-3" />
                    <span>EN / USD</span>
                </div>

                <div className="h-8 w-[1px] bg-border mx-2" />

                <div className="flex items-center gap-3">
                    <button aria-label="Notifications" className="p-2 hover:bg-neutral-100 rounded-full transition-colors relative">
                        <Bell className="w-5 h-5 text-secondary" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-white" />
                    </button>

                    <div className="flex items-center gap-2 pl-2 border-l border-border ml-2 group cursor-pointer">
                        <div className="h-9 w-9 bg-neutral-100 rounded-full flex items-center justify-center text-secondary group-hover:bg-primary group-hover:text-white transition-all">
                            <User className="w-5 h-5" />
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-[10px] font-black uppercase text-secondary leading-none">Account</p>
                            <p className="text-sm font-bold leading-tight">{userName ?? "Guest"}</p>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
