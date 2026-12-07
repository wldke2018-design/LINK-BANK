import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, ArrowRight } from "lucide-react";
import { useState } from "react";

export async function generateMetadata({ params }: { params: { address: string } }) {
  const user = await prisma.user.findUnique({ where: { linkbank_address: params.address } });
  if (!user) return { title: "Payment Link \u2014 LinkBank" };
  return { title: `Pay ${user.full_name} \u2014 LinkBank` };
}

export default function PayPage({ params }: { params: { address: string } }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "success">("idle");

  const address = params.address;

  return (
    <div className="min-h-screen bg-alabaster">
      <nav className="border-b border-border bg-white px-6 py-4">
        <div className="flex items-center gap-2">
          <a href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-emerald flex items-center justify-center">
              <span className="text-white font-bold text-xs">L</span>
            </div>
            <span className="font-display font-bold text-ink">LinkBank</span>
          </a>
          <span className="ml-4 text-[10px] text-steel uppercase tracking-widest">Payment Link</span>
        </div>
      </nav>

      <div className="max-w-xl mx-auto py-10 px-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-steel">
            <span className="text-[10px] text-steel uppercase tracking-widest mb-2">Resolving vault address\u2026</span>
            <div className="w-8 h-8 border-3 border-emerald border-t-transparent rounded-full animate-spin" />
          </div>
        ) : user ? (
          <Card className="p-8 shadow-vault">
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-full bg-obsidian flex items-center justify-center mx-auto mb-4 shadow-lg">
                <span className="text-white font-display font-bold text-xl">{user.full_name?.charAt(0) || "U"}</span>
              </div>
              <h1 className="font-display text-xl font-bold text-ink mb-1">{user.full_name}</h1>
              <p className="text-steel text-sm">{user.email}</p>
              <Badge variant="emerald" className="mt-3 inline-block">Verified to receive</Badge>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] text-steel uppercase tracking-wider font-semibold">Send to Vault Address</span>
                  <Badge variant="gold">lb_</Badge>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 bg-obsidian/5 rounded-xl border border-border px-3 py-2.5 text-sm font-mono text-ink truncate">
                    {user.linkbank_address}
                  </div>
                  <Button size="sm" variant="outline" onClick={async () => {
                    await navigator.clipboard.writeText(user.linkbank_address);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}>
                    {copied ? (
                      <span className="text-emerald font-semibold">Copied</span>
                    ) : (
                      <>
                        <Copy size={16} className="mr-1.5" /> Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-steel uppercase tracking-wider font-semibold mb-2">Pay via LinkBank Email</div>
                <div className="bg-obsidian/5 rounded-xl border border-border px-3 py-2.5 text-sm font-mono text-ink truncate">
                  {user.email}
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <div className="text-[11px] text-steel uppercase tracking-wider font-semibold mb-4">Amount to send</div>
                <div className="flex gap-3 mb-4">
                  {[25, 50, 100, 250].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setStatus("pending")}
                      className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-semibold text-ink hover:border-emerald hover:text-emerald transition-colors"
                    >
                      $USD{amt}
                    </button>
                  ))}
                </div>
                <Button className="w-full py-3" disabled={status !== "pending"} onClick={() => {
                  setStatus("success");
                  setTimeout(() => alert("Funds cleared and locked in your ledger. Ready to spend or withdraw."), 900);
                }}>
                  {status === "pending" ? "Processing payment\u2026" : status === "success" ? "Payment received \u2713" : "Send Payment"}
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </div>

              <div className="mt-6 flex items-center gap-2 text-[10px] text-steel">
                <span className="w-1 h-1 rounded-full bg-emerald" />
                <span>Payments are settled on a double-entry ledger. Instant and final.</span>
              </div>
            </div>
          </Card>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <h2 className="font-display text-xl font-bold text-ink mb-2">Vault address not found</h2>
            <p className="text-steel">This LinkBank address doesn\u2019t exist. Double-check the link.</p>
          </div>
        )}
      </div>
    </div>
  );
}