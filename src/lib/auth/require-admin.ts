import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Verifies an authenticated Supabase session for Server Components & Actions.
 * Redirects to /admin/login in pages or throws in actions when unauthenticated.
 */
export async function requireAdminUser(options?: { redirectOnFail?: boolean }) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    if (options?.redirectOnFail) {
      redirect("/admin/login");
    }
    throw new Error("Unauthorized: Please sign in as admin.");
  }

  return { supabase, user };
}
