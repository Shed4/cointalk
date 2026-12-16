/*import { useEffect, useState } from "react";

const day = (ms) => new Date(ms).toISOString().slice(0, 10);

function fngColor(v) {
  if (v < 25) return "#ef4444";
  if (v < 45) return "#f97316";
  if (v < 55) return "#eab308";
  if (v < 75) return "#84cc16";
  return "#22c55e";
}

function TrendChart({ data }) {
  const W = 600, H = 260, L = 48, R = 32, T = 16, B = 28;

  const prices = data.map((d) => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const pad = (max - min) * 0.1 || 1;
  const lo = min - pad;
  const hi = max + pad;

  const x = (i) => L + (i / (data.length - 1)) * (W - L - R);
  const yPrice = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const yFng = (v) => T + (1 - v / 100) * (H - T - B);

  const pricePath = data
    .map((d, i) => `${i ? "L" : "M"}${x(i)},${yPrice(d.price)}`)
    .join(" ");
  const areaPath = `${pricePath} L${x(data.length - 1)},${H - B} L${x(0)},${H - B} Z`;

  let started = false;
  const fngPath = data
    .map((d, i) => {
      if (d.fng == null) {
        started = false;
        return "";
      }
      const cmd = started ? "L" : "M";
      started = true;
      return `${cmd}${x(i)},${yFng(d.fng)}`;
    })
    .join(" ");

  const priceTicks = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  const mid = Math.floor(data.length / 2);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img">
      {/* grid + left (price) axis }
      {priceTicks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={yPrice(v)} y2={yPrice(v)} stroke="#292524" />
          <text x={L - 6} y={yPrice(v) + 4} textAnchor="end" fontSize="11" fill="#78716c">
            ${(v / 1000).toFixed(0)}k
          </text>
        </g>
      ))}

      {/* right (fear & greed) axis }
      {[0, 50, 100].map((v) => (
        <text key={v} x={W - R + 6} y={yFng(v) + 4} fontSize="11" fill="#78716c">
          {v}
        </text>
      ))}

      {/* x labels }
      {[0, mid, data.length - 1].map((i, n) => (
        <text
          key={i}
          x={x(i)}
          y={H - 8}
          fontSize="11"
          fill="#78716c"
          textAnchor={n === 0 ? "start" : n === 2 ? "end" : "middle"}
        >
          {data[i].date.slice(5)}
        </text>
      ))}

      <path d={areaPath} fill="#f7931a" fillOpacity="0.15" />
      <path d={pricePath} fill="none" stroke="#f7931a" strokeWidth="2" />
      <path d={fngPath} fill="none" stroke="#a78bfa" strokeWidth="2" />
    </svg>
  );
}

function TrendPanel({ days = 30 }) {
  const [data, setData] = useState([]);
  const [today, setToday] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [mkt, fng] = await Promise.all([
          fetch(
            `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=${days}&interval=daily`
          ).then((r) => r.json()),
          fetch(`https://api.alternative.me/fng/?limit=${days}`).then((r) =>
            r.json()
          ),
        ]);

        const fngByDay = {};
        fng.data.forEach((d) => {
          fngByDay[day(Number(d.timestamp) * 1000)] = Number(d.value);
        });

        setData(
          mkt.prices.map(([ts, price]) => ({
            date: day(ts),
            price: Math.round(price),
            fng: fngByDay[day(ts)] ?? null,
          }))
        );
        setToday({
          value: Number(fng.data[0].value),
          label: fng.data[0].value_classification,
        });
      } catch {
        setError(true);
      }
    }
    load();
  }, [days]);

  if (error)
    return <p className="text-sm text-stone-500">Couldn't load market data.</p>;
  if (!data.length) return <p className="text-sm text-stone-500">Loading…</p>;
return (
  <div className="flex w-full flex-col gap-[clamp(0.75rem,2vw,1rem)]">
    {/* Trend chart (always on top) }
    <div className="rounded-xl border border-stone-800 p-[clamp(0.75rem,2.5vw,1rem)]">
      <h2 className="mb-1 text-[clamp(0.75rem,2.2vw,0.875rem)] font-semibold text-white">
        Market trend, last {days} days
      </h2>
      <div className="mb-2 flex gap-4 text-[clamp(0.65rem,1.9vw,0.75rem)] text-stone-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#f7931a]" /> BTC price
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 bg-[#a78bfa]" /> Fear and greed
        </span>
      </div>
      <TrendChart data={data} />
    </div>

    {/* Fear and greed index (always below the chart) *}
    <div className="rounded-xl border border-stone-800 p-[clamp(0.75rem,2.5vw,1rem)]">
      <h2 className="text-[clamp(0.75rem,2.2vw,0.875rem)] font-semibold text-white">
        Fear and greed today
      </h2>
      <p
        className="mt-2 text-[clamp(2rem,7vw,3rem)] font-semibold tabular-nums leading-none"
        style={{ color: fngColor(today.value) }}
      >
        {today.value}
      </p>
      <p className="mt-1 text-[clamp(0.75rem,2.2vw,0.875rem)] text-stone-400">
        {today.label}
      </p>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-800">
        <div
          className="h-full rounded-full"
          style={{ width: `${today.value}%`, background: fngColor(today.value) }}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-stone-500">
        <span>Fear</span>
        <span>Greed</span>
      </div>
      <p className="mt-2 text-xs text-stone-600">Source: Alternative.me</p>
    </div>
  </div>
);
 
}

export default TrendPanel; */

