"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Mail, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({ full_name: "", email: "", password: "", country_code: "US" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-alabaster px-4">
      <Card className="w-full max-w-md shadow-vault">
        <div className="p-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl bg-emerald flex items-center justify-center shadow-lg shadow-emerald/30">
              <span className="text-white font-bold text-xs">L</span>
            </div>
            <span className="font-display font-bold text-ink">LinkBank</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Create your vault</h1>
          <p className="text-steel mb-6">Join workers and merchants in 190+ countries. It takes under a minute.</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-alert/10 border border-alert/20 text-sm text-alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] text-steel uppercase tracking-wider font-semibold">Full name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-3 text-steel/50" />
                <Input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Jane Doe"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] text-steel uppercase tracking-wider font-semibold">Work email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3 text-steel/50" />
                <Input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@domain.com"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] text-steel uppercase tracking-wider font-semibold">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3 text-steel/50" />
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                  className="pl-10"
                />
              </div>
              <p className="text-[10px] text-steel">Min. 8 characters</p>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] text-steel uppercase tracking-wider font-semibold">Country</label>
              <select
                value={form.country_code}
                onChange={(e) => setForm({ ...form, country_code: e.target.value })}
                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink focus:ring-2 focus:ring-emerald"
              >
                <option value="US">United States</option>
                <option value="GB">United Kingdom</option>
                <option value="NG">Nigeria</option>
                <option value="KE">Kenya</option>
                <option value="IN">India</option>
                <option value="BR">Brazil</option>
                <option value="AE">UAE</option>
                <option value="ZA">South Africa</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
              </select>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account\u2026" : "Create account"} <ArrowRight size={16} className="ml-2" />
            </Button>
          </form>
          <div className="mt-6 border-t border-border pt-6">
            <ShieldCheck size={14} className="mr-1.5 text-emerald" />
            <span className="text-[11px] text-steel">
              Your account is pre-loaded with a $500.00 sandbox balance and 12 currency wallets.
            </span>
          </div>
          <p className="mt-6 text-center text-xs text-steel">
            Already have an account?{" "}
            <Link href="/login" className="text-emerald font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}