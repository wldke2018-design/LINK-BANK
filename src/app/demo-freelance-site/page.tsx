"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Banknote, CheckCircle, Clock, Send, Shield, LogOut } from "lucide-react";

const DEMO_TEST_KEY = "lb_test_remotework_demo_key_000000000000000000000000";

export default function DemoFreelanceSite() {
  const [mode, setMode] = useState<"email" | "address">("email");
  const [recipient, setRecipient] = useState("worker@linkbank.io");
  const [cashingOut, setCashingOut] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; tx?: any; error?: string; recipient?: any } | null>(null);
  const [logs, setLogs] = useState<{ t: string; msg: string; type: "info" | "success" | "alert" }[]>([
    { t: "00:00:00", msg: "RemoteWork Global session initialized", type: "info" },
  ]);

  const addLog = (msg: string, type: "info" | "success" | "alert" = "info") => {
    const t = new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setLogs((prev) => [...prev.slice(-6), { t, msg, type }]);
  };

  const logColor = (type: string) => {
    if (type === "success") return "text-emerald-400";
    if (type === "alert") return "text-alert-400";
    return "text-[#94a3b8]";
  };

  const handleCashOut = async (e: React.FormEvent) => {
    e.preventDefault();
    setCashingOut(true);
    addLog("Initiating LinkBank payout via merchant API\u2026", "info");
    try {
      const res = await fetch("http://localhost:3000/api/v1/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": DEMO_TEST_KEY },
        body: JSON.stringify({
          recipient, amount: 1250, currency: "USD", source: "RemoteWork Global",
          idempotency_key: "rw_" + Date.now(),
          metadata: { platform: "RemoteWork Global", task: "Freelance earnings withdrawal" },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payout rejected");
      setResult({ ok: true, tx: data.transaction, recipient: data.recipient });
      addLog("LinkBank webhook: payment.received \u2192 " + (data.recipient?.email || data.recipient?.address), "success");
      addLog("Transaction " + data.transaction?.reference_code + " settled (debit=credit verified)", "success");
      addLog("Funds cleared in worker\u2019s LinkBank wallet", "success");
    } catch (err: any) {
      setResult({ ok: false, error: err.message });
      addLog("Payout failed: " + err.message, "alert");
    } finally {
      setCashingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-[#111827]">
      <header className="border-b border-[#e5e7eb] bg-white sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-indigo-500/30">R</div>
              <div className="font-display font-bold text-indigo-900 text-lg tracking-tight">RemoteWork<span className="text-indigo-600">Global</span></div>
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className="text-sm text-indigo-600 hover:underline">Help</a>
              <Button variant="outline" size="sm" className="text-indigo-900 border-indigo-900 hover:bg-indigo-900 hover:text-white">
                <LogOut size={16} className="mr-1.5" /> Sign out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <Card className="p-6 bg-indigo-900 text-white shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-indigo-300 text-[10px] uppercase tracking-wider font-semibold">Available earnings</span>
                <Badge variant="gold" className="text-obsidian">Pending payout</Badge>
              </div>
              <div className="text-4xl font-display font-bold mb-2">$1,250.00</div>
              <p className="text-indigo-200 text-xs">USD \u2022 Ready to withdraw</p>
              <div className="mt-4 flex items-center gap-2 text-xs text-indigo-200">
                <Banknote size={14} />
                <span>Cleared & available for cashout</span>
              </div>
            </Card>
            <div className="mt-6 space-y-3">
              <div className="p-3 rounded-xl border border-indigo-100 bg-indigo-50 text-xs text-indigo-800">
                <p className="font-semibold mb-1">Why LinkBank?</p>
                <p className="text-indigo-700">Receive payouts directly to your LinkBank Email or lb_ Vault Address \u2014 no bank account required on our side.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <Card className="p-0 shadow-lg overflow-hidden">
              <div className="p-6 border-b border-[#e5e7eb]">
                <h2 className="font-display text-xl font-bold text-[#111827]">Withdraw Earnings via LinkBank</h2>
                <p className="text-sm text-[#6b7280] mt-1">Select LinkBank as your payout method and enter your receiving details.</p>
              </div>
              <div className="p-6">
                <form onSubmit={handleCashOut} className="space-y-5">
                  <div>
                    <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider mb-2 block">Payout method</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setMode("email")}
                        className={mode === "email" ? "flex-1 rounded-xl border border-indigo-600 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-900 transition-all flex items-center gap-2" : "flex-1 rounded-xl border border-[#d1d5db] px-4 py-3 text-sm font-semibold text-[#6b7280] hover:border-indigo-600 transition-all flex items-center gap-2"}
                      >
                        <span className="mr-2">&#9993;</span> Email
                      </button>
                      <button
                        onClick={() => setMode("address")}
                        className={mode === "address" ? "flex-1 rounded-xl border border-indigo-600 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-900 transition-all flex items-center gap-2" : "flex-1 rounded-xl border border-[#d1d5db] px-4 py-3 text-sm font-semibold text-[#6b7280] hover:border-indigo-600 transition-all flex items-center gap-2"}
                      >
                        <span className="mr-2">&#128279;</span> lb_ Address
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider mb-2 block">Recipient {mode === "email" ? "LinkBank Email" : "Vault Address (lb_...)"}</label>
                    <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder={mode === "email" ? "worker@linkbank.io" : "lb_7f9a2c4e8b1d093a"} />
                    <p className="text-[10px] text-[#9ca3af] mt-1">Amount: $USD 1,250.00 \u2022 Instant rail</p>
                  </div>

                  <div className="pt-4 border-t border-[#e5e7eb]">
                    <Button type="submit" className="w-full bg-indigo-900 text-white py-3.5 rounded-xl font-display font-semibold hover:bg-indigo-800 shadow-lg shadow-indigo-900/20 transition-all active:scale-[0.98]" disabled={cashingOut}>
                      {cashingOut ? (<><Clock size={18} className="animate-spin mr-2" /> Processing via LinkBank\u2026</>) : (<><Send size={18} className="mr-2" /> Cash Out Now via LinkBank</>)}
                    </Button>
                  </div>
                </form>
              </div>
            </Card>

            {result && (
              <div className="mt-6">
                <Card className={result.ok ? "p-6 bg-emerald/10 border border-emerald/20" : "p-6 bg-alert/10 border border-alert/20"}>
                  <div className="flex items-center gap-3 mb-2">
                    {result.ok ? <CheckCircle size={20} className="text-emerald" /> : <Shield size={20} className="text-alert" />}
                    <span className={result.ok ? "font-semibold text-emerald-800" : "font-semibold text-alert-800"}>{result.ok ? "Payout sent via LinkBank" : "Payout failed"}</span>
                  </div>
                  {result.tx && (
                    <div className="text-xs text-emerald-700 font-mono mb-3">{result.tx.reference_code} \u2022 $USD{(result.tx.amount / 100).toFixed(2)} \u2192 {result.recipient?.email || result.recipient?.address}</div>
                  )}
                  {result.error && <p className="text-xs text-alert-700">{result.error}</p>}
                </Card>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="p-0 overflow-hidden">
              <div className="p-4 border-b border-[#e5e7eb] bg-[#f9fafb]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider">LinkBank Webhook Log</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald/10 text-emerald font-mono">LIVE</span>
                </div>
              </div>
              <div className="p-4 bg-[#0f172a] text-[11px] font-mono overflow-y-auto h-[300px] space-y-2">
                {logs.map((l) => (
                  <div key={l.t + l.msg} className="flex gap-2">
                    <span className="text-[#475569] w-16">{l.t}</span>
                    <span className={logColor(l.type)}>{l.msg}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
