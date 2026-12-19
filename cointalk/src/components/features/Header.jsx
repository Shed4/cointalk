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

import { useLayoutEffect, useRef, useState } from "react";
import Button from "../ui/Button";

const NAV_ITEMS = ["Cryptocurrencies", "NFT", "Exchanges", "RWA", "Airdrops"];

function Header({
  lastUpdated,
  loading,
  onRefresh,
  activeTab = "Cryptocurrencies",
  onTabChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  // NEW: sliding underline state
  const [hovered, setHovered] = useState(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const tabRefs = useRef({});
  const target = hovered ?? activeTab;

  useLayoutEffect(() => {
    const update = () => {
      const el = tabRefs.current[target];
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [target]);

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

        {/* Hamburger, mobile only */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex items-center px-2 text-white lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Nav: vertical column on mobile, inline row on desktop */}
      <nav
        aria-label="Main navigation"
        onMouseLeave={() => setHovered(null)}
        className={`${menuOpen ? "flex" : "hidden"} relative order-last w-full flex-col gap-1 border-b border-white/10 lg:order-2 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:justify-center lg:self-stretch lg:overflow-x-auto lg:border-b-0`}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = item === activeTab;
          return (
            <button
              key={item}
              ref={(el) => (tabRefs.current[item] = el)}
              type="button"
              onMouseEnter={() => setHovered(item)}
              onFocus={() => setHovered(item)}
              onBlur={() => setHovered(null)}
              onClick={() => {
                onTabChange?.(item);
                setMenuOpen(false);
              }}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center whitespace-nowrap px-4 py-3 text-left text-sm font-medium transition-all duration-300 ease-in-out lg:py-2 ${
                isActive
                  ? "bg-white/10 text-white lg:bg-transparent"
                  : "text-white/60 hover:bg-white/10 hover:text-white active:bg-blue-900 lg:hover:bg-transparent lg:active:bg-transparent"
              }`}
            >
              {item}
            </button>
          );
        })}

        {/* NEW: sliding underline, desktop only */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 hidden h-0.5 bg-blue-900 transition-all duration-300 ease-in-out lg:block"
          style={{ left: bar.left, width: bar.width }}
        />
      </nav>
    </header>
  );
}

export default Header;


