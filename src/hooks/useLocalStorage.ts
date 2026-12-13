import { useEffect } from 'react';

export function readStorage<T>(key: string, fallback: T, parse: (value: unknown) => T | null): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return parse(parsed) ?? fallback;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, value: T): void {
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the app keeps working with in-memory state.
    }
  }, [key, value]);
}
