"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/format";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const [pastHero, setPastHero] = React.useState(false);

  const isHome = pathname === "/";
  const isProductDetail =
    pathname.startsWith("/collection/") && pathname !== "/collection";
  const isAdmin = pathname.startsWith("/admin");

  React.useEffect(() => {
    if (!isHome) return;

    const update = () => {
      setPastHero(window.scrollY > 260);
    };

    const rafId = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", update);
    };
  }, [isHome]);

  // Hide on admin routes, product detail sticky bar, and above-the-fold home hero
  if (isAdmin || isProductDetail || (isHome && !pastHero)) {
    return null;
  }

  return (
    <a
      href={getWhatsAppUrl("Hi RR Revera, I'd like to inquire about an outfit.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with RR Revera on WhatsApp"
      className="bottom-safe-float fixed right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-whatsapp px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:bg-whatsapp-hover active:scale-95 md:right-6"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
