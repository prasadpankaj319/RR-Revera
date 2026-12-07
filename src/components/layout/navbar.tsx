"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, ShoppingBag } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";
import { BRAND } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "Collection" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-3 md:h-16 md:px-6">
        {/* Left: Mobile slide-in menu trigger */}
        <div className="flex items-center md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-plum hover:bg-lilac"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col justify-between bg-ivory p-6">
              <div>
                <div className="flex items-center gap-3 pb-5 border-b border-border-soft">
                  <Image
                    src="/images/logo.jpg"
                    alt="RR Revera logo"
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full border border-border-soft object-cover"
                  />
                  <div>
                    <SheetTitle className="text-xl leading-tight">
                      {BRAND.name}
                    </SheetTitle>
                    <SheetDescription className="text-xs">
                      {BRAND.subtitle}
                    </SheetDescription>
                  </div>
                </div>

                <nav aria-label="Mobile navigation" className="mt-5 flex flex-col gap-1">
                  {NAV_LINKS.map((item) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <SheetClose asChild key={item.href}>
                        <Link
                          href={item.href}
                          className={cn(
                            "flex min-h-12 items-center rounded-2xl px-4 text-base font-medium transition-colors",
                            active
                              ? "bg-lilac text-plum font-semibold"
                              : "text-ink hover:bg-lilac/60"
                          )}
                        >
                          {item.label}
                        </Link>
                      </SheetClose>
                    );
                  })}
                </nav>
              </div>

              <div className="flex flex-col gap-3 border-t border-border-soft pt-5">
                <Button variant="whatsapp" size="lg" className="w-full" asChild>
                  <a
                    href={getWhatsAppUrl(
                      "Hi RR Revera, I'd love to explore your girls' collection!"
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Order on WhatsApp
                  </a>
                </Button>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-border-soft bg-white px-4 text-sm font-medium text-plum hover:bg-lilac"
                >
                  <InstagramIcon className="h-4 w-4" />
                  {BRAND.instagramHandle}
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Center (mobile) / Left (desktop): Brand Logo */}
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-full px-1.5"
        >
          <Image
            src="/images/logo.jpg"
            alt="RR Revera"
            width={36}
            height={36}
            priority
            className="h-9 w-9 rounded-full border border-border-soft object-cover md:h-10 md:w-10"
          />
          <span className="font-display text-xl font-bold tracking-wide text-plum md:text-2xl">
            {BRAND.name}
          </span>
        </Link>

        {/* Desktop navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors",
                  active
                    ? "bg-lilac text-plum font-semibold"
                    : "text-ink hover:bg-lilac/60 hover:text-plum"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Collection quick action (mobile) / WhatsApp CTA (desktop) */}
        <div className="flex items-center gap-2">
          <Link
            href="/collection"
            aria-label="Browse collection"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-plum hover:bg-lilac md:hidden"
          >
            <ShoppingBag className="h-5 w-5" />
          </Link>
          <Button
            variant="whatsapp"
            size="sm"
            className="hidden md:inline-flex"
            asChild
          >
            <a
              href={getWhatsAppUrl(
                "Hi RR Revera, I'd like to inquire about an outfit."
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
