import * as React from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | RR Revera Admin",
  },
  robots: { index: false, follow: false },
};

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdminUser({ redirectOnFail: true });
  return <AdminShell userEmail={user.email}>{children}</AdminShell>;
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-ivory text-sm text-muted">
          Loading admin studio…
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
