"use client"

import { Field } from "@base-ui/react/field"
import { ChevronDown, CircleAlert } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** 48px tall, 16px text (so phones never zoom on focus), a 3:1 edge. */
const controlClass =
  "h-12 w-full rounded-lg border border-input bg-raised px-3.5 text-body text-foreground transition-[border-color,box-shadow] duration-[140ms] ease-ui placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:border-2 aria-invalid:border-destructive"

type FieldShellProps = {
  /** Always visible. A placeholder never stands in for it. */
  label: string
  description?: ReactNode
  /** Say which field failed and what to type. Set it on submit, not while typing. */
  error?: string
  className?: string
}

function FieldShell({
  label,
  description,
  error,
  className,
  children,
}: FieldShellProps & { children: ReactNode }) {
  return (
    <Field.Root
      invalid={Boolean(error)}
      className={cn("grid content-start gap-2", className)}
    >
      <Field.Label className="text-small font-medium">{label}</Field.Label>
      {children}
      {description ? (
        <Field.Description className="text-small text-muted-foreground">
          {description}
        </Field.Description>
      ) : null}
      {error ? (
        <Field.Error
          match
          className="flex items-start gap-2 text-small font-medium text-destructive"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  )
}

function TextField({
  label,
  description,
  error,
  className,
  ...props
}: FieldShellProps & Omit<ComponentProps<typeof Field.Control>, "className">) {
  return (
    <FieldShell {...{ label, description, error, className }}>
      <Field.Control className={controlClass} {...props} />
    </FieldShell>
  )
}

/** The native select: the platform picker is the best one on a phone. */
function SelectField({
  label,
  description,
  error,
  className,
  children,
  ...props
}: FieldShellProps & Omit<ComponentProps<"select">, "className">) {
  return (
    <FieldShell {...{ label, description, error, className }}>
      <span className="relative">
        <Field.Control
          render={<select {...props}>{children}</select>}
          className={cn(controlClass, "appearance-none pr-11")}
        />
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
        />
      </span>
    </FieldShell>
  )
}

function TextAreaField({
  label,
  description,
  error,
  className,
  rows = 5,
  ...props
}: FieldShellProps & Omit<ComponentProps<"textarea">, "className">) {
  return (
    <FieldShell {...{ label, description, error, className }}>
      <Field.Control
        render={<textarea rows={rows} {...props} />}
        className={cn(controlClass, "h-auto min-h-32 py-3")}
      />
    </FieldShell>
  )
}

export { TextField, SelectField, TextAreaField, controlClass }
