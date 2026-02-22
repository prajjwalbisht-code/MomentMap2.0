"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Calendar, Package, Settings, Flame } from "lucide-react";

export function Navbar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Calendar", href: "/", icon: Calendar },
        { name: "Wardrobe", href: "/products", icon: Package },
        { name: "Admin", href: "/admin", icon: Settings },
    ];

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                    <Flame className="w-6 h-6 text-primary fill-primary" />
                    <span>MomentMap</span>
                </Link>

                <div className="flex items-center gap-1 md:gap-4 font-body">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-colors hover:bg-muted",
                                pathname === item.href ? "bg-muted text-primary" : "text-muted-foreground"
                            )}
                        >
                            <item.icon className="w-4 h-4" />
                            <span className="hidden sm:inline">{item.name}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
}
