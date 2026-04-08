"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield,
  ArrowRight,
  Mail,
  Lock,
  Loader2
} from "lucide-react";

export default function ComplianceLogin() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate authentication
    setTimeout(() => {
      router.push("/dashboard/decisions");
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#0B0F17]"
    >
      <div className="w-full max-w-md">
        {/* Logo and Greeting */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-[#1F3A5F]/20 rounded-2xl mb-4 border border-[#1F3A5F]/30 backdrop-blur-xl">
            <Shield className="text-[#4FD1C5]" size={36} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2 underline bg-[#1F3A5F]/10 decoration-[#4FD1C5]/30">Verum Compliance</h2>
          <p className="text-[#A1A7B3] text-sm">Access the Decision Governance Console</p>
        </div>

        {/* Glassmorphism Card */}
        <div className="bg-[#111318]/40 border border-[#1F3A5F]/20 backdrop-blur-2xl rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#A1A7B3] uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={18} className="text-[#1F3A5F] group-focus-within:text-[#4FD1C5] transition-colors" />
                </div>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0B0F17]/50 border border-[#1F3A5F]/30 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#4FD1C5] focus:ring-1 focus:ring-[#4FD1C5]/50 transition-all placeholder:text-[#1F3A5F]/50"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-xs font-semibold text-[#A1A7B3] uppercase tracking-widest">Password</label>
                <button type="button" className="text-[10px] uppercase tracking-widest text-[#4FD1C5] hover:opacity-80 transition-opacity">Forgot?</button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={18} className="text-[#1F3A5F] group-focus-within:text-[#4FD1C5] transition-colors" />
                </div>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0B0F17]/50 border border-[#1F3A5F]/30 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#4FD1C5] focus:ring-1 focus:ring-[#4FD1C5]/50 transition-all placeholder:text-[#1F3A5F]/50"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#1F3A5F] to-[#2F6BFF] text-white py-4 rounded-xl font-bold text-sm tracking-widest hover:shadow-[0_0_20px_rgba(47,107,255,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed group uppercase"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </motion.button>
          </form>

          {/* Create Account Link */}
          <div className="mt-8 pt-6 border-t border-[#1F3A5F]/20 text-center">
            <p className="text-[#A1A7B3] text-xs">
              New to Verum?{" "}
              <Link href="/signup" className="text-[#4FD1C5] font-bold hover:underline underline-offset-4">Create account</Link>
            </p>
          </div>
        </div>

        {/* Support Section */}
        <p className="mt-8 text-center text-[10px] text-[#A1A7B3]/40 uppercase tracking-[0.2em]">
          Secure Infrastructure &copy; 2026 Verum AI
        </p>
      </div>
    </motion.div>
  );
}
