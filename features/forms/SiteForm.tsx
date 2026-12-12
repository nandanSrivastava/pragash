"use client";

import { useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { formFields, MAX_UPLOAD_BYTES, type FieldDef, type FormKind } from "./schema";
import { shrinkImage } from "./shrink-image";

type Props = {
  kind: FormKind;
  submitLabel: string;
  sentTitle: string;
  sentText: string;
  defaults?: Record<string, string>;
};

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

const spanClass = { 2: "sm:col-span-2", 3: "sm:col-span-3", 4: "sm:col-span-4", 6: "sm:col-span-6" };

export function SiteForm({ kind, submitLabel, sentTitle, sentText, defaults = {} }: Props) {
  const fields = formFields[kind];
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const doneRef = useRef<HTMLDivElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("form", kind);

    setErrors({});
    setStatus({ state: "sending" });

    const file = data.get("screenshot");
    if (file instanceof File && file.size > 0) {
      const small = await shrinkImage(file);
      if (small.size > MAX_UPLOAD_BYTES) {
        setStatus({ state: "idle" });
        setErrors({ screenshot: "This image is too large to send. Take a screenshot of the payment instead of a photo." });
        return;
      }
      data.set("screenshot", small);
    }

    try {
      const res = await fetch("/api/forms/", { method: "POST", body: data });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        form.reset();
        setStatus({ state: "sent" });
        requestAnimationFrame(() => doneRef.current?.focus());
        return;
      }
      if (body.fieldErrors) setErrors(body.fieldErrors);
      setStatus({
        state: "error",
        message: body.error ?? "The form couldn’t be sent. Check your connection and try again.",
      });
    } catch {
      setStatus({ state: "error", message: "The form couldn’t be sent. Check your connection and try again." });
    }
  }

  if (status.state === "sent") {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="rounded-[var(--radius-card)] border border-line bg-sage p-8 outline-none">
        <span className="flex size-11 items-center justify-center rounded-full bg-forest text-white">
          <CircleCheck className="size-5" aria-hidden />
        </span>
        <p className="mt-5 font-display text-d3 text-ink">{sentTitle}</p>
        <p className="mt-3 text-muted">{sentText}</p>
        <button type="button" onClick={() => setStatus({ state: "idle" })} className="text-link mt-6 underline underline-offset-4">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-6" encType="multipart/form-data">
      {fields.map((f) => (
        <Field key={f.name} field={f} error={errors[f.name]} defaultValue={defaults[f.name]} />
      ))}

      {/* Honeypot: hidden from people, often filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:col-span-6">
        <button type="submit" className="btn btn-primary w-full disabled:opacity-60 sm:w-auto" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending…" : submitLabel}
        </button>
        {status.state === "error" && (
          <p role="alert" className="field-error mt-0">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}

function Field({ field: f, error, defaultValue }: { field: FieldDef; error?: string; defaultValue?: string }) {
  const id = `f-${f.name}`;
  const describedBy = [f.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name: f.name,
    required: f.required,
    autoComplete: f.autoComplete,
    placeholder: f.placeholder,
    defaultValue,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: "field",
  } as const;

  return (
    <div className={`col-span-full ${spanClass[f.span ?? 6]}`}>
      <label htmlFor={id} className="field-label">
        {f.label}
        {!f.required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {f.type === "textarea" ? (
        <textarea {...common} rows={5} className="field min-h-36 resize-y" />
      ) : f.type === "file" ? (
        <input
          {...common}
          type="file"
          accept={f.accept}
          className="field cursor-pointer py-2.5 file:mr-4 file:rounded-md file:border-0 file:bg-sage file:px-4 file:py-2 file:font-semibold file:text-ink"
        />
      ) : (
        <input {...common} type={f.type ?? "text"} inputMode={f.inputMode} pattern={f.pattern} min={f.min} />
      )}
      {f.hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {f.hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
