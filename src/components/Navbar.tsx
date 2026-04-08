"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Hexagon } from "lucide-react";

const NAV_LINKS = [
  { name: "Product", href: "/product" },
  { name: "How It Works", href: "/how" },
  { name: "Security", href: "/security" },
  { name: "Compliance", href: "/compliance" },
  { name: "Pricing", href: "/pricing" },
  { name: "Docs", href: "/docs" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-6 px-4 pointer-events-none">
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`
          pointer-events-auto flex items-center justify-between
          px-6 py-3 rounded-full
          border transition-all duration-300 w-full max-w-[1200px]
          ${
            scrolled
              ? "bg-panel/70 backdrop-blur-md border-border/50 shadow-lg shadow-black/20"
              : "bg-transparent border-transparent"
          }
        `}
      >
        <Link href="/" className="flex items-center gap-2 group">
          <div className="text-accent flex-center">
            <Hexagon size={24} className="stroke-[2] transition-transform group-hover:rotate-12" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground">
            Verum
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm text-text-secondary hover:text-foreground transition-colors font-medium"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="hidden sm:block text-sm font-medium text-text-secondary hover:text-foreground transition-colors"
          >
            Login
          </Link>
          <Link
            href="/demo"
            className="px-5 py-2 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors shadow-[0_0_15px_rgba(47,107,255,0.4)] hover:shadow-[0_0_25px_rgba(76,130,255,0.6)]"
          >
            Request Demo
          </Link>
        </div>
      </motion.nav>
    </div>
  );
}
