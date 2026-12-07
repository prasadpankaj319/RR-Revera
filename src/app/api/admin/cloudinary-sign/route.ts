import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCloudinaryUploadSignature } from "@/lib/cloudinary";

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: "Unauthorized: please sign in as admin." },
        { status: 401 }
      );
    }

    const signed = createCloudinaryUploadSignature("rr-revera/products");
    return NextResponse.json(signed);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not generate upload signature.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
