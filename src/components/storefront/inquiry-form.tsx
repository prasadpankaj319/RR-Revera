"use client";

import * as React from "react";
import { CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import { submitInquiryAction } from "@/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface InquiryFormProps {
  productId?: string;
  productName?: string;
}

export function InquiryForm({ productId, productName }: InquiryFormProps) {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState(
    productName
      ? `Hi RR Revera, I have a question about "${productName}": `
      : ""
  );
  const [website, setWebsite] = React.useState(""); // honeypot

  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    const res = await submitInquiryAction({
      name,
      phone,
      email,
      message,
      product_id: productId,
      website,
    });

    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error ?? "Please check your details and try again.");
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      toast.error(res.error ?? "Could not send inquiry.");
      return;
    }

    setSubmitted(true);
    setName("");
    setPhone("");
    setEmail("");
    setMessage("");
    setWebsite("");
    toast.success("Inquiry sent! We'll reply shortly.");
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-border-soft bg-lilac/60 p-6 text-center sm:p-8">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-3 font-display text-2xl font-bold text-plum">
          Thank you for reaching out
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          We&apos;ve received your inquiry and will reply via WhatsApp, phone,
          or email soon.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {formError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {formError}
        </div>
      )}

      {productName && (
        <div className="rounded-2xl border border-border-soft bg-lilac/60 px-4 py-2.5 text-xs font-medium text-plum">
          Inquiring about: <span className="font-semibold">{productName}</span>
        </div>
      )}

      {/* Honeypot field hidden from human users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="inquiry-website">Website</label>
        <input
          id="inquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="inquiry-name">Your Name *</Label>
        <Input
          id="inquiry-name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Ananya Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(fieldErrors.name)}
          required
        />
        {fieldErrors.name && (
          <p className="text-xs font-medium text-red-700">{fieldErrors.name}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-phone">WhatsApp / Phone</Label>
          <Input
            id="inquiry-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
          />
          {fieldErrors.phone && (
            <p className="text-xs font-medium text-red-700">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inquiry-email">Email Address</Label>
          <Input
            id="inquiry-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email && (
            <p className="text-xs font-medium text-red-700">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="inquiry-message">Message *</Label>
        <Textarea
          id="inquiry-message"
          rows={4}
          placeholder="Tell us the outfit, preferred size, or occasion date…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          required
        />
        {fieldErrors.message && (
          <p className="text-xs font-medium text-red-700">
            {fieldErrors.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full sm:w-auto"
        disabled={submitting}
      >
        <Send className="h-4 w-4" />
        {submitting ? "Sending…" : "Send Inquiry"}
      </Button>
    </form>
  );
}
