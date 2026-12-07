"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCheck,
  Mail,
  MailOpen,
  MessageCircle,
  Phone,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Inquiry } from "@/types/database";
import {
  deleteInquiryAction,
  toggleInquiryReadAction,
} from "@/actions/admin-inquiries";
import { Badge } from "@/components/ui/badge";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";

export type InquiryWithProduct = Inquiry & {
  products?: { id: string; name: string; slug: string } | null;
};

type FilterTab = "all" | "unread" | "read";

export function InquiriesInbox({
  initialInquiries,
  schemaError,
}: {
  initialInquiries: InquiryWithProduct[];
  schemaError: string | null;
}) {
  const [inquiries, setInquiries] =
    React.useState<InquiryWithProduct[]>(initialInquiries);
  const [filter, setFilter] = React.useState<FilterTab>("all");
  const [deleteTarget, setDeleteTarget] =
    React.useState<InquiryWithProduct | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const unreadCount = inquiries.filter((i) => !i.is_read).length;

  const filtered = React.useMemo(() => {
    if (filter === "unread") return inquiries.filter((i) => !i.is_read);
    if (filter === "read") return inquiries.filter((i) => i.is_read);
    return inquiries;
  }, [filter, inquiries]);

  const handleToggleRead = async (item: InquiryWithProduct) => {
    const nextRead = !item.is_read;
    setInquiries((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_read: nextRead } : i))
    );

    const res = await toggleInquiryReadAction(item.id, nextRead);
    if (!res.ok) {
      setInquiries((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_read: item.is_read } : i
        )
      );
      toast.error(res.error ?? "Could not update inquiry.");
      return;
    }

    toast.success(nextRead ? "Marked as read." : "Marked as unread.");
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteInquiryAction(deleteTarget.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error ?? "Could not delete inquiry.");
      return;
    }

    setInquiries((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    toast.success("Inquiry deleted.");
    setDeleteTarget(null);
  };

  const buildReplyWhatsApp = (phone: string, name: string) => {
    const digits = phone.replace(/\D/g, "");
    const text = encodeURIComponent(
      `Hi ${name}, thank you for contacting RR Revera!`
    );
    return `https://wa.me/${digits}?text=${text}`;
  };

  if (schemaError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
      >
        Could not load inquiries: {schemaError}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `All (${inquiries.length})` },
            { id: "unread", label: `Unread (${unreadCount})` },
            { id: "read", label: `Read (${inquiries.length - unreadCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
              filter === tab.id
                ? "border-plum bg-plum text-white"
                : "border-border-soft bg-white text-ink hover:bg-lilac"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-border-soft bg-white p-8 text-center shadow-xs">
          <p className="font-display text-2xl font-bold text-plum">
            {filter === "unread" ? "All caught up!" : "No inquiries yet"}
          </p>
          <p className="mt-2 text-sm text-muted">
            Customer questions from the Contact page will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const createdLabel = new Date(item.created_at).toLocaleDateString(
              "en-IN",
              { day: "numeric", month: "short", year: "numeric" }
            );

            return (
              <article
                key={item.id}
                className={cn(
                  "rounded-3xl border bg-white p-5 shadow-xs transition-colors",
                  item.is_read
                    ? "border-border-soft"
                    : "border-orchid/50 bg-lilac/25"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!item.is_read && (
                        <Badge variant="plum">Unread</Badge>
                      )}
                      <h2 className="font-display text-xl font-bold text-ink">
                        {item.name}
                      </h2>
                    </div>
                    <p className="text-xs text-muted">{createdLabel}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleToggleRead(item)}
                      aria-label={
                        item.is_read ? "Mark as unread" : "Mark as read"
                      }
                      className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-plum hover:bg-lilac"
                    >
                      {item.is_read ? (
                        <>
                          <MailOpen className="h-4 w-4" />
                          <span className="hidden sm:inline">Mark unread</span>
                        </>
                      ) : (
                        <>
                          <CheckCheck className="h-4 w-4" />
                          <span className="hidden sm:inline">Mark read</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete inquiry from ${item.name}`}
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {item.products && (
                  <div className="mt-3">
                    <Link
                      href={`/collection/${item.products.slug}`}
                      className="inline-flex items-center rounded-full bg-lilac px-3 py-1 text-xs font-semibold text-plum hover:underline"
                    >
                      Re: {item.products.name}
                    </Link>
                  </div>
                )}

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {item.message}
                </p>

                {/* Quick reply actions */}
                {(item.phone || item.email) && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border-soft pt-3">
                    {item.phone && (
                      <>
                        <a
                          href={buildReplyWhatsApp(item.phone, item.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-whatsapp px-4 text-xs font-semibold text-white hover:bg-whatsapp-hover"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Reply WhatsApp
                        </a>
                        <a
                          href={`tel:${item.phone}`}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-soft bg-white px-4 text-xs font-semibold text-plum hover:bg-lilac"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          {item.phone}
                        </a>
                      </>
                    )}
                    {item.email && (
                      <a
                        href={`mailto:${item.email}?subject=${encodeURIComponent("RR Revera Inquiry Reply")}`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-soft bg-white px-4 text-xs font-semibold text-plum hover:bg-lilac"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {item.email}
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete inquiry?"
        description={
          deleteTarget
            ? `Delete the message from "${deleteTarget.name}"? This cannot be undone.`
            : ""
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
