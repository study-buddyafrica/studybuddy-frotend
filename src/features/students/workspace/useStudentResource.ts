"use client";

import { useCallback, useEffect, useState } from "react";

export interface ResourceState<T> {
  data: T | null;
  loading: boolean;
  error: unknown;
  status: number | undefined;
  reload: () => void;
  setData: (next: T | null) => void;
}

/**
 * Minimal fetch-on-mount hook. Reload preserves current data while refetching,
 * so screens can refresh after mutations without flashing empty states.
 */
export function useStudentResource<T>(
  loader: () => Promise<T>,
  deps: unknown[] = [],
  enabled: boolean = true,
): ResourceState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<unknown>(null);
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setStatus(undefined);
    loader()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          setError(err);
          setStatus(err?.status);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, enabled]);

  return { data, loading, error, status, reload, setData };
}
