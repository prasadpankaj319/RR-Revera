"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth/require-admin";
import type { ActionResult } from "@/actions/admin-categories";

export async function toggleInquiryReadAction(
  id: string,
  isRead: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();
    const { error } = await supabase
      .from("inquiries")
      .update({ is_read: isRead })
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        error: `Could not update inquiry status: ${error.message}`,
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to update inquiry.",
    };
  }
}

export async function deleteInquiryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminUser();
    const { error } = await supabase.from("inquiries").delete().eq("id", id);

    if (error) {
      return {
        ok: false,
        error: `Could not delete inquiry: ${error.message}`,
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to delete inquiry.",
    };
  }
}
