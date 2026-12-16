
/*import { useState } from "react";
import useCoins from "./hooks/useCoins";
import useDebounce from "./hooks/useDebounce";
import Header from "./components/features/Header";
import SearchBar from "./components/features/SearchBar";
import CurrencySelect from "./components/features/CurrencySelect";
import CoinList from "./components/features/CoinList";
import Button from "./components/ui/Button";
import Spinner from "./components/ui/Spinner";


const COIN_TABS = ["Cryptocurrencies", "RWA"];

function App() {
  const [currency, setCurrency] = useState("usd");
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [activeTab, setActiveTab] = useState("Crytocurrencies");
  const { coins, loading, error, lastUpdated, refetch } = useCoins(currency);

  const search = debouncedQuery.trim().toLowerCase();
  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search) ||
      coin.symbol.toLowerCase().includes(search)
  );

  let content;
  if (loading) {
    content = (
      <div className="py-12">
        <Spinner />
      </div>
    );
  } else if (error) {
    content = (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-center"
      >
        <p className="font-medium text-red-800">Couldn't load prices</p>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <Button variant="primary" className="mt-4" onClick={refetch}>
          Try again
        </Button>
      </div>
    );
  } else {
    content = (
      <CoinList
        coins={filteredCoins}
        currency={currency}
        query={debouncedQuery.trim()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black text-stone-900">
      <main className=" ">
        <Header
          lastUpdated={lastUpdated}
          loading={loading}
          onRefresh={refetch}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <div className="mb-4 flex gap-2">
          <SearchBar value={query} onChange={setQuery} />
          <CurrencySelect value={currency} onChange={setCurrency} />
        </div>

        {content}
      </main>
    </div>
  );
}

export default App; */

import { useState, useRef, useEffect } from "react";
import useCoins from "./hooks/useCoins";
import useAirdrops from "./hooks/useAirdrops";
import useDebounce from "./hooks/useDebounce";
import Header from "./components/features/Header";
import SearchBar from "./components/features/SearchBar";
import CurrencySelect from "./components/features/CurrencySelect";
import CoinList from "./components/features/CoinList";
import Button from "./components/ui/Button";
import Spinner from "./components/ui/Spinner";
import Airdrop from "./pages/Airdrop"
const COIN_TABS = ["Cryptocurrencies", "RWA"];

function App() {
  const [currency, setCurrency] = useState("usd");
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Cryptocurrencies");
  const debouncedQuery = useDebounce(query, 300);
  const { coins, loading, error, lastUpdated, refetch } = useCoins(
    activeTab,
    currency
  );

  // Airdrops only load while their tab is open
  const isAirdrop = activeTab === "Airdrops";
  const airdropState = useAirdrops(isAirdrop);

  // Header refresh/loading follow whichever tab is open
  const active = isAirdrop
    ? airdropState
    : { loading, error, lastUpdated, refetch };

  const mainRef = useRef(null);
  const stickyRef = useRef(null);

  // Measure the sticky block so the trend panel can sit just below it
  useEffect(() => {
    const el = stickyRef.current;
    const main = mainRef.current;
    if (!el || !main) return;

    const update = () =>
      main.style.setProperty("--sticky-h", `${el.offsetHeight}px`);

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const showCurrency = COIN_TABS.includes(activeTab);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setQuery("");
  };

  /*const search = debouncedQuery.trim().toLowerCase();
  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search) ||
      coin.symbol?.toLowerCase().includes(search)
  );*/
  const search = debouncedQuery.trim().toLowerCase();
const filteredCoins = (Array.isArray(coins) ? coins : []).filter(
  (coin) =>
    coin.name?.toLowerCase().includes(search) ||
    coin.symbol?.toLowerCase().includes(search)
);

  let content;
  if (isAirdrop) {
    content = (
      <Airdrop
        airdrops={airdropState.airdrops}
        loading={airdropState.loading}
        error={airdropState.error}
        refetch={airdropState.refetch}
        query={debouncedQuery.trim()}
      />
    );
  } else if (loading) {
    content = (
      <div className="py-12">
        <Spinner />
      </div>
    );
  } else if (error) {
    content = (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-center"
      >
        <p className="font-medium text-red-800">Couldn't load prices</p>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <Button variant="primary" className="mt-4" onClick={refetch}>
          Try again
        </Button>
      </div>
    );
  } else {
    content = (
      <CoinList
        coins={filteredCoins}
        activeTab={activeTab}
        currency={currency}
        query={debouncedQuery.trim()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black text-stone-900">
      <main ref={mainRef} className="p-6">
        {/* Sticky block: header, tabs, search and currency */}
        <div
          ref={stickyRef}
          className="sticky top-0 z-30 -mx-6 -mt-6 bg-black/95 px-6 pb-3 pt-6 backdrop-blur"
        >
          <Header
            lastUpdated={active.lastUpdated}
            loading={active.loading}
            onRefresh={active.refetch}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

          <div className="mt-4 flex items-center gap-2">
            <SearchBar value={query} onChange={setQuery} />
            {showCurrency && (
              <CurrencySelect value={currency} onChange={setCurrency} />
            )}
          </div>
        </div>

        <div className="mt-4">{content}</div>
      </main>
    </div>
  );
}

export default App;