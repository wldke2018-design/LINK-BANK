"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Lock, Mail, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      // Session cookie is httpOnly; redirect to dashboard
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
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Sign in to your vault</h1>
          <p className="text-steel mb-6">Welcome back. Enter your LinkBank credentials.</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-alert/10 border border-alert/20 text-sm text-alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] text-steel uppercase tracking-wider font-semibold">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3 text-steel/50" />
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                  className="pl-10"
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in\u2026" : "Sign in"} <ArrowRight size={16} className="ml-2" />
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-steel">
            Don\u2019t have an account?{" "}
            <Link href="/register" className="text-emerald font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}