import { useCallback, useEffect, useState } from "react";

const BINANCE = "https://data-api.binance.vision";
const BINANCE_WS = "wss://data-stream.binance.vision/ws/btcusdt@ticker";
const COINBASE = "https://api.exchange.coinbase.com";

const usd = (v, d = 0) =>
  "$" + v.toLocaleString(undefined, { maximumFractionDigits: d });

function fngColor(v) {
  if (v < 25) return "#ef4444";
  if (v < 45) return "#f97316";
  if (v < 55) return "#eab308";
  if (v < 75) return "#84cc16";
  return "#22c55e";
}

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

// Try each source in order; return the first one that works
async function firstOf(...fns) {
  let last;
  for (const fn of fns) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      console.warn("source failed, trying next:", e.message);
    }
  }
  throw last;
}

/* ---------- data sources ---------- */

const candlesBinance = async () => {
  const rows = await getJson(
    `${BINANCE}/api/v3/klines?symbol=BTCUSDT&interval=15m&limit=96`
  );
  return rows.map((k) => ({ t: k[0], price: Number(k[4]) }));
};

const candlesCoinbase = async () => {
  const rows = await getJson(
    `${COINBASE}/products/BTC-USD/candles?granularity=900`
  );
  // [time, low, high, open, close, volume], newest first
  return rows
    .slice(0, 96)
    .reverse()
    .map((k) => ({ t: k[0] * 1000, price: Number(k[4]) }));
};

const tickBinance = async () => {
  const m = await getJson(`${BINANCE}/api/v3/ticker/24hr?symbol=BTCUSDT`);
  return {
    price: Number(m.lastPrice),
    change: Number(m.priceChangePercent),
    high: Number(m.highPrice),
    low: Number(m.lowPrice),
    volume: Number(m.volume),
  };
};

const tickCoinbase = async () => {
  const m = await getJson(`${COINBASE}/products/BTC-USD/stats`);
  const last = Number(m.last);
  const open = Number(m.open);
  return {
    price: last,
    change: open ? ((last - open) / open) * 100 : 0,
    high: Number(m.high),
    low: Number(m.low),
    volume: Number(m.volume),
  };
};

/* ---------- hook ---------- */

