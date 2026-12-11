// components/NftRow.jsx
function NftRow({ nft, rank }) {
  const floor = nft.floor_price?.usd;
  const change = nft.floor_price_24h_percentage_change?.usd;

  return (
    <li className="flex items-center gap-3 px-6 py-2">
      <span className="w-6 text-sm text-white">{rank}.</span>
      <img src={nft.image?.small} alt="" className="h-7 w-7 rounded-lg" />
      <p className="min-w-0 flex-1 truncate font-semibold text-white">
        {nft.name}
      </p>
      <span className="w-28 text-right text-sm text-white tabular-nums">
        {floor != null ? `$${floor.toLocaleString()}` : "N/A"}
      </span>
      <span
        className={`w-16 text-right text-sm tabular-nums ${
          change >= 0 ? "text-green-400" : "text-red-400"
        }`}
      >
        {change != null ? `${change.toFixed(1)}%` : "-"}
      </span>
    </li>
  );
}
export default NftRow;