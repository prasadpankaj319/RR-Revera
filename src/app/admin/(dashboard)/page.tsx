import { Suspense } from "react";
import Link from "next/link";
import { Plus, ShoppingBag, Tags, Inbox, EyeOff, AlertTriangle } from "lucide-react";
import { getAdminStats } from "@/lib/queries/admin";
import { Button } from "@/components/ui/button";

async function DashboardContent() {
  const stats = await getAdminStats();

  const cards = [
    {
      label: "Published",
      value: stats.publishedCount,
      icon: ShoppingBag,
      href: "/admin/products",
      accent: "bg-lilac text-plum",
    },
    {
      label: "Drafts",
      value: stats.draftCount,
      icon: EyeOff,
      href: "/admin/products",
      accent: "bg-cream text-muted",
    },
    {
      label: "Categories",
      value: stats.categoryCount,
      icon: Tags,
      href: "/admin/categories",
      accent: "bg-lilac text-plum",
    },
    {
      label: "Unread Inquiries",
      value: stats.unreadInquiriesCount,
      icon: Inbox,
      href: "/admin/inquiries",
      accent: "bg-orchid/15 text-plum",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-plum">
            Studio Overview
          </h1>
          <p className="text-sm text-muted">
            Quick counts and shortcuts for managing your boutique.
          </p>
        </div>

        <Button variant="primary" size="lg" className="w-full sm:w-auto" asChild>
          <Link href="/admin/products/new">
            <Plus className="h-5 w-5" />
            Add New Piece
          </Link>
        </Button>
      </div>

      {stats.schemaError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Database setup required</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              {stats.schemaError}. Run{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">
                supabase/migrations/0001_initial_schema.sql
              </code>{" "}
              in your Supabase SQL Editor first.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-3xl border border-border-soft bg-white p-4 shadow-xs transition-colors hover:border-plum/40 sm:p-5"
            >
              <div
                className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${card.accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-ink sm:text-3xl">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-muted">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/admin/products"
          className="flex min-h-14 items-center justify-between rounded-2xl border border-border-soft bg-white px-5 py-4 text-sm font-semibold text-plum hover:bg-lilac/50"
        >
          <span>Manage Products</span>
          <ShoppingBag className="h-4 w-4" />
        </Link>
        <Link
          href="/admin/categories"
          className="flex min-h-14 items-center justify-between rounded-2xl border border-border-soft bg-white px-5 py-4 text-sm font-semibold text-plum hover:bg-lilac/50"
        >
          <span>Manage Categories</span>
          <Tags className="h-4 w-4" />
        </Link>
        <Link
          href="/admin/inquiries"
          className="flex min-h-14 items-center justify-between rounded-2xl border border-border-soft bg-white px-5 py-4 text-sm font-semibold text-plum hover:bg-lilac/50"
        >
          <span>Open Inquiries Inbox</span>
          <Inbox className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-3xl bg-lilac/70"
            />
          ))}
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
