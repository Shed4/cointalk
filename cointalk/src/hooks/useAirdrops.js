import { useState, useEffect, useCallback } from "react";

export default function useAirdrops(enabled = true) {
  const [airdrops, setAirdrops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
     // const res = await fetch("/api/airdrops", { signal });
      const res = await fetch("/airdrops.json", { signal });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setAirdrops(await res.json());
      setLastUpdated(new Date());
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [enabled, load]);

  return { airdrops, loading, error, lastUpdated, refetch: () => load() };
}