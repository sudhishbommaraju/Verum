"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, ArrowRight, Mail, Lock, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import ComplianceVisual from "@/components/auth/ComplianceVisual";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isDemoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 1000));
        router.push("/dashboard/decisions");
        return;
      }

      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard/decisions`,
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      setSuccess("Check your email to confirm your account.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="grid grid-cols-1 lg:grid-cols-2 min-h-screen bg-[#0B0F17]">
      <div className="hidden lg:block relative border-r border-[#1F3A5F]/20">
        <ComplianceVisual />
      </div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#0B0F17]"
      >
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <div className="p-3 bg-[#1F3A5F]/20 rounded-2xl mb-4 border border-[#1F3A5F]/30 backdrop-blur-xl">
              <Shield className="text-[#4FD1C5]" size={36} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-[#A1A7B3] text-sm">Start logging AI decisions for free</p>
          </div>

          <div className="bg-[#111318]/40 border border-[#1F3A5F]/20 backdrop-blur-2xl rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {isDemoMode && (
              <div className="mb-5 flex items-start gap-2 px-3 py-2.5 bg-[#2F6BFF]/10 border border-[#2F6BFF]/20 rounded-xl text-xs text-[#4FD1C5]">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>Demo mode — enter any credentials to enter the dashboard.</span>
              </div>
            )}

            {error && (
              <div className="mb-5 flex items-start gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-5 flex items-start gap-2 px-3 py-2.5 bg-green-500/10 border border-green-500/20 rounded-xl text-xs text-green-400">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#A1A7B3] uppercase tracking-widest ml-1">
                  Work Email
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail
                      size={18}
                      className="text-[#1F3A5F] group-focus-within:text-[#4FD1C5] transition-colors"
                    />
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

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#A1A7B3] uppercase tracking-widest ml-1">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock
                      size={18}
                      className="text-[#1F3A5F] group-focus-within:text-[#4FD1C5] transition-colors"
                    />
                  </div>
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#0B0F17]/50 border border-[#1F3A5F]/30 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#4FD1C5] focus:ring-1 focus:ring-[#4FD1C5]/50 transition-all placeholder:text-[#1F3A5F]/50"
                    placeholder="Min. 8 characters"
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                disabled={isLoading || !!success}
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#1F3A5F] to-[#2F6BFF] text-white py-4 rounded-xl font-bold text-sm tracking-widest hover:shadow-[0_0_20px_rgba(47,107,255,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed group uppercase"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <>
                    <span>Create account</span>
                    <ArrowRight
                      size={18}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-8 pt-6 border-t border-[#1F3A5F]/20 text-center">
              <p className="text-[#A1A7B3] text-xs">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-[#4FD1C5] font-bold hover:underline underline-offset-4"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <p className="mt-8 text-center text-[10px] text-[#A1A7B3]/40 uppercase tracking-[0.2em]">
            Secure Infrastructure &copy; 2026 Verum AI
          </p>
        </div>
      </motion.div>
    </main>
  );
}
