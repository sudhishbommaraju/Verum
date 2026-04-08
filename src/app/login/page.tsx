import React from "react";
import ComplianceVisual from "@/components/auth/ComplianceVisual";
import ComplianceLogin from "@/components/auth/ComplianceLogin";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | Verum AI Compliance",
  description: "Secure login for the Verum AI Decision Compliance platform.",
};

export default function LoginPage() {
  return (
    <main className="grid grid-cols-1 lg:grid-cols-2 min-h-screen bg-[#0B0F17]">
      {/* Visual Side (Hidden on Mobile) */}
      <div className="hidden lg:block relative border-r border-[#1F3A5F]/20">
        <ComplianceVisual />
      </div>

      {/* Login Form Side */}
      <div className="flex items-center justify-center">
        <ComplianceLogin />
      </div>
    </main>
  );
}