function useLiveBtc() {
  const [candles, setCandles] = useState([]);
  const [tick, setTick] = useState(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0); // bump to retry

  const retry = useCallback(() => {
    setError(false);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let ws;
    let wsTimer;
    let wsOpen = false;

    async function loadCandles() {
      try {
        const rows = await firstOf(candlesBinance, candlesCoinbase);
        if (cancelled) return;
        setCandles(rows);
        setError(false);
      } catch (e) {
        console.error("candles failed", e);
        if (!cancelled) setError(true);
      }
    }

    // REST price fallback, skipped while the WebSocket is delivering
    async function loadTicker() {
      if (wsOpen) return;
      try {
        const t = await firstOf(tickBinance, tickCoinbase);
        if (!cancelled && !wsOpen) setTick(t);
      } catch (e) {
        console.error("ticker failed", e);
      }
    }

    function connect() {
      if (cancelled) return;
      try {
        ws = new WebSocket(BINANCE_WS);
      } catch {
        wsTimer = setTimeout(connect, 15000);
        return;
      }
      ws.onmessage = (e) => {
        try {
          const m = JSON.parse(e.data);
          wsOpen = true;
          setLive(true);
          setTick({
            price: Number(m.c),
            change: Number(m.P),
            high: Number(m.h),
            low: Number(m.l),
            volume: Number(m.v),
          });
        } catch {
          /* ignore malformed frame */
        }
      };
      ws.onerror = () => ws.close();
      ws.onclose = () => {
        wsOpen = false;
        setLive(false);
        if (!cancelled) wsTimer = setTimeout(connect, 10000);
      };
    }

    loadCandles();
    loadTicker();
    connect();
    const candleTimer = setInterval(loadCandles, 60000);
    const tickerTimer = setInterval(loadTicker, 5000);

    return () => {
      cancelled = true;
      clearInterval(candleTimer);
      clearInterval(tickerTimer);
      clearTimeout(wsTimer);
      if (ws) {
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
      }
    };
  }, [attempt]);

  return { candles, tick, live, error, retry };
}

/* ---------- chart ---------- */

