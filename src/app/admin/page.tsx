"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, CreditCard, ArrowDownLeft, ArrowUpRight, Coins, Check, X, RefreshCw } from "lucide-react";

type Tab = "deposits" | "withdrawals" | "kyc" | "cards" | "crypto";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("deposits");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [symbol, setSymbol] = useState("USDT");
  const [network, setNetwork] = useState("TRC20");
  const [address, setAddress] = useState("");
  const [savingAddr, setSavingAddr] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/admin/overview");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load admin data");
      setData(json);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDeposit = async (transactionId: string, action: "APPROVE" | "REJECT") => {
    const res = await fetch("/api/v1/admin/deposits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId, action }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || "Action failed");
    }
    load();
  };

  const handleWithdrawal = async (transactionId: string, action: "APPROVE" | "REJECT") => {
    const res = await fetch("/api/v1/admin/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId, action }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || "Action failed");
    }
    load();
  };

  const handleKyc = async (userId: string, action: "APPROVE" | "REJECT") => {
    const res = await fetch("/api/v1/admin/kyc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || "Action failed");
    }
    load();
  };

  const saveCryptoAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await fetch("/api/v1/admin/crypto-addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol, network, address, is_active: true }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Failed to save");
      setAddress("");
      load();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingAddr(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-alabaster flex items-center justify-center">
        <p className="text-steel text-sm">Loading Admin Console…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-alabaster flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-6 text-center">
          <h1 className="font-display text-xl font-bold text-ink mb-2">Admin Access Required</h1>
          <p className="text-steel text-sm mb-4">{error}</p>
          <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
        </Card>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "deposits", label: `Deposits (${data?.deposits?.filter((d: any) => d.status === "PENDING").length || 0})`, icon: ArrowDownLeft },
    { id: "withdrawals", label: `Withdrawals (${data?.withdrawals?.filter((w: any) => w.status === "PENDING").length || 0})`, icon: ArrowUpRight },
    { id: "kyc", label: `KYC (${data?.kycUsers?.filter((u: any) => u.kyc_status === "PENDING").length || 0})`, icon: ShieldCheck },
    { id: "cards", label: `Visa Cards (${data?.cardUsers?.length || 0})`, icon: CreditCard },
    { id: "crypto", label: "Crypto Addresses", icon: Coins },
  ];

  return (
    <div className="min-h-screen bg-alabaster p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">LinkBank Admin Console</h1>
            <p className="text-steel text-sm">Approve deposits, process withdrawals, verify KYC, and manage crypto treasury addresses.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={load}>
              <RefreshCw size={14} className="mr-1.5" /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.push("/dashboard")}>
              User Vault
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <Button
                key={t.id}
                variant={tab === t.id ? "emerald" : "outline"}
                size="sm"
                onClick={() => setTab(t.id)}
              >
                <Icon size={14} className="mr-1.5" />
                {t.label}
              </Button>
            );
          })}
        </div>

        {tab === "deposits" && (
          <Card className="p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-ink mb-4">Deposit Requests</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-steel uppercase border-b border-border">
                  <th className="pb-3 pr-4">Ref</th>
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Details / TxHash</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.deposits?.map((d: any) => {
                  const meta = JSON.parse(d.metadata || "{}");
                  return (
                    <tr key={d.id}>
                      <td className="py-3 pr-4 font-mono text-xs">{d.reference_code}</td>
                      <td className="py-3 pr-4">{d.user?.email || d.userId}</td>
                      <td className="py-3 pr-4 font-semibold">{(d.amount / 100).toFixed(2)} {d.currency}</td>
                      <td className="py-3 pr-4 text-xs text-steel">
                        {meta.source} {meta.network ? `(${meta.network})` : ""}
                        {meta.tx_hash && <div className="font-mono text-[11px] truncate max-w-[220px]">{meta.tx_hash}</div>}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={d.status === "COMPLETED" ? "emerald" : d.status === "FAILED" ? "alert" : "transit"}>
                          {d.status}
                        </Badge>
                      </td>
                      <td className="py-3 flex gap-2">
                        {d.status === "PENDING" && (
                          <>
                            <Button size="sm" variant="emerald" onClick={() => handleDeposit(d.id, "APPROVE")}>
                              <Check size={14} className="mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDeposit(d.id, "REJECT")}>
                              <X size={14} className="mr-1" /> Reject
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )}

        {tab === "withdrawals" && (
          <Card className="p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-ink mb-4">Withdrawal Requests</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-steel uppercase border-b border-border">
                  <th className="pb-3 pr-4">Ref</th>
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Destination</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.withdrawals?.map((w: any) => {
                  const meta = JSON.parse(w.metadata || "{}");
                  return (
                    <tr key={w.id}>
                      <td className="py-3 pr-4 font-mono text-xs">{w.reference_code}</td>
                      <td className="py-3 pr-4">{w.user?.email || w.userId}</td>
                      <td className="py-3 pr-4 font-semibold">{(w.amount / 100).toFixed(2)} {w.currency}</td>
                      <td className="py-3 pr-4 text-xs text-steel">{meta.destination || "—"}</td>
                      <td className="py-3 pr-4">
                        <Badge variant={w.status === "COMPLETED" ? "emerald" : w.status === "FAILED" ? "alert" : "transit"}>
                          {w.status}
                        </Badge>
                      </td>
                      <td className="py-3 flex gap-2">
                        {w.status === "PENDING" && (
                          <>
                            <Button size="sm" variant="emerald" onClick={() => handleWithdrawal(w.id, "APPROVE")}>
                              <Check size={14} className="mr-1" /> Mark Paid
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleWithdrawal(w.id, "REJECT")}>
                              <X size={14} className="mr-1" /> Reject & Refund
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )}

        {tab === "kyc" && (
          <Card className="p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-ink mb-4">KYC Verifications</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-steel uppercase border-b border-border">
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Submitted Details</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.kycUsers?.map((u: any) => {
                  const kyc = JSON.parse(u.kyc_data || "{}");
                  return (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-ink">{u.full_name}</div>
                        <div className="text-xs text-steel">{u.email}</div>
                      </td>
                      <td className="py-3 pr-4 text-xs text-steel">
                        {kyc.id_type}: {kyc.id_number} ({kyc.country})
                        {kyc.document_url && <div className="truncate max-w-[220px]">Doc: {kyc.document_url}</div>}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={u.kyc_status === "VERIFIED" ? "emerald" : u.kyc_status === "REJECTED" ? "alert" : "transit"}>
                          {u.kyc_status}
                        </Badge>
                      </td>
                      <td className="py-3 flex gap-2">
                        {u.kyc_status === "PENDING" && (
                          <>
                            <Button size="sm" variant="emerald" onClick={() => handleKyc(u.id, "APPROVE")}>
                              <Check size={14} className="mr-1" /> Verify
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleKyc(u.id, "REJECT")}>
                              <X size={14} className="mr-1" /> Reject
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )}

        {tab === "cards" && (
          <Card className="p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-ink mb-4">Global LinkBank Visa Cards</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-steel uppercase border-b border-border">
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Card Status</th>
                  <th className="pb-3">Last 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.cardUsers?.map((u: any) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">{u.full_name} ({u.email})</td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.card_status === "ACTIVE" ? "emerald" : "transit"}>{u.card_status}</Badge>
                    </td>
                    <td className="py-3 font-mono text-xs">{u.card_last4 ? `•••• ${u.card_last4}` : "Pending $50 deposit"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {tab === "crypto" && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-ink mb-4">Add / Update Crypto Deposit Address</h2>
              <form onSubmit={saveCryptoAddress} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-steel mb-1">Coin Symbol</label>
                  <Input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="USDT, WLD, BTC" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-steel mb-1">Network</label>
                  <Input value={network} onChange={(e) => setNetwork(e.target.value)} placeholder="TRC20, ERC20, World Chain, Bitcoin" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-steel mb-1">Deposit Wallet Address</label>
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Paste your receiving address" required />
                </div>
                <Button type="submit" variant="emerald" disabled={savingAddr}>
                  {savingAddr ? "Saving…" : "Save Address"}
                </Button>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-ink mb-4">Active Treasury Addresses</h2>
              <div className="space-y-3">
                {data?.cryptoAddresses?.length ? (
                  data.cryptoAddresses.map((a: any) => (
                    <div key={a.id} className="p-3 rounded-lg border border-border bg-white">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm text-ink">{a.symbol} ({a.network})</span>
                        <Badge variant="emerald">Active</Badge>
                      </div>
                      <div className="font-mono text-xs text-steel break-all">{a.address}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-steel">No crypto addresses configured yet.</p>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
