"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Hexagon,
  LayoutList,
  ShieldAlert,
  Bot,
  Plug,
  BookLock,
  ClipboardList,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Decisions",   href: "/dashboard/decisions",  icon: <LayoutList size={16} /> },
  { label: "Agents",      href: "/dashboard/agents",     icon: <Bot        size={16} /> },
  { label: "Connectors",  href: "/dashboard/connectors", icon: <Plug       size={16} /> },
  { label: "Risk Flags",  href: "/dashboard/risk-flags", icon: <ShieldAlert size={16} /> },
];

const DISABLED_ITEMS: NavItem[] = [
  { label: "Policies", href: "#", icon: <BookLock size={16} />, disabled: true },
  { label: "Audit Trail", href: "#", icon: <ClipboardList size={16} />, disabled: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
  }

  return (
    <aside className="w-60 shrink-0 h-screen flex flex-col bg-card/60 backdrop-blur-md border-r border-border overflow-hidden">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border">
        <Link href="/" className="flex items-center gap-2 group">
          <Hexagon
            size={20}
            className="text-accent stroke-[2] transition-transform group-hover:rotate-12"
          />
          <span className="font-bold text-base text-foreground tracking-tight">Verum</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-widest text-text-secondary/60">
          Overview
        </p>

        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-accent/10 text-accent"
                  : "text-text-secondary hover:bg-panel hover:text-foreground"
              )}
            >
              <span className={active ? "text-accent" : "text-text-secondary"}>
                {item.icon}
              </span>
              {item.label}
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-widest text-text-secondary/60">
            Governance
          </p>
          {DISABLED_ITEMS.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-text-secondary/40 cursor-not-allowed select-none"
            >
              <span>{item.icon}</span>
              {item.label}
              <span className="ml-auto text-[9px] bg-border text-text-secondary/50 px-1.5 py-0.5 rounded font-mono uppercase tracking-wide">
                soon
              </span>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom */}
      <div className="border-t border-border px-3 py-3 space-y-0.5">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-text-secondary hover:bg-panel hover:text-foreground transition-all"
        >
          <Settings size={16} />
          Settings
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-text-secondary hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
