/*import CoinRow from "./CoinRow";

function CoinList({ coins, currency, query }) {
  if (coins.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 text-center">
        <p className="font-medium">No coins found</p>
        <p className="mt-1 text-sm text-stone-500">
          {query
            ? `Nothing matches "${query}". Try a different name or symbol.`
            : "There are no coins to show right now."}
        </p>
      </div>
    );
  }

  return (
    <ul className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      {coins.map((coin) => (
        <CoinRow key={coin.id} coin={coin} currency={currency} />
      ))}
    </ul>
  );
}

export default CoinList;

import Card from "../ui/Card";
import CoinRow from "./CoinRow";

function CoinList({ coins, currency, query }) {
  if (coins.length === 0) {
    return (
      <Card className="p-6 text-center ">
        <p className="font-medium">No coins found</p>
        <p className="mt-1 text-sm text-stone-500">
          {query
            ? `Nothing matches "${query}". Try a different name or symbol.`
            : "There are no coins to show right now."}
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <ul>
        {coins.map((coin) => (
          <CoinRow key={coin.id} coin={coin} currency={currency} />
        ))}
      </ul>
    </Card>
  );
}

export default CoinList;  

// components/CoinList.jsx
import CoinRow from "./CoinRow"; // your existing row
import ExchangeRow from "./ExchangeRow";
import NftRow from "./NftRow";
import TrendPanel from "./TrendPanel"

function CoinList({ coins, loading, error, activeTab, currency, onRetry }) {
  if (loading) {
    return <p className="px-6 py-8 text-center text-white/60">Loading…</p>;
  }

  if (error) {
    return (
      <div className="px-6 py-8 text-center">
        <p className="text-red-400">{error}</p>
        <button onClick={onRetry} className="mt-3 text-sm text-white underline">
          Try again
        </button>
      </div>
    );
  }

  if (activeTab === "Airdrop") {
    return <p className="px-6 py-8 text-center text-white/60">Coming soon</p>;
  }

  if (coins.length === 0) {
    return <p className="px-6 py-8 text-center text-white/60">No results</p>;
  }

  return (
    <ul>
      
      {coins.map((item, index) => {
        const rank = index + 1; // NEW: 1, 2, 3, ...

        switch (activeTab) {
          case "Exchanges":
            return <ExchangeRow key={item.id} exchange={item} rank={rank} />;
          case "NFT":
            return <NftRow key={item.id} nft={item} rank={rank} />;
          default:
            // Cryptocurrencies and RWA share the same shape
            return (
              <CoinRow key={item.id} coin={item} currency={currency} rank={rank} />
            );
        }
      })}
    </ul>
  );
}

export default CoinList; */

import CoinRow from "./CoinRow";
import ExchangeRow from "./ExchangeRow";
import NftRow from "./NftRow";
import TrendPanel from "./TrendPanel";

function CoinList({ coins, loading, error, activeTab, currency, onRetry }) {
  if (loading) {
    return <p className="px-6 py-8 text-center text-white/60">Loading…</p>;
  }

  if (error) {
    return (
      <div className="px-6 py-8 text-center">
        <p className="text-red-400">{error}</p>
        <button onClick={onRetry} className="mt-3 text-sm text-white underline">
          Try again
        </button>
      </div>
    );
  }

  if (activeTab === "Airdrops") {
    return <p className="px-6 py-8 text-center text-white/60">Coming soon</p>;
  }

  if (coins.length === 0) {
    return <p className="px-6 py-8 text-center text-white/60">No results</p>;
  }

  const showTrend = activeTab === "Cryptocurrencies";

  const list = (
    <ul className="w-full divide-y divide-stone-800">
      {coins.map((item, index) => {
        const rank = index + 1;

        switch (activeTab) {
          case "Exchanges":
            return <ExchangeRow key={item.id} exchange={item} rank={rank} />;
          case "NFT":
            return <NftRow key={item.id} nft={item} rank={rank} />;
          default:
            return (
              <CoinRow key={item.id} coin={item} currency={currency} rank={rank} />
            );
        }
      })}
    </ul>
  );

  // Other tabs: just the list, full width
  if (!showTrend) return list;

  // Cryptocurrencies tab: coins on the left, trend on the right
 
 return (
  <div className="grid w-full items-start gap-8 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    {/* Coins: left */}
    <div className="min-w-0">{list}</div>

    {/* Trend + fear index: right, pinned while the coins scroll */}
    <aside className="sticky top-[calc(var(--sticky-h,8rem)+1rem)] max-h-[calc(100vh-var(--sticky-h,8rem)-2rem)] min-w-0 overflow-y-auto">
  <TrendPanel days={30} />
</aside>

  </div>
);
}

export default CoinList;
