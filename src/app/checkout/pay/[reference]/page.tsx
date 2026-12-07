"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle, ArrowRight } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const params = useParams();
  const reference = params.reference as string;
  const [status, setStatus] = useState<"idle" | "paying" | "success" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
  }, []);

  const handlePay = async () => {
    setStatus("paying");
    setError("");
    try {
      const res = await fetch("/api/v1/checkout/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference_code: reference }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment failed");
      setStatus("success");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (err: any) {
      setStatus("error");
      setError(err.message || "Payment failed");
    }
  };

  return (
    <div className="min-h-screen bg-alabaster flex flex-col">
      <nav className="border-b border-border bg-white px-6 py-4">
        <a href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-emerald flex items-center justify-center">
            <span className="text-white font-bold text-xs">L</span>
          </div>
          <span className="font-display font-bold text-ink">LinkBank</span>
        </a>
      </nav>

      <div className="flex-1 max-w-md mx-auto py-12 px-6">
        <Card className="p-8 shadow-vault text-center">
          <div className="w-12 h-12 rounded-full bg-emerald/10 flex items-center justify-center mx-auto mb-4 text-emerald font-bold text-lg">
            <Lock size={20} />
          </div>
          <h1 className="font-display text-xl font-bold text-ink mb-2">Secure Checkout</h1>
          <p className="text-steel mb-6">Confirm your payment to complete this checkout session.</p>
          <div className="mb-6 p-4 rounded-xl border border-border bg-obsidian/5 text-left">
            <div className="text-[10px] text-steel uppercase tracking-wider mb-1">Session</div>
            <div className="text-mono text-sm text-ink">{reference}</div>
          </div>

          {status === "error" && (
            <div className="mb-4 p-3 rounded-xl bg-alert/10 border border-alert/20 text-sm text-alert">{error}</div>
          )}

          <Button
            className="w-full py-3"
            disabled={status !== "idle"}
            onClick={handlePay}
          >
            {status === "paying" ? (
              <span className="flex items-center gap-2">Processing payment<ArrowRight size={16} className="animate-spin" /></span>
            ) : status === "success" ? (
              <span className="flex items-center gap-2"><CheckCircle size={18} className="text-white" /> Payment confirmed</span>
            ) : (
              <span>Confirm & Pay</span>
            )}
          </Button>

          {status === "success" && (
            <p className="mt-4 text-xs text-emerald font-semibold">You\u2019ll be redirected to your wallet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
