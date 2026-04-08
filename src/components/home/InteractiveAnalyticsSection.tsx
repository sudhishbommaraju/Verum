"use client";

import { SectionReveal } from "@/components/SectionReveal";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from "recharts";

const VOLUME_DATA = [
  { time: "00:00", volume: 1200 },
  { time: "04:00", volume: 3000 },
  { time: "08:00", volume: 15000 },
  { time: "12:00", volume: 22000 },
  { time: "16:00", volume: 18000 },
  { time: "20:00", volume: 8000 },
  { time: "23:59", volume: 2000 },
];

const VIOLATION_DATA = [
  { category: "PII Leak", count: 4 },
  { category: "Toxicity", count: 12 },
  { category: "Hallucination", count: 38 },
  { category: "Prompt Inject", count: 7 },
  { category: "Off-topic", count: 85 },
];

const CONFIDENCE_DATA = [
  { bin: "0-20%", count: 12 },
  { bin: "20-40%", count: 45 },
  { bin: "40-60%", count: 120 },
  { bin: "60-80%", count: 480 },
  { bin: "80-100%", count: 3200 },
];

export function InteractiveAnalyticsSection() {
  return (
    <section className="py-24 bg-background">
      <div className="max-w-[1200px] mx-auto px-6">
        <SectionReveal className="mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">Real-time Observability</h2>
          <p className="text-text-secondary max-w-2xl text-lg">
            Monitor policy violations, decision confidence, and performance drift across your entire fleet of agents from a single pane of glass.
          </p>
        </SectionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: Volume */}
          <SectionReveal delay={0.1} className="bg-card border border-border p-6 rounded-xl flex flex-col">
            <h3 className="text-foreground font-semibold mb-1">Decision Volume</h3>
            <p className="text-text-secondary text-xs mb-6">Agent invocations over last 24h</p>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={VOLUME_DATA}>
                  <defs>
                    <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2F6BFF" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2F6BFF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#4a5568" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4a5568" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161A20', border: '1px solid #1F232B', borderRadius: '8px' }}
                    itemStyle={{ color: '#E6E8EB' }}
                  />
                  <Area type="monotone" dataKey="volume" stroke="#2F6BFF" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SectionReveal>

          {/* Chart 2: Violations */}
          <SectionReveal delay={0.2} className="bg-card border border-border p-6 rounded-xl flex flex-col">
            <h3 className="text-foreground font-semibold mb-1">Policy Violations</h3>
            <p className="text-text-secondary text-xs mb-6">Intercepted actions by category</p>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={VIOLATION_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F232B" vertical={false} />
                  <XAxis dataKey="category" stroke="#4a5568" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4a5568" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161A20', border: '1px solid #1F232B', borderRadius: '8px' }}
                    itemStyle={{ color: '#E6E8EB' }}
                    cursor={{ fill: '#1F232B' }}
                  />
                  <Bar dataKey="count" fill="#E53E3E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionReveal>

          {/* Chart 3: Confidence */}
          <SectionReveal delay={0.3} className="bg-card border border-border p-6 rounded-xl flex flex-col">
            <h3 className="text-foreground font-semibold mb-1">Confidence Distribution</h3>
            <p className="text-text-secondary text-xs mb-6">Model certainty score spread</p>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CONFIDENCE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F232B" vertical={false} />
                  <XAxis dataKey="bin" stroke="#4a5568" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4a5568" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161A20', border: '1px solid #1F232B', borderRadius: '8px' }}
                    itemStyle={{ color: '#E6E8EB' }}
                    cursor={{ fill: '#1F232B' }}
                  />
                  <Bar dataKey="count" fill="#48BB78" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionReveal>

          {/* Custom Visualization: Timeline Models */}
          <SectionReveal delay={0.4} className="bg-card border border-border p-6 rounded-xl flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-foreground font-semibold mb-1">Active Model Versions</h3>
                <p className="text-text-secondary text-xs">Deployment timelines</p>
              </div>
              <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded font-medium">Auto-Discovered</span>
            </div>
            
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="relative">
                <div className="flex justify-between text-xs text-text-secondary mb-1">
                  <span>GPT-4-Turbo (v1.2)</span>
                  <span className="text-accent">Active</span>
                </div>
                <div className="h-2 w-full bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-accent w-[85%] rounded-full opacity-100" />
                </div>
              </div>
              <div className="relative">
                <div className="flex justify-between text-xs text-text-secondary mb-1">
                  <span>Claude 3 Sonnet</span>
                  <span className="text-text-secondary">Deprecating</span>
                </div>
                <div className="h-2 w-full bg-border rounded-full overflow-hidden flex">
                  <div className="h-full bg-border w-[20%]" />
                  <div className="h-full bg-yellow-500/50 w-[70%] rounded-full" />
                </div>
              </div>
              <div className="relative">
                <div className="flex justify-between text-xs text-text-secondary mb-1">
                  <span>Custom LLaMA-3 (FinTuned)</span>
                  <span className="text-text-secondary">Testing</span>
                </div>
                <div className="h-2 w-full bg-border rounded-full overflow-hidden flex">
                  <div className="h-full bg-border w-[60%]" />
                  <div className="h-full bg-purple-500/50 w-[15%] rounded-full" />
                </div>
              </div>
            </div>
          </SectionReveal>

        </div>
      </div>
    </section>
  );
}
