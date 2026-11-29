"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useState, type ReactNode, type Ref } from "react";
import { Modal } from "@/components/store/modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import type { ActionResult } from "@/lib/admin/types";
import type { Photo } from "@/data/store";
import { cn } from "@/lib/utils";
import { useServerForm } from "./use-server-form";

/** What the server said: saved, refused, or fields to fix. */
function FormStatus({
  result,
  ref,
}: {
  result: ActionResult | undefined;
  ref?: Ref<HTMLDivElement>;
}) {
  const message =
    result?.message ?? (result?.errors ? "Fix the marked fields." : "");
  const Icon = result?.ok ? CircleCheck : CircleAlert;
  return (
    <div ref={ref} tabIndex={-1} role="status" className="empty:hidden">
      {message ? (
        <p
          className={cn(
            "flex items-start gap-2 font-medium",
            !result?.ok && "text-destructive",
          )}
        >
          <Icon aria-hidden className="mt-1 size-5 shrink-0" />
          {message}
        </p>
      ) : null}
    </div>
  );
}

/** The frame of every create and edit form. */
function RecordForm({
  action,
  submitLabel,
  cancelHref,
  revision,
  children,
}: {
  action: (data: FormData) => Promise<ActionResult | undefined>;
  submitLabel: string;
  cancelHref?: string;
  /** Changes when the saved record does, so the fields show what was saved. */
  revision?: string;
  children: (errors: Record<string, string>) => ReactNode;
}) {
  const { formRef, statusRef, result, pending, submit } = useServerForm();
  return (
    <form
      ref={formRef}
      method="post"
      noValidate
      onSubmit={submit(action)}
      className="grid max-w-3xl gap-8"
    >
      <div key={revision} className="grid gap-6">
        {children(result?.errors ?? {})}
      </div>
      <FormStatus result={result} ref={statusRef} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving" : submitLabel}
        </Button>
        {cancelHref ? (
          <Link
            href={cancelHref}
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Cancel
          </Link>
        ) : null}
      </div>
    </form>
  );
}

/** A button that asks first, then runs a server action. */
function ConfirmButton({
  label,
  title,
  description,
  keepLabel,
  variant = "destructive",
  disabled,
  onConfirm,
}: {
  label: string;
  title: string;
  description: string;
  keepLabel: string;
  variant?: "destructive" | "default" | "secondary";
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => () => setOpen(false), []);
  return (
    <>
      <Button variant={variant} disabled={disabled} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
      >
        <Button
          variant={variant === "destructive" ? "destructive" : "default"}
          size="lg"
          onClick={() => {
            setOpen(false);
            onConfirm();
          }}
        >
          {label}
        </Button>
        <Button variant="secondary" size="lg" onClick={() => setOpen(false)}>
          {keepLabel}
        </Button>
      </Modal>
    </>
  );
}

function DeleteRecord({
  action,
  noun,
  name,
}: {
  action: () => Promise<ActionResult | undefined>;
  noun: string;
  name: string;
}) {
  const { statusRef, result, pending, run } = useServerForm();
  return (
    <div className="grid max-w-3xl justify-items-start gap-3 border-t pt-6">
      <ConfirmButton
        label={`Delete ${noun}`}
        title={`Delete this ${noun}?`}
        description={`“${name}” will be deleted. This can’t be undone.`}
        keepLabel={`Keep ${noun}`}
        disabled={pending}
        onConfirm={() => run(action)}
      />
      <FormStatus result={result} ref={statusRef} />
    </div>
  );
}

function CheckboxField({
  label,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" className="size-5 accent-foreground" {...props} />
      {label}
    </label>
  );
}

/** Picks one of the photographs on file and describes it. */
function PhotoFields({
  photos,
  current,
  errors,
}: {
  photos: Photo[];
  current?: Photo;
  errors: Record<string, string>;
}) {
  const [src, setSrc] = useState(current?.src ?? "");
  const [alt, setAlt] = useState(current?.alt ?? "");
  // a form reset puts the select back, so the preview must follow it
  useLayoutEffect(
    () => () => {
      setSrc(current?.src ?? "");
      setAlt(current?.alt ?? "");
    },
    [current?.src, current?.alt],
  );
  return (
    <fieldset className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <legend className="sr-only">Photograph</legend>
      <div className="relative aspect-[4/5] w-32 overflow-hidden rounded-2xl bg-surface">
        {src ? (
          <Image src={src} alt="" fill sizes="256px" className="object-cover" />
        ) : null}
      </div>
      <div className="grid content-start gap-6">
        <SelectField
          label="Photograph"
          name="imageSrc"
          value={src}
          onChange={(event) => {
            setSrc(event.target.value);
            // start from the library's own description of the new picture
            setAlt(
              photos.find((p) => p.src === event.target.value)?.alt ?? "",
            );
          }}
          description="Uploading arrives with file storage."
          error={errors.imageSrc}
        >
          <option value="">Choose a photograph</option>
          {photos.map((photo) => (
            <option key={photo.src} value={photo.src}>
              {photo.alt}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Photo description"
          name="imageAlt"
          value={alt}
          onChange={(event) => setAlt(event.target.value)}
          description="Say what the picture shows. Screen readers read this."
          error={errors.imageAlt}
        />
      </div>
    </fieldset>
  );
}

export {
  FormStatus,
  RecordForm,
  ConfirmButton,
  DeleteRecord,
  CheckboxField,
  PhotoFields,
};
