"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type SubmitEvent,
} from "react";
import type { ActionResult } from "@/lib/admin/types";

/**
 * Runs a server action and keeps its answer. A plain `<form action>` empties the
 * fields when the action returns, even when it returns errors, so forms submit
 * through here. The first field that failed gets the focus.
 */
export function useServerForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();

  // the page is hidden, not unmounted, when the admin leaves: clear it
  useLayoutEffect(() => {
    const form = formRef.current;
    return () => {
      form?.reset();
      setResult(undefined);
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    const first = Object.keys(result.errors ?? {})[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else {
      statusRef.current?.focus();
    }
  }, [result]);

  function run(action: () => Promise<ActionResult | undefined>) {
    if (pending) return;
    setResult(undefined);
    startTransition(async () => {
      // an action that redirects sends nothing back
      const next = await action();
      startTransition(() => setResult(next));
    });
  }

  function submit(
    action: (data: FormData) => Promise<ActionResult | undefined>,
  ) {
    return (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      run(() => action(data));
    };
  }

  return { formRef, statusRef, result, pending, run, submit };
}
