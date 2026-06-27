"use client";

import { useState, useTransition } from "react";
import { CheckCircle, RotateCcw, Trash2, Loader2 } from "lucide-react";
import { deleteBook, setBookStatus } from "@/app/actions";

export function MyListingControls({
  bookId,
  status,
}: {
  bookId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const claimed = status === "claimed";

  return (
    <div className="flex items-center gap-2">
      <button
        disabled={pending}
        onClick={() =>
          startTransition(() =>
            setBookStatus(bookId, claimed ? "available" : "claimed")
          )
        }
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-forest/40 disabled:opacity-60"
      >
        {claimed ? (
          <>
            <RotateCcw className="h-3.5 w-3.5" /> Mark available
          </>
        ) : (
          <>
            <CheckCircle className="h-3.5 w-3.5" /> Mark claimed
          </>
        )}
      </button>

      {confirming ? (
        <span className="flex items-center gap-1.5">
          <button
            disabled={pending}
            onClick={() => startTransition(() => deleteBook(bookId))}
            className="inline-flex items-center gap-1 rounded-full bg-clay px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Confirm
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="rounded-full px-2 py-1.5 text-xs text-muted hover:text-ink"
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          aria-label="Delete listing"
          className="inline-flex items-center rounded-full border border-line bg-paper p-1.5 text-muted hover:border-clay/50 hover:text-clay"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
