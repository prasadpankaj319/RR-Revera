import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-orchid">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-plum">
        Piece not found
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        This outfit may have been archived or moved. Explore our current
        collection for more timeless pieces.
      </p>
      <Button variant="primary" size="lg" className="mt-6" asChild>
        <Link href="/collection">
          <ArrowLeft className="h-4 w-4" />
          Back to Collection
        </Link>
      </Button>
    </div>
  );
}
