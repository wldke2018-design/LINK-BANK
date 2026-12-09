"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import {
  LayoutDashboard,
  Send,
  CreditCard,
  TrendingUp,
  FileText,
  ShieldCheck,
  Settings,
  Globe,
  DollarSign,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Wallet Overview", icon: LayoutDashboard },
  { href: "/dashboard#receive", label: "Receive / Pay Address", icon: Globe },
  { href: "/dashboard#send", label: "Send / P2P", icon: Send },
  { href: "/dashboard#deposit", label: "Deposit", icon: CreditCard },
  { href: "/dashboard#withdraw", label: "Withdraw", icon: DollarSign },
  { href: "/dashboard#rates", label: "FX Convert", icon: TrendingUp },
  { href: "/dashboard#transactions", label: "Ledger & History", icon: FileText },
  { href: "/dashboard#api", label: "Developer API & Webhooks", icon: Settings },
  { href: "/dashboard#shield", label: "Security & KYC", icon: ShieldCheck },
];

export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const { user } = useAuth();
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside
      className={cn(
        "fixed left-0 top-16 bottom-0 border-r border-border bg-white shadow-sm z-30 flex flex-col transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex items-center gap-3 px-4 py-4">
        <div className="w-8 h-8 rounded-xl bg-emerald flex items-center justify-center shadow-lg shadow-emerald/30">
          <span className="text-white font-bold text-xs">L</span>
        </div>
        {!collapsed && (
          <div className="font-display font-bold text-ink">LinkBank</div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all group",
                isActive(item.href)
                  ? "bg-emerald text-white shadow-sm shadow-emerald/20"
                  : "text-steel hover:bg-obsidian/5 hover:text-ink"
              )}
            >
              <Icon size={18} className={cn(isActive(item.href) ? "text-white" : "text-steel")} />
              {!collapsed && <span className="font-display">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-obsidian/5 overflow-hidden border border-border flex-shrink-0">
            {(user?.full_name ?? user?.email ?? "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            {!collapsed && (
              <>
                <div className="text-xs font-semibold text-ink font-display">{user?.full_name || "User"}</div>
                <div className="text-[10px] text-steel truncate">{user?.linkbank_address || ""}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}