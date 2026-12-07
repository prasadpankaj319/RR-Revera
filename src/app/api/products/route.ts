import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedProducts } from "@/lib/queries/catalog";

const querySchema = z.object({
  category: z.string().trim().max(100).optional(),
  size: z.string().trim().max(30).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc"]).optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
  offset: z.coerce.number().int().min(0).max(5000).optional(),
});

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const parsed = querySchema.safeParse({
    category: sp.get("category") || undefined,
    size: sp.get("size") || undefined,
    sort: sp.get("sort") || undefined,
    limit: sp.get("limit") || undefined,
    offset: sp.get("offset") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid filter parameters." },
      { status: 400 }
    );
  }

  const { category, size, sort, limit, offset } = parsed.data;
  const result = await getPublishedProducts({
    categorySlug: category,
    size,
    sort,
    limit: limit ?? 12,
    offset: offset ?? 0,
  });

  return NextResponse.json(result);
}
