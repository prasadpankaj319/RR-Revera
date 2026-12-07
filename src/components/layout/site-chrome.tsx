import * as React from "react";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { StorefrontOnly } from "@/components/layout/storefront-only";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Suspense
        fallback={
          <div className="h-14 border-b border-border-soft bg-ivory md:h-16" />
        }
      >
        <Navbar />
      </Suspense>

      <main className="flex-1">{children}</main>

      <Suspense fallback={null}>
        <StorefrontOnly>
          <Footer />
        </StorefrontOnly>
      </Suspense>

      <Suspense fallback={null}>
        <FloatingWhatsApp />
      </Suspense>
    </div>
  );
}
