"use client";

import { useActionState, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { createBook, type FormState } from "@/app/actions";
import {
  CONDITIONS,
  GRADES,
  LISTING_TYPES,
  SUBJECT_NAMES,
} from "@/lib/constants";

export function ListBookForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    createBook,
    {}
  );
  const [type, setType] = useState<"offer" | "wanted">("offer");
  const [preview, setPreview] = useState<string | null>(null);

  const isOffer = type === "offer";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {/* Listing type */}
      <div>
        <Label>What is this?</Label>
        <div className="grid grid-cols-2 gap-2">
          {LISTING_TYPES.map((t) => (
            <label
              key={t.value}
              className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-medium transition ${
                type === t.value
                  ? "border-forest bg-forest/10 text-forest"
                  : "border-line bg-paper text-ink/70"
              }`}
            >
              <input
                type="radio"
                name="type"
                value={t.value}
                checked={type === t.value}
                onChange={() => setType(t.value)}
                className="sr-only"
              />
              {t.label}
            </label>
          ))}
        </div>
      </div>

      <Field label="Book title" required>
        <input
          name="title"
          required
          placeholder="e.g. Campbell Biology"
          className="input"
        />
      </Field>

      <Field label="Author">
        <input name="author" placeholder="e.g. Lisa Urry" className="input" />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Subject" required>
          <select name="subject" required defaultValue="" className="input">
            <option value="" disabled>
              Choose…
            </option>
            {SUBJECT_NAMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Grade" required>
          <select name="grade" required defaultValue="" className="input">
            <option value="" disabled>
              Choose…
            </option>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                Grade {g}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Condition" required>
        <select name="condition" required defaultValue="" className="input">
          <option value="" disabled>
            Choose…
          </option>
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>

      {/* Photo */}
      <div>
        <Label>
          Photo of the book{" "}
          {isOffer ? (
            <span className="text-clay">*</span>
          ) : (
            <span className="text-muted">(optional)</span>
          )}
        </Label>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line bg-paper p-3 hover:border-forest/40">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="preview"
              className="h-16 w-16 rounded-md object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-md bg-card text-muted">
              <ImagePlus className="h-6 w-6" />
            </span>
          )}
          <span className="text-sm text-muted">
            {preview ? "Change photo" : "Tap to take or choose a photo"}
          </span>
          <input
            type="file"
            name="photo"
            accept="image/*"
            required={isOffer}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
          />
        </label>
      </div>

      <Field label="Note (optional)">
        <textarea
          name="note"
          rows={3}
          placeholder="Any markings, missing access codes, edition details…"
          className="input resize-none"
        />
      </Field>

      {state.error && (
        <p className="rounded-lg bg-clay/10 px-3 py-2 text-sm text-clay-dark">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream transition hover:bg-forest-dark disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? "Posting…" : "Post listing"}
      </button>

      <style>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid var(--color-line);
          background: var(--color-paper);
          padding: 0.625rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus { border-color: var(--color-forest); }
      `}</style>
    </form>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block text-sm font-medium text-ink">{children}</span>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <Label>
        {label} {required && <span className="text-clay">*</span>}
      </Label>
      {children}
    </label>
  );
}
