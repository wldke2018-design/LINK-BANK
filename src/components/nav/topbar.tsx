"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Send,
  TrendingUp,
  LogOut,
  ShieldCheck,
  Sun,
  Moon,
  Settings,
  HelpCircle,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Wallet", icon: LayoutDashboard },
  { href: "/dashboard/send", label: "Send", icon: Send },
  { href: "/dashboard/rates", label: "FX Convert", icon: TrendingUp },
];

export function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="sticky top-0 z-40 border-b border-border bg-white/80 backdrop-blur-lg">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 text-steel rounded-lg hover:bg-obsidian/5"
          >
            <span className="sr-only">Toggle sidebar</span>
            <div className="w-5 h-5 flex flex-col gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-1.5 bg-steel rounded-full" />
              ))}
            </div>
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald flex items-center justify-center shadow-lg shadow-emerald/30">
              <span className="text-white font-bold text-xs">L</span>
            </div>
            <div>
              <div className="font-display font-bold text-ink text-sm tracking-tight">LinkBank</div>
              <div className="text-[10px] text-steel uppercase tracking-wider">Global Wallet</div>
            </div>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all",
                  isActive(item.href)
                    ? "bg-emerald text-white shadow-sm shadow-emerald/25"
                    : "text-steel hover:bg-obsidian/5 hover:text-ink"
                )}
              >
                <Icon size={14} />
                <span className="font-display">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden md:flex items-center gap-2">
                <Badge variant={user.mode === "live" ? "emerald" : "gold"}>
                  {user.mode === "live" ? "LIVE" : "SANDBOX"}
                </Badge>
                <button
                  onClick={() => fetch("/api/v1/auth/logout", { method: "POST" }).then(() => (window.location.href = "/login"))}
                  className="p-2 text-steel rounded-lg hover:bg-obsidian/5"
                >
                  <LogOut size={16} />
                </button>
              </div>
              <div className="hidden md:block">
                <div className="text-[11px] text-steel uppercase tracking-wider font-medium">{user.email}</div>
                <div className="text-balance text-sm font-semibold text-ink">{user.linkbank_address}</div>
              </div>
              <div className="md:hidden">
                <button
                  onClick={() => fetch("/api/v1/auth/logout", { method: "POST" }).then(() => (window.location.href = "/login"))}
                  className="p-2 text-steel rounded-lg hover:bg-obsidian/5"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline" size="sm">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}