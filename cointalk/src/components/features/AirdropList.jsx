
const BADGE = {
  Active: "bg-emerald-500/20 text-emerald-300",
  Upcoming: "bg-sky-500/20 text-sky-300",
  Ended: "bg-white/10 text-white/50",
};

export default function AirdropList({ airdrops, query }) {
  if (!airdrops.length) {
    return (
      <p className="py-12 text-center text-white/60">
        {query ? `No results for "${query}"` : "No airdrops found"}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {airdrops.map((a) => (
        <li key={a.id} className="rounded-xl bg-white/5 p-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-medium">{a.name}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${BADGE[a.status]}`}
                >
                  {a.status}
                </span>
                {a.isNew && (
                  <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs text-amber-300">
                    NEW
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-white/60">
                {[a.category, a.chain, a.reward].filter(Boolean).join(" · ")}
              </p>
            </div>
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-lg bg-sky-500 px-3 py-1.5 text-sm font-medium text-black hover:bg-sky-400"
            >
              Join
            </a>
          </div>

          {a.description && (
            <p className="mt-2 text-sm text-white/70">{a.description}</p>
          )}

          <p className="mt-2 text-xs text-white/50">
            {a.addedText}
            {a.deadline &&
              ` · Deadline ${new Date(a.deadline).toLocaleDateString()}`}
          </p>
        </li>
      ))}
    </ul>
  );
}