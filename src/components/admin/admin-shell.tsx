"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Tags,
  Inbox,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { signOutAdmin } from "@/actions/admin-auth";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: ShoppingBag, exact: false },
  { href: "/admin/categories", label: "Categories", icon: Tags, exact: false },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox, exact: false },
] as const;

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-ivory pb-20 md:pb-10">
      {/* Top admin bar */}
      <header className="sticky top-0 z-40 border-b border-border-soft bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 md:h-16 md:px-6">
          <div className="flex items-center gap-2.5">
            <Link href="/admin" className="flex items-center gap-2">
              <Image
                src="/images/logo.jpg"
                alt="RR Revera"
                width={34}
                height={34}
                className="h-8 w-8 rounded-full border border-border-soft object-cover"
              />
              <span className="font-display text-xl font-bold text-plum">
                {BRAND.name}
              </span>
            </Link>
            <span className="rounded-full bg-lilac px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-plum">
              Admin
            </span>
          </div>

          {/* Desktop tabs */}
          <nav
            aria-label="Admin navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.exact
                ? pathname === tab.href
                : pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
                    active
                      ? "bg-plum text-white"
                      : "text-ink hover:bg-lilac hover:text-plum"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            {userEmail && (
              <span className="hidden max-w-44 truncate text-xs text-muted lg:inline">
                {userEmail}
              </span>
            )}
            <Link
              href="/"
              aria-label="View public storefront"
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-plum hover:bg-lilac"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Store</span>
            </Link>
            <form action={signOutAdmin}>
              <button
                type="submit"
                aria-label="Sign out"
                className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted hover:bg-lilac hover:text-plum"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
        {children}
      </main>

      {/* Mobile bottom tab bar for one-handed phone administration */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-soft bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid grid-cols-4">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.exact
              ? pathname === tab.href
              : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                  active ? "text-plum" : "text-muted hover:text-plum"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-plum" : "text-muted"
                  )}
                />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
