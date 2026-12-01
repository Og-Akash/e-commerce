"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { Modal } from "@/components/store/modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import type { ActionResult } from "@/lib/admin/types";
import type { Photo } from "@/data/store";
import {
  fileProblem,
  IMAGE_RULES,
  IMAGE_TYPES,
  sizeProblem,
  UNREADABLE,
} from "@/lib/images";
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

/** Uploads a picture and describes it. A saved record keeps its own until then. */
function ImageField({
  current,
  errors,
}: {
  current?: Photo;
  errors: Record<string, string>;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const [alt, setAlt] = useState(current?.alt ?? "");

  // the preview holds the file in memory until it is let go
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  // a form reset empties the file field, so the preview must follow it
  useLayoutEffect(
    () => () => {
      setPreview(undefined);
      setProblem(undefined);
      setAlt(current?.alt ?? "");
    },
    [current?.alt],
  );

  async function onChange() {
    const field = input.current!;
    const file = field.files?.[0];
    setPreview(undefined);
    setProblem(undefined);
    if (!file) return;
    // a file that breaks a rule is taken out, so it is never sent
    const refuse = (message: string) => {
      field.value = "";
      setProblem(message);
    };
    const wrong = fileProblem(file);
    if (wrong) return refuse(wrong);
    let bitmap: ImageBitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      return refuse(UNREADABLE);
    }
    const { width, height } = bitmap;
    bitmap.close();
    // another file may have been chosen while this one was being read
    if (field.files?.[0] !== file) return;
    const size = sizeProblem(width, height);
    if (size) return refuse(size);
    setPreview(URL.createObjectURL(file));
  }

  const message = problem ?? errors.image;
  const shown = preview ?? current?.src;
  return (
    <fieldset className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <legend className="sr-only">Picture</legend>
      <div className="relative aspect-[4/5] w-32 overflow-hidden rounded-2xl bg-surface">
        {shown ? (
          <Image
            src={shown}
            alt=""
            fill
            sizes="256px"
            unoptimized={Boolean(preview)}
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="grid content-start gap-6">
        <div className="grid gap-2">
          <label htmlFor={id} className="text-small font-medium">
            {current ? "New picture (optional)" : "Picture"}
          </label>
          <input
            ref={input}
            id={id}
            type="file"
            name="image"
            accept={IMAGE_TYPES.join(",")}
            onChange={onChange}
            aria-invalid={message ? true : undefined}
            aria-describedby={`${id}-rules${message ? ` ${id}-error` : ""}`}
            className="w-full rounded-lg border border-input bg-raised p-2 text-small file:mr-3 file:min-h-9 file:cursor-pointer file:rounded-lg file:border file:border-border-strong file:bg-background file:px-3 file:font-medium aria-invalid:border-2 aria-invalid:border-destructive"
          />
          <p id={`${id}-rules`} className="text-small text-muted-foreground">
            {IMAGE_RULES}
          </p>
          {message ? (
            <p
              id={`${id}-error`}
              role="alert"
              className="flex items-start gap-2 text-small font-medium text-destructive"
            >
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              {message}
            </p>
          ) : null}
        </div>
        <TextField
          label="Picture description"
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
  ImageField,
};
