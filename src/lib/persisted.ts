"use client";

import { useSyncExternalStore } from "react";

/**
 * A value kept in localStorage and shared by every component that reads it.
 * The server, and the first render in the browser, see `initial`.
 * This stands in for a backend: anyone can edit it, so trust nothing in it.
 */
export function createPersistedStore<T>(
  key: string,
  initial: T,
  isValid: (value: unknown) => boolean,
) {
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  function get(): T {
    if (cache !== undefined) return cache;
    cache = initial;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) cache = parsed as T;
      }
    } catch {
      // blocked storage or broken JSON: carry on with the initial value
    }
    return cache;
  }

  function set(next: T | ((current: T) => T)) {
    cache = typeof next === "function" ? (next as (c: T) => T)(get()) : next;
    try {
      window.localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      // full or blocked storage: the value still holds until a reload
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      cache = undefined;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  // Keep this outside the hook. Written inline, the React Compiler lifted it to
  // module level, where `initial` does not exist.
  function getInitial() {
    return initial;
  }

  const useValue = () => useSyncExternalStore(subscribe, get, getInitial);

  return { get, set, useValue };
}

const never = () => () => {};

/** False until the browser has taken over, so storage has not been read yet. */
export function useHydrated() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
