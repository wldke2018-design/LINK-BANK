"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Zap,
  Shield,
  Globe,
  Send,
  Copy,
  Check,
  Sparkles,
  Banknote,
  Smartphone,
  Globe as GlobeIcon,
} from "lucide-react";

const CORRIDORS = [
  { from: "New York", to: "London", fx: "USD \u2192 GBP", speed: "Instant" },
  { from: "London", to: "Nairobi", fx: "GBP \u2192 KES", speed: "12 secs" },
  { from: "Nairobi", to: "S\u00e3o Paulo", fx: "KES \u2192 BRL", speed: "Same-day" },
  { from: "S\u00e3o Paulo", to: "Singapore", fx: "BRL \u2192 SGD", speed: "Instant" },
  { from: "Singapore", to: "Tokyo", fx: "SGD \u2192 JPY", speed: "Instant" },
  { from: "Tokyo", to: "New York", fx: "JPY \u2192 USD", speed: "Instant" },
];

// Approximate lon/lat projected to a flat map (x, y in %)
const CITIES: Record<string, [number, number]> = {
  "New York": [13, 40],
  London: [42, 38],
  Nairobi: [58, 62],
  "S\u00e3o Paulo": [30, 72],
  Singapore: [78, 60],
  Tokyo: [85, 42],
};