function LiveChart({ data, up }) {
  const W = 600, H = 240, L = 64, R = 12, T = 12, B = 26;
  const color = up ? "#22c55e" : "#ef4444";

  const prices = data.map((d) => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const pad = (max - min) * 0.1 || 1;
  const lo = min - pad;
  const hi = max + pad;

  const x = (i) => L + (i / Math.max(data.length - 1, 1)) * (W - L - R);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);

  const line = data
    .map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.price)}`)
    .join(" ");
  const area = `${line} L${x(data.length - 1)},${H - B} L${x(0)},${H - B} Z`;

  const ticks = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  const labelIdx = [...new Set([0, Math.floor(data.length / 2), data.length - 1])];
  const time = (ms) =>
    new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const last = data[data.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#292524" />
          <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#78716c">
            {usd(v)}
          </text>
        </g>
      ))}

      {labelIdx.map((i, n) => (
        <text
          key={i}
          x={x(i)}
          y={H - 8}
          fontSize="11"
          fill="#78716c"
          textAnchor={
            n === 0 ? "start" : n === labelIdx.length - 1 ? "end" : "middle"
          }
        >
          {time(data[i].t)}
        </text>
      ))}

      <path d={area} fill={color} fillOpacity="0.15" />
      <path d={line} fill="none" stroke={color} strokeWidth="2" />
      <circle cx={x(data.length - 1)} cy={y(last.price)} r="4" fill={color} />
    </svg>
  );
}

/* ---------- panel ---------- */

function TrendPanel() {
  const { candles, tick, live, error, retry } = useLiveBtc();
  const [fng, setFng] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const j = await getJson("https://api.alternative.me/fng/?limit=1");
        if (!cancelled) {
          setFng({
            value: Number(j.data[0].value),
            label: j.data[0].value_classification,
          });
        }
      } catch {
        /* optional card: simply not shown if it fails */
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!candles.length) {
    if (error) {
      return (
        <div className="text-sm text-stone-500">
          <p>Couldn't load market data.</p>
          <button onClick={retry} className="mt-2 text-white underline">
            Try again
          </button>
        </div>
      );
    }
    return <p className="text-sm text-stone-500">Loading…</p>;
  }

  // If no live price has arrived yet, fall back to the latest candle
  const latest = candles[candles.length - 1].price;
  const first = candles[0].price;
  const t = tick ?? {
    price: latest,
    change: first ? ((latest - first) / first) * 100 : 0,
    high: Math.max(...candles.map((c) => c.price)),
    low: Math.min(...candles.map((c) => c.price)),
    volume: null,
  };

  // Chart = 15m closes, with the newest point following the live price
  const series = [...candles.slice(0, -1), { ...candles[candles.length - 1], price: t.price }];
  const up = t.change >= 0;

  return (
    <div className="flex w-full flex-col gap-[clamp(0.75rem,2vw,1rem)]">
      {/* Live BTC movement */}
      <div className="rounded-xl border border-stone-800 p-[clamp(0.75rem,2.5vw,1rem)]">
        <div className="flex items-center justify-between">
          <h2 className="text-[clamp(0.75rem,2.2vw,0.875rem)] font-semibold text-white">
            Bitcoin, live
          </h2>
          <span className="flex items-center gap-1.5 text-xs text-stone-400">
            <span
              className={`h-2 w-2 rounded-full ${
                live ? "animate-pulse bg-green-500" : "bg-stone-600"
              }`}
            />
            {live ? "Live" : "Updating every 5s"}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-3">
          <p className="text-[clamp(1.5rem,6vw,2.25rem)] font-semibold tabular-nums leading-none text-white">
            {usd(t.price, 2)}
          </p>
          <p className={`text-sm font-medium ${up ? "text-green-400" : "text-red-400"}`}>
            {up ? "▲" : "▼"} {Math.abs(t.change).toFixed(2)}% (24h)
          </p>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="text-stone-500">24h high</p>
            <p className="tabular-nums text-white">{usd(t.high)}</p>
          </div>
          <div>
            <p className="text-stone-500">24h low</p>
            <p className="tabular-nums text-white">{usd(t.low)}</p>
          </div>
          <div>
            <p className="text-stone-500">24h volume</p>
            <p className="tabular-nums text-white">
              {t.volume != null
                ? `${t.volume.toLocaleString(undefined, { maximumFractionDigits: 0 })} BTC`
                : "—"}
            </p>
          </div>
        </div>

        <div className="mt-3">
          <LiveChart data={series} up={up} />
        </div>
        <p className="mt-1 text-xs text-stone-600">
          Last 24 hours, 15-minute steps. Source: Binance / Coinbase
        </p>
      </div>

      {/* Fear and greed */}
      {fng && (
        <div className="rounded-xl border border-stone-800 p-[clamp(0.75rem,2.5vw,1rem)]">
          <h2 className="text-[clamp(0.75rem,2.2vw,0.875rem)] font-semibold text-white">
            Fear and greed today
          </h2>
          <p
            className="mt-2 text-[clamp(2rem,7vw,3rem)] font-semibold tabular-nums leading-none"
            style={{ color: fngColor(fng.value) }}
          >
            {fng.value}
          </p>
          <p className="mt-1 text-[clamp(0.75rem,2.2vw,0.875rem)] text-stone-400">
            {fng.label}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-800">
            <div
              className="h-full rounded-full"
              style={{ width: `${fng.value}%`, background: fngColor(fng.value) }}
            />
          </div>
          <div className="mt-1 flex justify-between text-xs text-stone-500">
            <span>Fear</span>
            <span>Greed</span>
          </div>
          <p className="mt-2 text-xs text-stone-600">Source: Alternative.me</p>
        </div>
      )}
    </div>
  );
}

export default TrendPanel;