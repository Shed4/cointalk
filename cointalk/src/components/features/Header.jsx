/*import Button from "../ui/Button";

function Header({ lastUpdated, loading, onRefresh }) {
  const time = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone:"Africa/Lagos" })
    : null;

  return (
    <header className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-white"><span className="text-blue-800  font-bold text-3xl">coin</span>talk</h1>
        <p className="mt-1 text-sm text-white">
          {time ? `Updated ${time}` : "Fetching prices…"}
        </p>
      </div>
      <Button onClick={onRefresh} disabled={loading}>
        {loading ? "Refreshing…" : "Refresh"}
      </Button>
    </header>
  );
}

export default Header; */

import Button from "../ui/Button";

const NAV_ITEMS = ["Cryptocurrencies", "NFT", "Exchanges", "RWA", "Airdrops"];

function Header({
  lastUpdated,
  loading,
  onRefresh,
  activeTab = "Cryptocurrencies",
  onTabChange,
}) {
  const time = lastUpdated
    ? lastUpdated.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      })
    : null; 
 
  return (
    <header className=" sticky top-0 z-100 px-6 py-1 flex bg-black flex-wrap items-center gap-x-8 gap-y-2 lg:flex-nowrap lg:border-b lg:border-white/10">
      {/* Logo + status */}
      <div className="shrink-0 lg:py-3">
        <h1 className="text-2xl font-semibold text-white">
          <span className="text-3xl font-bold text-blue-800">coin</span>talk
        </h1>
        
      </div>

      {/* Refresh: right side on every screen size, last on desktop */}
      <div className=" flex gap-2 text-center ml-auto shrink-0 lg:order-3">
        <p className=" hidden mt-1 text-sm text-white">
          {time ? `Updated ${time}` : "Fetching prices…"}
        </p>
        <Button onClick={onRefresh} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh"}
        </Button>
        
      </div>

      {/* Nav: full-width row on mobile, inline between logo and button on desktop */}
      <nav
        aria-label="Main navigation"
        className="order-last flex justify-center w-full gap-1 overflow-x-auto border-b border-white/10 lg:order-2 lg:w-auto lg:flex-1 lg:self-stretch lg:border-b-0"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = item === activeTab;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onTabChange?.(item)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "border-blue-800 text-white"
                  : "border-transparent text-white/60 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

export default Header;