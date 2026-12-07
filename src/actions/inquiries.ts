"use server";

import { createPublicClient } from "@/lib/supabase/public";
import { inquirySchema } from "@/lib/validations";

export interface InquiryFormInput {
  name: string;
  email?: string;
  phone?: string;
  message: string;
  product_id?: string;
  website?: string; // honeypot
}

export interface InquirySubmitResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitInquiryAction(
  input: InquiryFormInput
): Promise<InquirySubmitResult> {
  // Honeypot check: silently succeed without saving spam submissions
  if (input.website && input.website.trim().length > 0) {
    return { ok: true };
  }

  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Please check the highlighted fields.",
      fieldErrors,
    };
  }

  try {
    const supabase = createPublicClient();
    const { error } = await supabase.from("inquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email?.trim() || null,
      phone: parsed.data.phone?.trim() || null,
      message: parsed.data.message,
      product_id: parsed.data.product_id?.trim() || null,
    });

    if (error) {
      return {
        ok: false,
        error: `Could not send inquiry (${error.message}). Please message us directly on WhatsApp or email.`,
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        "Unable to submit right now. Please message us directly on WhatsApp or Instagram.",
    };
  }
}
