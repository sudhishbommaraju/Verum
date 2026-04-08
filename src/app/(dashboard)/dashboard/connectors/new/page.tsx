"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Database, Map } from "lucide-react";
import { ConnectionForm } from "@/components/connectors/ConnectionForm";
import { FieldMappingForm } from "@/components/connectors/FieldMappingForm";
import { cn } from "@/lib/utils";

type Step = 1 | 2;

const STEPS = [
  { num: 1 as Step, icon: Database, label: "Connection" },
  { num: 2 as Step, icon: Map,      label: "Field Mapping" },
];

export default function NewConnectorPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [connectionId, setConnectionId] = useState<string | null>(null);

  function handleConnectionSuccess(id: string) {
    setConnectionId(id);
    setStep(2);
  }

  function handleMappingSuccess() {
    router.push(`/dashboard/connectors/${connectionId}`);
  }

  return (
    <>
      {/* Header */}
      <header className="h-14 border-b border-border flex items-center gap-3 px-6 bg-background/60 backdrop-blur-sm shrink-0">
        <Link
          href="/dashboard/connectors"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-text-secondary hover:bg-panel hover:text-foreground transition-all"
        >
          <ChevronLeft size={15} />
        </Link>
        <div>
          <h1 className="text-sm font-semibold text-foreground">Add Connection</h1>
          <p className="text-xs text-text-secondary">
            Step {step} of {STEPS.length}
          </p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-xl mx-auto">
          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-8">
            {STEPS.map((s, i) => {
              const done = step > s.num;
              const active = step === s.num;
              const Icon = s.icon;
              return (
                <div key={s.num} className="flex items-center gap-2 flex-1">
                  <div
                    className={cn(
                      "flex items-center gap-2 flex-1 py-2.5 px-3 rounded-lg border text-sm font-medium transition-all",
                      active
                        ? "bg-accent/10 border-accent/40 text-accent"
                        : done
                        ? "bg-green-500/10 border-green-500/20 text-green-400"
                        : "border-border text-text-secondary/50"
                    )}
                  >
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                        active
                          ? "bg-accent text-white"
                          : done
                          ? "bg-green-500 text-white"
                          : "bg-border text-text-secondary/50"
                      )}
                    >
                      {done ? "✓" : s.num}
                    </div>
                    <Icon size={13} />
                    {s.label}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="w-6 h-px bg-border shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step 1 — Connection credentials */}
          {step === 1 && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-sm font-bold text-foreground mb-1">
                Database Connection
              </h2>
              <p className="text-xs text-text-secondary mb-5">
                Enter your read-only database credentials. Verum never writes to your database.
              </p>
              <ConnectionForm onSuccess={handleConnectionSuccess} />
            </div>
          )}

          {/* Step 2 — Field mapping */}
          {step === 2 && connectionId && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-sm font-bold text-foreground mb-1">
                Field Mapping
              </h2>
              <p className="text-xs text-text-secondary mb-5">
                Select which columns map to Verum's audit fields. Only{" "}
                <strong>Timestamp</strong> is required.
              </p>
              <FieldMappingForm
                connectionId={connectionId}
                onSaved={handleMappingSuccess}
                onBack={() => setStep(1)}
              />
            </div>
          )}
        </div>
      </main>
    </>
  );
}
