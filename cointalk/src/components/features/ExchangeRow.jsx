// components/ExchangeRow.jsx
function ExchangeRow({ exchange, rank}) {
  return (
    <li className="flex items-center gap-3 px-6 py-2">
      <span className="w-6 text-sm text-white">{rank}.</span>
      <img src={exchange.image} alt="" className="h-7 w-7 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-white">{exchange.name}</p>
        <p className="text-xs text-white/60">{exchange.country || "N/A"}</p>
      </div>
      <div className="w-24 text-right text-sm text-white">
        {exchange.trade_volume_24h_btc
          ? `${Math.round(exchange.trade_volume_24h_btc).toLocaleString()} BTC`
          : "N/A"}
      </div>
      <div className="w-12 text-right text-sm text-white/60">
        {exchange.trust_score ?? "-"}/10
      </div>
    </li>
  );
}
export default ExchangeRow;