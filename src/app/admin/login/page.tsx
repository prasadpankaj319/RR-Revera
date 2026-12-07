import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-ivory px-4 py-10">
      <div className="w-full max-w-sm space-y-6 rounded-3xl border border-border-soft bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/images/logo.jpg"
            alt="RR Revera"
            width={56}
            height={56}
            className="h-14 w-14 rounded-full border border-border-soft object-cover"
          />
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-orchid">
            {BRAND.name} Studio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-plum">
            Admin Sign In
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage products, categories, and customer inquiries.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-48 animate-pulse rounded-2xl bg-lilac/60" />
          }
        >
          <LoginForm />
        </Suspense>

        <div className="border-t border-border-soft pt-4 text-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-plum"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
