import { Suspense } from "react";
import type { Metadata } from "next";
import { getAdminInquiries } from "@/lib/queries/admin";
import { InquiriesInbox } from "@/components/admin/inquiries-inbox";

export const metadata: Metadata = {
  title: "Inquiries",
};

async function InquiriesLoader() {
  const { inquiries, error } = await getAdminInquiries();
  return <InquiriesInbox initialInquiries={inquiries} schemaError={error} />;
}

export default function AdminInquiriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-plum">
          Inquiries Inbox
        </h1>
        <p className="text-sm text-muted">
          Messages from parents and shoppers via the Contact page.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-3xl bg-lilac/70"
              />
            ))}
          </div>
        }
      >
        <InquiriesLoader />
      </Suspense>
    </div>
  );
}
