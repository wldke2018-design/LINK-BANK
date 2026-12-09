"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Sidebar } from "@/components/nav/sidebar";
import { TopBar } from "@/components/nav/topbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getRate } from "@/lib/fx";
import { QRCodeSVG } from "qrcode.react";
import {
  Copy,
  Check,
  ArrowRight,
  Send,
  CreditCard,
  Download,
  ExternalLink,
  Phone,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "\u20AC", GBP: "\u00A3", CAD: "C$", AUD: "A$", JPY: "\u00A5",
  AED: "AED", ZAR: "ZAR", NGN: "\u20A6", KES: "KES", INR: "\u20B9", BRL: "R$",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, balances, loading, refetch } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [modal, setModal] = useState<"deposit" | "withdraw" | "convert" | "send" | "kyc" | null>(null);
  const [receipt, setReceipt] = useState<any | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [qrcode, setQrcode] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [cryptoAddresses, setCryptoAddresses] = useState<any[]>([]);

  const loadExtras = useCallback(async () => {
    try {
      const [txRes, addrRes] = await Promise.all([
        fetch("/api/v1/transactions"),
        fetch("/api/v1/admin/crypto-addresses"),
      ]);
      if (txRes.ok) {
        const txJson = await txRes.json();
        setTransactions(txJson.transactions || []);
      }
      if (addrRes.ok) {
        const addrJson = await addrRes.json();
        setCryptoAddresses(addrJson.addresses || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (user) loadExtras();
  }, [user, loadExtras]);

  const postAction = useCallback(async (path: string, body: any) => {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(data.error || "Action failed");
      return null;
    }
    return data;
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-alabaster">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-emerald border-t-transparent rounded-full animate-spin" />
          <p className="text-steel text-sm">Loading your vault\u2026</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-alabaster px-6">
        <Card>
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold text-ink mb-2">Welcome to LinkBank</h1>
            <p className="text-steel mb-6">Please sign in to access your global wallet.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => router.push("/login")}>
                Sign in
              </Button>
              <Button variant="outline" onClick={() => router.push("/register")}>
                <a href="/register">Create account</a>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const totalUsd =
    balances.reduce((acc: number, b: any) => {
      const rate = b.currency === "USD" ? 1 : getRate(b.currency, "USD");
      return acc + Number(b.balance || 0) * rate;
    }, 0) / 100;

  const handleCopy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1800);
  };

  const openReceipt = (tx: any) => setReceipt(tx);

  return (
    <div className="flex h-screen bg-alabaster">
      <TopBar onToggleSidebar={() => setCollapsed((c) => !c)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={collapsed} />
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <main className="flex-1 overflow-y-auto p-6 md:p-8 relative pt-4">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <Button size="lg" onClick={() => setModal("deposit")}>
                <CreditCard size={20} className="mr-2" /> Deposit
              </Button>
              <Button size="lg" onClick={() => setModal("withdraw")} variant="outline">
                <Send size={20} className="mr-2" /> Withdraw
              </Button>
              <Button size="lg" onClick={() => setModal("convert")} variant="outline">
                <TrendingUp size={20} className="mr-2" /> Convert FX
              </Button>
              <Button size="lg" onClick={() => setModal("send")} variant="outline">
                <Phone size={20} className="mr-2" /> Send
              </Button>
              <Button size="lg" variant="gold" onClick={() => router.push("/pay/" + user.linkbank_address)}>
                <ExternalLink size={20} className="mr-2" /> Payment Link
              </Button>
              <Button variant="ghost" size="sm" onClick={refetch}>
                <RefreshCw size={16} />
              </Button>
            </div>

            <Card padded={false} className="p-6 mb-6 shadow-vault">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] text-steel uppercase tracking-wider font-semibold">Total Portfolio Balance</div>
                  <div className="text-3xl font-display font-bold text-ink mt-1">
                    $USD{totalUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-[11px] text-emerald font-semibold mt-1">Aggregated at live mid-market rates</div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="emerald">All cleared</Badge>
                  <Badge variant={user.mode === "live" ? "emerald" : "gold"}>
                    {user.mode === "live" ? "Live mode" : "Sandbox mode"}
                  </Badge>
                </div>
              </div>
            </Card>

            <div className="grid gap-4 mb-6">
              {balances.map((b: any) => (
                <Card key={b.currency} className="p-5 group cursor-pointer border-l-4 border-transparent hover:border-emerald/50 transition-all" onClick={() => router.push("/dashboard/wallet/" + b.currency)}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-obsidian/5 flex items-center justify-center border border-border">
                        <span className="text-[10px] font-bold text-ink">{b.currency}</span>
                      </div>
                      <span className="font-display font-semibold text-ink">{b.currency}</span>
                    </div>
                    <Badge variant={Number(b.balance || 0) > 0 ? "emerald" : "steel"}>
                      {Number(b.balance || 0) > 0 ? "Active" : "Empty"}
                    </Badge>
                  </div>
                  <div className="text-balance text-2xl font-bold text-ink">
                    {CURRENCY_SYMBOLS[b.currency] || b.currency}{Number(b.balance || 0) / 100}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-steel">
                    <span>Available balance</span>
                    <div className="flex items-center gap-1">
                      <span className="text-emerald font-bold">Cleared</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="ghost" size="sm" onClick={(e: any) => { e.stopPropagation(); setModal("deposit"); }} className="flex-1">Deposit</Button>
                    <Button variant="ghost" size="sm" onClick={(e: any) => { e.stopPropagation(); setModal("withdraw"); }} className="flex-1">Withdraw</Button>
                    <Button variant="ghost" size="sm" onClick={(e: any) => { e.stopPropagation(); setModal("convert"); }} className="flex-1">Convert</Button>
                  </div>
                </Card>
              ))}
            </div>

            <section className="mb-8">
              <div className="grid gap-4 md:grid-cols-2 mb-6">
                <Card className="p-5 border-emerald/30 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-bold text-ink">Global LinkBank Visa Card</span>
                    <Badge variant={(user as any).card_status === "ACTIVE" ? "emerald" : "transit"}>
                      {(user as any).card_status === "ACTIVE"
                        ? `ACTIVE •••• ${(user as any).card_last4 || "4242"}`
                        : (user as any).card_status === "REQUESTED"
                        ? "PENDING $50 DEPOSIT"
                        : "NOT ACTIVATED"}
                    </Badge>
                  </div>
                  <p className="text-xs text-steel mb-3">
                    {(user as any).card_status === "ACTIVE"
                      ? "Your Global LinkBank Visa Card is active. Full P2P, FX, and withdrawal rails are unlocked."
                      : "Request your Global LinkBank Visa Card and deposit $50+ USD to activate global spending, P2P, and withdrawals. 100% of your $50 remains usable."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(user as any).card_status === "NONE" && (
                      <Button
                        size="sm"
                        variant="emerald"
                        onClick={async () => {
                          const res = await postAction("/api/v1/card", {});
                          if (res) {
                            refetch();
                            setModal("deposit");
                          }
                        }}
                      >
                        Request Visa Card
                      </Button>
                    )}
                    {(user as any).card_status !== "ACTIVE" && (
                      <Button size="sm" variant="outline" onClick={() => setModal("deposit")}>
                        Deposit $50+ USD
                      </Button>
                    )}
                  </div>
                </Card>

                <Card className="p-5 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-bold text-ink">Identity Verification (KYC)</span>
                    <Badge
                      variant={
                        (user as any).kyc_status === "VERIFIED"
                          ? "emerald"
                          : (user as any).kyc_status === "REJECTED"
                          ? "alert"
                          : "transit"
                      }
                    >
                      {(user as any).kyc_status || "UNVERIFIED"}
                    </Badge>
                  </div>
                  <p className="text-xs text-steel mb-3">
                    {(user as any).kyc_status === "VERIFIED"
                      ? "Your identity is verified (Tier 2). Withdrawals and higher limits are enabled."
                      : "Verify your government ID to unlock withdrawals and higher transaction limits."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {((user as any).kyc_status !== "VERIFIED" && (user as any).kyc_status !== "PENDING") && (
                      <Button size="sm" variant="emerald" onClick={() => setModal("kyc")}>
                        Verify Identity (KYC)
                      </Button>
                    )}
                    {(user as any).role === "ADMIN" && (
                      <Button size="sm" variant="outline" onClick={() => router.push("/admin")}>
                        Open Admin Console
                      </Button>
                    )}
                  </div>
                </Card>
              </div>

              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-ink">Your Receiving Credentials</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="p-5">
                  <div className="text-[11px] text-steel uppercase tracking-wider font-semibold mb-2">LinkBank Email</div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex-1 truncate bg-obsidian/5 rounded-lg border border-border px-3 py-2 text-sm font-mono text-ink">
                      {user.email}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleCopy(user.email, "email")}>
                      <Copy size={16} /> Copy
                    </Button>
                  </div>
                  <p className="text-[11px] text-steel">Share this email with any platform to receive payouts.</p>
                </Card>
                <Card className="p-5 border-gold/30 bg-gold/5 relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-gold" />
                      <span className="text-[11px] text-obsidian font-bold uppercase tracking-wider">Unique Vault Address</span>
                    </div>
                    <Badge variant="gold">lb_</Badge>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex-1 bg-white rounded-lg border border-border px-3 py-2 text-sm font-mono text-ink truncate">
                      {user.linkbank_address}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleCopy((user.linkbank_address ?? ""), "address")}>
                      {copied === "address" ? <Check size={16} className="text-emerald" /> : <Copy size={16} />} Copy
                    </Button>
                  </div>
                  <div className="mb-3">
                    <button
                      onClick={() => setQrcode((c) => !c)}
                      className="flex items-center gap-2 text-xs text-emerald font-semibold hover:text-emerald/90"
                    >
                      {qrcode ? "Hide QR" : "Show QR Code"} <ArrowRight size={14} />
                    </button>
                    {qrcode && (
                      <div className="mt-2 flex justify-center">
                        <QRCodeSVG value={(user.linkbank_address ?? "")} size={120} />
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-steel">Clients pay you directly at this address \u2014 no account needed.</p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] text-steel">Direct link:</span>
                    <div className="flex-1 truncate bg-obsidian/5 rounded-lg border border-border px-3 py-2 text-xs font-mono text-ink">
                      {(typeof window !== "undefined" ? window.location.origin : "") + "/pay/" + user.linkbank_address}
                    </div>
                  </div>
                </Card>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-ink">Transaction History</h2>
                <Button size="sm" variant="outline" onClick={() => {}}>
                  <Download size={16} className="mr-2" /> Export CSV
                </Button>
              </div>
              <div className="overflow-hidden rounded-xl border border-border bg-white">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-obsidian/3">
                      {["Reference", "Type", "Source", "Amount", "Status", "Date"].map((h: string) => (
                        <th key={h} className="text-left pb-3 pr-4 text-[10px] text-steel uppercase tracking-wider font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-xs text-steel">
                          No transactions yet.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((t: any, i: number) => {
                        const meta = typeof t.metadata === "string" ? JSON.parse(t.metadata || "{}") : t.metadata || {};
                        const tx = {
                          ref: t.reference_code,
                          type: t.type,
                          source: meta.source || meta.destination || t.type,
                          amount: `${t.type === "WITHDRAWAL" ? "-" : "+"}${(t.amount / 100).toFixed(2)}`,
                          currency: t.currency,
                          status: t.status,
                          date: new Date(t.created_at).toLocaleDateString(),
                        };
                        return (
                      <tr key={i} onClick={() => openReceipt(tx)} className="cursor-pointer hover:bg-obsidian/2 transition-colors group">
                        <td className="pb-4 pr-4 font-mono text-xs text-ink">{tx.ref}</td>
                        <td className="pb-4 pr-4"><Badge variant="emerald" className="text-[10px]">{tx.type}</Badge></td>
                        <td className="pb-4 pr-4 text-xs text-steel">{tx.source}</td>
                        <td className="pb-4 pr-4 text-balance font-semibold text-emerald">{tx.amount}</td>
                        <td className="pb-4 pr-4"><Badge variant="emerald" className="text-[10px]">{tx.status}</Badge></td>
                        <td className="pb-4 pr-4 text-xs text-steel">{tx.date}</td>
                      </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </main>

          {modal && (
            <div className="fixed inset-0 z-50 bg-obsidian/60 backdrop-blur-sm flex items-center justify-center p-4">
              <Card className="w-full max-w-md shadow-vault ring-1 ring-border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-ink">{modal === "kyc" ? "Identity Verification (KYC)" : modal === "deposit" ? "Deposit Funds" : modal === "withdraw" ? "Withdraw Funds" : modal === "convert" ? "Convert FX" : "Send Payment"}</h3>
                  <button onClick={() => setModal(null)} className="text-steel hover:text-ink">
                    <span className="sr-only">Close</span>
                    <div className="w-5 h-5 rounded-full border border-border flex items-center justify-center hover:bg-obsidian/5">
                      <span className="text-[10px]">&#215;</span>
                    </div>
                  </button>
                </div>
                <RenderModal modal={modal} user={user} cryptoAddresses={cryptoAddresses} onSuccess={() => { setModal(null); refetch(); loadExtras(); }} postAction={postAction} />
              </Card>
            </div>
          )}

          {receipt && (
            <div className="fixed inset-0 z-50 flex items-end">
              <div className="absolute inset-0 bg-obsidian/40 backdrop-blur-md" onClick={() => setReceipt(null)} />
              <div className="w-full max-w-md bg-white rounded-t-3xl shadow-xl border-t border-border p-6 animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-display font-bold text-ink">Cryptographic Receipt</h3>
                  <button onClick={() => setReceipt(null)} className="text-steel hover:text-ink">&#215;</button>
                </div>
                <div className="space-y-3 text-xs font-mono text-steel border border-border rounded-xl p-4 bg-obsidian/5">
                  <div className="flex justify-between"><span>Transaction ID</span><span className="text-ink font-bold">{receipt.ref}</span></div>
                  <div className="flex justify-between"><span>Type</span><span>{receipt.type}</span></div>
                  <div className="flex justify-between"><span>Source / Platform</span><span>{receipt.source}</span></div>
                  <div className="flex justify-between"><span>Amount</span><span className="text-emerald font-bold">{receipt.amount} {receipt.currency}</span></div>
                  <div className="flex justify-between border-t border-border pt-2"><span>Status</span><span className="text-emerald font-bold">{receipt.status}</span></div>
                  <div className="flex justify-between"><span>Date</span><span>{receipt.date}</span></div>
                </div>
                <div className="mt-4 flex items-center gap-2 text-[10px] text-steel">
                  <span className="flex items-center gap-1">&#10003;</span>
                  <span>Double-entry ledger verified \u2022 Debit = Credit</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => window.print()} variant="outline" size="sm">Print Receipt</Button>
                  <Button variant="emerald" size="sm" onClick={() => setReceipt(null)}>Done</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RenderModal({ modal, user, cryptoAddresses = [], onSuccess, postAction }: any) {
  const [form, setForm] = useState<any>({});
  const [currency, setCurrency] = useState("USD");
  const [depositMethod, setDepositMethod] = useState<"crypto" | "fiat">("crypto");
  const [selectedCrypto, setSelectedCrypto] = useState<string>("");
  const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "AED", "ZAR", "NGN", "KES", "INR", "BRL"];

  if (modal === "kyc") {
    return (
      <form
        onSubmit={async (e: any) => {
          e.preventDefault();
          const res = await postAction("/api/v1/kyc", {
            full_legal_name: form.full_legal_name || user.full_name,
            id_type: form.id_type || "NATIONAL_ID",
            id_number: form.id_number,
            country: form.country || user.country_code || "KE",
            document_url: form.document_url,
          });
          if (res) onSuccess();
        }}
        className="space-y-4"
      >
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Full Legal Name</label>
          <Input
            value={form.full_legal_name ?? user.full_name ?? ""}
            onChange={(e: any) => setForm({ ...form, full_legal_name: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">ID Type</label>
            <select
              value={form.id_type || "NATIONAL_ID"}
              onChange={(e: any) => setForm({ ...form, id_type: e.target.value })}
              className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="NATIONAL_ID">National ID</option>
              <option value="PASSPORT">Passport</option>
              <option value="DRIVERS_LICENSE">Driver&apos;s License</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">ID / Passport Number</label>
            <Input
              value={form.id_number || ""}
              onChange={(e: any) => setForm({ ...form, id_number: e.target.value })}
              placeholder="e.g. A1234567"
              required
            />
          </div>
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Country</label>
          <Input
            value={form.country ?? user.country_code ?? "KE"}
            onChange={(e: any) => setForm({ ...form, country: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Document / Selfie Link (optional)</label>
          <Input
            value={form.document_url || ""}
            onChange={(e: any) => setForm({ ...form, document_url: e.target.value })}
            placeholder="https://..."
          />
        </div>
        <Button type="submit" className="w-full">Submit KYC for Review</Button>
      </form>
    );
  }

  if (modal === "deposit") {
    const activeAddr = cryptoAddresses.find((a: any) => a.id === selectedCrypto) || cryptoAddresses[0];
    return (
      <form
        onSubmit={async (e: any) => {
          e.preventDefault();
          const payload =
            depositMethod === "crypto" && activeAddr
              ? {
                  amount: Number(form.amount),
                  currency: "USD",
                  crypto_symbol: activeAddr.symbol,
                  network: activeAddr.network,
                  tx_hash: form.tx_hash,
                  source: `Crypto (${activeAddr.symbol} ${activeAddr.network})`,
                }
              : {
                  amount: Number(form.amount),
                  currency,
                  source: form.source || "External Gateway",
                };
          const res = await postAction("/api/v1/deposits", payload);
          if (res) onSuccess();
        }}
        className="space-y-4"
      >
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={depositMethod === "crypto" ? "emerald" : "outline"} onClick={() => setDepositMethod("crypto")}>
            Crypto (USDT / WLD / BTC)
          </Button>
          <Button type="button" size="sm" variant={depositMethod === "fiat" ? "emerald" : "outline"} onClick={() => setDepositMethod("fiat")}>
            Fiat / Bank
          </Button>
        </div>

        {depositMethod === "crypto" ? (
          cryptoAddresses.length > 0 ? (
            <>
              <div>
                <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Select Coin & Network</label>
                <select
                  value={activeAddr?.id || ""}
                  onChange={(e: any) => setSelectedCrypto(e.target.value)}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink"
                >
                  {cryptoAddresses.map((a: any) => (
                    <option key={a.id} value={a.id}>
                      {a.symbol} ({a.network})
                    </option>
                  ))}
                </select>
              </div>
              {activeAddr && (
                <div className="p-3 rounded-xl bg-obsidian/5 border border-border">
                  <div className="text-[10px] text-steel uppercase mb-1">Send {activeAddr.symbol} ({activeAddr.network}) to:</div>
                  <div className="font-mono text-xs text-ink break-all">{activeAddr.address}</div>
                </div>
              )}
              <div>
                <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">USD Equivalent Amount ($50+ to activate Visa Card)</label>
                <Input value={form.amount || ""} onChange={(e: any) => setForm({ ...form, amount: e.target.value })} placeholder="50.00" required />
              </div>
              <div>
                <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Transaction Hash (TxHash)</label>
                <Input value={form.tx_hash || ""} onChange={(e: any) => setForm({ ...form, tx_hash: e.target.value })} placeholder="0x... or TRON txid" required />
              </div>
            </>
          ) : (
            <p className="text-xs text-steel">No crypto deposit addresses configured yet. Admin can add them in /admin.</p>
          )
        ) : (
          <>
            <div>
              <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Amount</label>
              <Input value={form.amount || ""} onChange={(e: any) => setForm({ ...form, amount: e.target.value })} placeholder="50.00" required />
            </div>
            <div>
              <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Currency</label>
              <select value={currency} onChange={(e: any) => setCurrency(e.target.value)} className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink">
                {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Source / Reference</label>
              <Input value={form.source || ""} onChange={(e: any) => setForm({ ...form, source: e.target.value })} placeholder="e.g. Bank transfer ref" />
            </div>
          </>
        )}
        <Button type="submit" className="w-full">Submit Deposit for Approval</Button>
      </form>
    );
  }

  if (modal === "withdraw") {
    const [country, setCountry] = useState("US");
    return (
      <form onSubmit={(e: any) => {
        e.preventDefault();
        postAction("/api/v1/withdrawals", { amount: Number(form.amount), currency, destination: { country, method: "ach" } }).then(() => onSuccess());
      }} className="space-y-4">
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Amount</label>
          <Input value={form.amount || ""} onChange={(e: any) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Currency</label>
          <select value={currency} onChange={(e: any) => setCurrency(e.target.value)} className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink">
            {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Destination Country</label>
          <select value={country} onChange={(e: any) => setCountry(e.target.value)} className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink">
            <option value="US">United States (ACH / Wire)</option>
            <option value="GB">United Kingdom (Faster Payments)</option>
            <option value="DE">Germany (SEPA)</option>
            <option value="BR">Brazil (PIX)</option>
            <option value="NG">Nigeria (NIP)</option>
            <option value="KE">Kenya (Mobile Money)</option>
            <option value="IN">India (UPI)</option>
            <option value="AE">UAE (UAEFTS)</option>
            <option value="ZZ">Global (Visa Direct / Stablecoin)</option>
          </select>
        </div>
        <Button type="submit" className="w-full">Confirm Withdrawal</Button>
      </form>
    );
  }

  if (modal === "convert") {
    return (
      <form onSubmit={(e: any) => {
        e.preventDefault();
        postAction("/api/v1/convert", { fromCurrency: form.from, toCurrency: form.to, amount: Number(form.amount) }).then(() => onSuccess());
      }} className="space-y-4">
        <div className="grid gap-4">
          <div>
            <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">From</label>
            <select value={form.from || "USD"} onChange={(e: any) => setForm({ ...form, from: e.target.value })} className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink">
              {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">To</label>
            <select value={form.to || "KES"} onChange={(e: any) => setForm({ ...form, to: e.target.value })} className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink">
              {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Amount (in {form.from || "USD"})</label>
          <Input value={form.amount || ""} onChange={(e: any) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
        </div>
        <p className="text-[11px] text-steel">Transparent 1.5% FX fee applied. Mid-market rate locked.</p>
        <Button type="submit" className="w-full">Convert Funds</Button>
      </form>
    );
  }

  if (modal === "send") {
    return (
      <form onSubmit={(e: any) => {
        e.preventDefault();
        postAction("/api/v1/send", { recipient: form.recipient, amount: Number(form.amount), currency, note: form.note }).then(() => onSuccess());
      }} className="space-y-4">
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Recipient (Email or lb_ address)</label>
          <Input value={form.recipient || ""} onChange={(e: any) => setForm({ ...form, recipient: e.target.value })} placeholder="worker@example.com or lb_7f9a2c4e8b1d093a" />
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Amount</label>
          <Input value={form.amount || ""} onChange={(e: any) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
        </div>
        <div>
          <label className="text-[11px] text-steel uppercase tracking-wider block mb-1">Note</label>
          <Input value={form.note || ""} onChange={(e: any) => setForm({ ...form, note: e.target.value })} placeholder="Invoice #1234" />
        </div>
        <Button type="submit" className="w-full">Send Payment</Button>
      </form>
    );
  }
  return null;
}
