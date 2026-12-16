import { useState, useMemo } from "react";
import AirdropList from "../components/features/AirdropList";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";

const DAY = 24 * 60 * 60 * 1000;
const NEW_DAYS = 3; // an airdrop counts as "new" for this many days

const STATUS_ORDER = { Active: 0, Upcoming: 1, Ended: 2 };
const FILTERS = ["All", "New", "Active", "Upcoming", "Ended"];
const UPLOADED = [
  { label: "Any time", days: null },
  { label: "Today", days: 1 },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
];

function addedLabel(createdAt, now) {
  const days = Math.floor((now - createdAt) / DAY);
  if (days <= 0) return "Added today";
  if (days === 1) return "Added yesterday";
  if (days < 7) return `Added ${days} days ago`;
  return `Added ${new Date(createdAt).toLocaleDateString()}`;
}

export default function Airdrop({
  airdrops,
  loading,
  error,
  refetch,
  query = "",
}) {
  const [status, setStatus] = useState("All");
  const [uploaded, setUploaded] = useState("Any time");
  const [now] = useState(() => Date.now()); // fixed when the tab opens
  const search = query.toLowerCase();

  const visible = useMemo(() => {
    const range = UPLOADED.find((u) => u.label === uploaded)?.days;

    return airdrops
      .map((a) => ({
        ...a,
        isNew: a.status !== "Ended" && now - a.createdAt <= NEW_DAYS * DAY,
        addedText: addedLabel(a.createdAt, now),
      }))
      .filter((a) => {
        if (status === "All") return true;
        if (status === "New") return a.isNew;
        return a.status === status;
      })
      .filter((a) => !range || now - a.createdAt <= range * DAY)
      .filter(
        (a) =>
          a.name.toLowerCase().includes(search) ||
          a.chain?.toLowerCase().includes(search) ||
          a.category?.toLowerCase().includes(search)
      )
      .sort(
        (a, b) =>
          STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
          b.createdAt - a.createdAt
      );
  }, [airdrops, status, uploaded, search, now]);

  if (loading) {
    return (
      <div className="py-12">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-center"
      >
        <p className="font-medium text-red-800">Couldn't load airdrops</p>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <Button variant="primary" className="mt-4" onClick={refetch}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter by status"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={status === f}
              onClick={() => setStatus(f)}
              className={`rounded-full px-3 py-1 text-sm transition ${
                status === f
                  ? "bg-white text-black"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <select
          value={uploaded}
          onChange={(e) => setUploaded(e.target.value)}
          aria-label="Filter by upload date"
          className="ml-auto rounded-full bg-white/10 px-3 py-1 text-sm text-white/80"
        >
          {UPLOADED.map((u) => (
            <option key={u.label} className="text-black">
              {u.label}
            </option>
          ))}
        </select>
      </div>

      <AirdropList airdrops={visible} query={query} />

      <p className="mt-6 text-xs text-white/40">
        Always verify airdrops through official channels. Never share your seed
        phrase or sign approvals you don't understand.
      </p>
    </>
  );
}