export default function LandingPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied("address");
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="flex flex-col min-h-s bg-alabaster">
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-obsidian/80 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald flex items-center justify-center shadow-lg shadow-emerald/40">
              <span className="text-white font-bold text-xs">L</span>
            </div>
            <span className="font-display font-bold text-white tracking-tight">LinkBank</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login"><Button variant="ghost" size="sm" className="text-white hover:bg-white/10 border border-white/20">Sign in</Button></Link>
            <Button size="sm">Create account</Button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative bg-obsidian min-h-[70vh] flex flex-col">
        {/* Animated corridor map (top half of hero) */}
        <div className="relative h-[55vh] w-full overflow-hidden bg-[\#080B12]">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00D084" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#E5B869" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#00D084" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <g className="stroke-[1.5] fill-none opacity-40">
              {/* cities as dots */}
              {Object.entries(CITIES).map(([name, [x, y]]) => (
                <circle key={name} cx={x} cy={y} r="0.5" fill="#00D084" className="filter drop-shadow-[0_0_6px_rgba(0,208,132,0.8)]">
                  <animate attributeName="r" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite" />
                </circle>
              ))}
            </g>
            <g>
              {CORRIDORS.map((c, i) => {
                const [x1, y1] = CITIES[c.from];
                const [x2, y2] = CITIES[c.to];
                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2 - 18;
                return (
                  <path
                    key={i}
                    d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                    stroke="url(#arcGrad)"
                    strokeDasharray="2 2"
                    vectorEffect="non-scaling-stroke"
                    className="opacity-60"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="0"
                      to="-1000"
                      dur={`${4 + i * 0.7}s`}
                      repeatCount="indefinite"
                    />
                  </path>
                );
              })}
            </g>
          </svg>
          <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-obsidian to-transparent" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="px-2 py-0.5 rounded bg-emerald/10 text-emerald text-xs font-semibold border border-emerald/20">Borderless</span>
            <span className="text-xs text-steel/70 uppercase tracking-widest">\u2022 Global Payment Gateway</span>
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-bold text-white tracking-tight mb-6 leading-[1.1]">
            Work Anywhere.<br />
            <span className="text-emerald">Get Paid Everywhere.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            One global address for every platform you work on. Receive earnings from any website via your
            LinkBank Email or your unique <span className="text-mono text-emerald font-medium">lb_</span> Vault Address \u2014
            then cash out in 190+ countries.
          </p>

          {/* Try receiving widget */}
          <Card className="p-0 md:p-8 shadow-vault border border-white/10 max-w-xl mx-auto overflow-hidden">
            <div className="bg-white/5 rounded-2xl p-6 md:p-8 border border-white/10">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald/10 flex items-center justify-center text-emerald font-bold text-lg">
                    <GlobeIcon size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] text-steel uppercase tracking-wider font-semibold">Try receiving a payout</div>
                    <div className="text-ink font-display font-bold text-lg">RemoteWork Global \u2192 You</div>
                  </div>
                </div>
                <div className="w-full md:w-auto flex justify-end">
                  <span className="text-mono text-emerald font-bold text-lg">+$1,250.00 USD</span>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2 items-center">
                <div>
                  <div className="text-[11px] text-steel uppercase tracking-wider mb-2">Send to your LinkBank</div>
                  <InputValue value="worker@linkbank.io" readonly label="Email" />
                </div>
                <div className="flex flex-col gap-2">
                  <InputValue value="lb_7f9a2c4e8b1d093a" readonly label="Vault Address" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleCopy("lb_7f9a2c4e8b1d093a")}>
                      {copied === "address" ? <Check size={16} /> : <Copy size={16} />} Copy
                    </Button>
                    <Button size="sm" variant="outline">Simulate Payout</Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Live ticker */}
          <div className="mt-12 overflow-hidden border-t border-white/10 pt-8">
            <div className="flex items-center gap-4 text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2">
              <span className="w-1 h-1 rounded-full bg-emerald animate-pulse" /> Live corridor speeds
            </div>
            <div className="marquee">
              <div className="marquee-inner">
                {CORRIDORS.map((c) => (
                  <span key={c.from} className="mx-4 flex items-center gap-1 text-emerald/90 font-mono text-sm">
                    {c.from} \u2192 {c.to} \u2022 {c.fx} \u2022 <span className="text-white">{c.speed}</span>
                  </span>
                ))}
                {CORRIDORS.map((c) => (
                  <span key={"b-" + c.from} className="mx-4 flex items-center gap-1 text-emerald/90 font-mono text-sm">
                    {c.from} \u2192 {c.to} \u2022 {c.fx} \u2022 <span className="text-white">{c.speed}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO FEATURES */}
      <section className="py-20 bg-white border-y border-border">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-bold text-ink mb-4">Built for borderless work</h2>
            <p className="text-steel max-w-2xl mx-auto">Everything you need to collect, convert, and cash out earnings worldwide.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            <FeatureCard
              icon={<Zap size={24} className="text-emerald" />}
              title="Email or lb_ Address"
              desc="Get paid by any platform using your LinkBank Email or unique Vault Address. One identifier, global reach."
            />
            <FeatureCard
              icon={<Banknote size={24} className="text-gold" />}
              title="190+ Countries"
              desc="Deposit and withdraw via local rails \u2014 ACH, SEPA, UPI, PIX, Mobile Money, SWIFT, and stablecoins."
            />
            <FeatureCard
              icon={<Shield size={24} className="text-ink" />}
              title="Double-Entry Ledger"
              desc="Every movement is recorded in a true financial ledger. Debits always equal credits. No floating-point balances."
            />
            <FeatureCard
              icon={<Smartphone size={24} className="text-steel" />}
              title="5-Minute API"
              desc="REST payouts, hosted checkout, API keys, and HMAC-signed webhooks for any external website."
            />
          </div>
        </div>
      </section>

      <footer className="bg-obsidian border-t border-white/10 py-12">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-slate-400 text-sm">LinkBank \u2014 The Borderless Financial Passport. Sandbox mode by default.</p>
        </div>
      </footer>
    </div>
  );
}

function InputValue({ value, readonly, label }: { value: string; readonly?: boolean; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] text-steel uppercase tracking-wider">{label}</span>
      <div className="flex items-center gap-2">
        <span className="flex-1 bg-obsidian/5 rounded-lg border border-border px-3 py-2 text-sm font-mono text-ink truncate">
          {value}
        </span>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Card className="p-6 hover:shadow-xl transition-shadow group">
      <div className="w-10 h-10 rounded-xl bg-obsidian/5 flex items-center justify-center mb-4 group-hover:bg-emerald group-hover:text-emerald transition-colors border border-border">
        {icon}
      </div>
      <h3 className="font-display font-bold text-ink mb-2">{title}</h3>
      <p className="text-steel text-sm leading-relaxed">{desc}</p>
    </Card>
  );
}
