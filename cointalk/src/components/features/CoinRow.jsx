/*function formatPrice(value, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}

function CoinRow({ coin, currency }) {
  const change = coin.price_change_percentage_24h;
  const hasChange = change !== null && change !== undefined;
  const isUp = hasChange && change >= 0;

  return (
    <li className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5 last:border-b-0">
      <div className="flex items-center gap-3">
        {coin.image && (
          <img
            src={coin.image}
            alt=""
            loading="lazy"
            className="h-8 w-8 rounded-full"
          />
        )}
        <div className="flex flex-col">
          <span className="font-semibold">{coin.symbol.toUpperCase()}</span>
          <span className="text-sm text-stone-500">{coin.name}</span>
        </div>
      </div>

      <div className="flex flex-col items-end">
        <span className="font-semibold">
          {formatPrice(coin.current_price, currency)}
        </span>
        {hasChange && (
          <span
            className={`text-sm ${isUp ? "text-green-700" : "text-red-700"}`}
          >
            {isUp ? "+" : ""}
            {change.toFixed(1)}%
          </span>
        )}
      </div>
    </li>
  );
}

export default CoinRow;*/

import Badge from "../ui/Badge";

function formatPrice(value, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}

function formatMarketCap(value, currency, digits = 2) {
  if (value === null || value === undefined) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    notation: "compact",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function CoinRow({ coin, currency, rank }) {
  const change = coin.price_change_percentage_24h;
  const hasChange = change !== null && change !== undefined;
  const isUp = hasChange && change >= 0;

  return (
    <li className="flex w-full items-center gap-3 px-3 py-4 sm:gap-4 sm:px-4 sm:py-3.5 lg:gap-6">
      {/* Rank */}
      <span className="w-6 shrink-0 text-right text-xs tabular-nums text-white sm:w-8 sm:text-sm">
        {rank}.
      </span>

      {/* Logo + symbol/name: takes the leftover space */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        {coin.image && (
          <img
            src={coin.image}
            alt=""
            loading="lazy"
            className="h-7 w-7 shrink-0 rounded-full object-cover sm:h-8 sm:w-8"
          />
        )}
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-white sm:text-base">
              {coin.symbol.toUpperCase()}
            </span>

            {/* red/green indicator: phones only */}
            {hasChange && (
              <span
                className={`flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs font-medium tabular-nums sm:hidden ${
                  isUp ? "text-green-400" : "text-red-400"
                }`}
              >
                <span aria-hidden="true">{isUp ? "▲" : "▼"}</span>
                {Math.abs(change).toFixed(1)}%
              </span>
            )}
          </div>

          <span className="break-words text-xs leading-tight text-stone-500 sm:truncate sm:text-sm">
            {coin.name}
          </span>
        </div>
      </div>

      {/* Phones: price on top, market cap (number only) underneath */}
      <div className="shrink-0 text-right sm:w-28 lg:w-32">
        <span className="block whitespace-nowrap text-sm font-semibold tabular-nums text-white sm:text-base">
          {formatPrice(coin.current_price, currency)}
        </span>
        <span className="mt-0.5 block whitespace-nowrap text-xs tabular-nums text-stone-500 md:hidden">
          {formatMarketCap(coin.market_cap, currency, 1)}
        </span>
      </div>

      {/* 24h change badge: from 640px up */}
      <div className="hidden w-16 shrink-0 justify-start sm:flex">
        {hasChange && (
          <Badge positive={isUp}>
            {isUp ? "+" : ""}
            {change.toFixed(1)}%
          </Badge>
        )}
      </div>

      {/* Market cap column: from 768px up */}
      <div className="hidden w-24 shrink-0 flex-col items-end gap-1 md:flex lg:w-28">
        <span className="font-semibold tabular-nums text-white">
          {formatMarketCap(coin.market_cap, currency)}
        </span>
        <span className="text-xs text-stone-500">Mkt Cap</span>
      </div>
    </li>
  );
}

export default CoinRow;