"use client";

import { Bell, Search } from "lucide-react";

interface TopNavProps {
  title: string;
  subtitle?: string;
}

export function TopNav({ title, subtitle }: TopNavProps) {
  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-background/60 backdrop-blur-sm shrink-0">
      <div>
        <h1 className="text-sm font-semibold text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-xs text-text-secondary">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg text-text-secondary hover:bg-panel hover:text-foreground transition-all"
          aria-label="Search"
        >
          <Search size={15} />
        </button>

        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg text-text-secondary hover:bg-panel hover:text-foreground transition-all relative"
          aria-label="Notifications"
        >
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent" />
        </button>

        <div className="w-7 h-7 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-xs font-bold text-accent">
          V
        </div>
      </div>
    </header>
  );
}
