/*import { useState, useEffect, useCallback } from "react";

const API_URL = "https://api.coingecko.com/api/v3/coins/markets";

function useCoins(currency) {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `${API_URL}?vs_currency=${currency}&order=market_cap_desc&per_page=100&page=1`,
          { signal: controller.signal }
        );

        if (res.status === 429) {
          throw new Error("Too many requests. Wait a minute and try again.");
        }
        if (!res.ok) {
          throw new Error(`The request failed (error ${res.status}).`);
        }

        const data = await res.json();
        setCoins(data);
        setLastUpdated(new Date());
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.name === "TypeError") {
          setError("Network error. Please check your internet connection.");
        } else {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [currency, reloadKey]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { coins, loading, error, lastUpdated, refetch };
}

export default useCoins; */

import { useState, useEffect, useCallback } from "react";

const BASE_URL = "https://api.coingecko.com/api/v3";
const API_KEY = import.meta.env.VITE_COINGECKO_KEY; // optional free Demo key

// ---------- Request layer: cache + in-flight dedupe + real error reasons ----------

const TTL = 2 * 60 * 1000; // cache successful responses for 2 minutes
const cache = new Map(); // url -> { data, time }
const inflight = new Map(); // url -> Promise (shared by identical concurrent calls)

function abortError() {
  return new DOMException("Aborted", "AbortError");
}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const t = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(t);
        reject(abortError());
      },
      { once: true }
    );
  });

async function fetchJson(url) {
  // No abort signal here on purpose: this promise can be shared by several
  // callers (e.g. React StrictMode runs effects twice in dev), so one caller
  // aborting must not cancel the request for the others.
  const res = await fetch(url, {
    headers: API_KEY ? { "x-cg-demo-api-key": API_KEY } : {},
  });

  if (!res.ok) {
    let body = null;
    try {
      body = await res.json();
    } catch {
      /* body wasn't JSON */
    }
    const code = body?.status?.error_code ?? body?.error?.status?.error_code;
    const msg = body?.status?.error_message ?? body?.error;
    console.error("CoinGecko error", res.status, code, msg);

    if (res.status === 429) {
      const e = new Error("Too many requests. Wait a minute and try again.");
      e.status = 429; // lets withRetry recognize it
      throw e;
    }
    if (code === 10005) {
      throw new Error("This endpoint isn't available on your plan.");
    }
    if (code === 10010 || code === 10011) {
      throw new Error("API key doesn't match the host URL.");
    }
    if (code === 10002) {
      throw new Error("API key is missing or not being sent.");
    }
    throw new Error(`The request failed (error ${res.status}).`);
  }

  return res.json();
}

async function request(path, params = {}, signal) {
  if (signal?.aborted) throw abortError();

  const qs = new URLSearchParams(params).toString();
  const url = `${BASE_URL}${path}${qs ? `?${qs}` : ""}`;

  const hit = cache.get(url);
  if (hit && Date.now() - hit.time < TTL) return hit.data;

  let promise = inflight.get(url);
  if (!promise) {
    promise = fetchJson(url)
      .then((data) => {
        cache.set(url, { data, time: Date.now() }); // only successes are cached
        return data;
      })
      .finally(() => inflight.delete(url));
    inflight.set(url, promise);
  }

  try {
    const data = await promise;
    if (signal?.aborted) throw abortError();
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw err;
    // Show slightly old data rather than an error, if we have any.
    if (hit) {
      console.warn("Using stale cache for", path, err.message);
      return hit.data;
    }
    throw err;
  }
}

// Retry only on 429, with growing waits (5s, 10s), then give up.
async function withRetry(fn, signal, retries = 2) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (err.name === "AbortError" || err.status !== 429 || attempt >= retries) {
        throw err;
      }
      await sleep(5000 * (attempt + 1), signal);
    }
  }
}

// ---------- Loaders: one per tab. Keys must match NAV_ITEMS in Header. ----------

const LOADERS = {
  Cryptocurrencies: (currency, signal) =>
    withRetry(
      () =>
        request(
          "/coins/markets",
          { vs_currency: currency, order: "market_cap_desc", per_page: 100, page: 1 },
          signal
        ),
      signal
    ),

  RWA: (currency, signal) =>
    withRetry(
      () =>
        request(
          "/coins/markets",
          {
            vs_currency: currency,
            category: "real-world-assets-rwa",
            order: "market_cap_desc",
            per_page: 100,
            page: 1,
          },
          signal
        ),
      signal
    ),

  Exchanges: (_currency, signal) =>
    withRetry(
      () => request("/exchanges", { per_page: 100, page: 1 }, signal),
      signal
    ),

  // Sequential and spaced out, so we never send a burst of 10+ calls at once.
  NFT: async (_currency, signal) => {
    const list = await withRetry(
      () =>
        request(
          "/nfts/list",
          { order: "h24_volume_usd_desc", per_page: 10, page: 1 },
          signal
        ),
      signal
    );

    const results = [];
    let lastError = null;

    for (const n of list) {
      try {
        const detail = await withRetry(
          () => request(`/nfts/${n.id}`, {}, signal),
          signal
        );
        results.push(detail);
      } catch (err) {
        if (err.name === "AbortError") throw err;
        lastError = err;
        console.warn("Skipped NFT", n.id, err.message);
      }
      await sleep(1000, signal); // about 1 request per second
    }

    // If every detail call failed, surface the real reason instead of an empty tab.
    if (results.length === 0 && lastError) throw lastError;

    // Flag partial results so the UI can show a notice
    results.skipped = list.length - results.length;
    return results;
  },
};

// ---------- Hook ----------

let lastRefetch = 0;
const REFETCH_COOLDOWN = 15 * 1000; // ignore refresh clicks within 15s

function useCoins(tab = "Cryptocurrencies", currency = "usd") {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedTab, setLoadedTab] = useState(tab);

  useEffect(() => {
    const loader = LOADERS[tab];
    if (!loader) {
      setCoins([]);
      setError(null);
      setLoading(false);
      setLoadedTab(tab);
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setLoadedTab(tab);
      setError(null);
      setCoins([]);

      try {
        const result = await loader(currency, controller.signal);
        setCoins(result);
        setLastUpdated(new Date());
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.name === "TypeError") {
          setError("Network error. Please check your internet connection.");
        } else {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [tab, currency, reloadKey]);

  const refetch = useCallback(() => {
    const now = Date.now();
    if (now - lastRefetch < REFETCH_COOLDOWN) return;
    lastRefetch = now;
    // Expire entries instead of deleting them: the next load fetches fresh
    // data, but the old copy stays available as a fallback if the call fails.
    for (const entry of cache.values()) entry.time = 0;
    setReloadKey((k) => k + 1);
  }, []);

  // While the tab has just changed, the data in state still belongs to the
  // previous tab. Hide it so a row component never receives the wrong shape.
  const stale = loadedTab !== tab;

  return {
    coins: stale ? [] : coins,
    loading: stale || loading,
    error: stale ? null : error,
    lastUpdated,
    refetch,
  };
}

export default useCoins;