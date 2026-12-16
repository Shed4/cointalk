import { useState } from "react";
import useAirdrops from "../hooks/useAirdrops";

const EMPTY = {
  name: "",
  description: "",
  url: "",
  chain: "",
  category: "",
  reward: "",
  deadline: "",
  status: "Active",
};
const STATUSES = ["Active", "Upcoming", "Ended"];
const input =
  "w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40";

export default function Admin() {
  const [token, setToken] = useState("");
  const [authed, setAuthed] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const { airdrops, refetch } = useAirdrops(authed);
  const list = Array.isArray(airdrops) ? airdrops : [];

  const api = (path, options = {}) =>
    fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

  async function login(e) {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await api("/api/admin/check");
      if (res.ok) setAuthed(true);
      else setLoginError("Wrong token");
    } catch {
      setLoginError("Can't reach the server");
    }
  }

  function logout() {
    setAuthed(false);
    setToken("");
    setForm(EMPTY);
    setEditingId(null);
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await api(
        editingId ? `/api/airdrops/${editingId}` : "/api/airdrops",
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(form) }
      );
      if (res.status === 401) return logout();
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({}));
        return setMsg(error || "Save failed");
      }
      setForm(EMPTY);
      setEditingId(null);
      setMsg("Saved");
      refetch();
    } catch {
      setMsg("Can't reach the server");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this airdrop?")) return;
    try {
      const res = await api(`/api/airdrops/${id}`, { method: "DELETE" });
      if (res.status === 401) return logout();
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY);
      }
      refetch();
    } catch {
      setMsg("Can't reach the server");
    }
  }

  function edit(a) {
    setEditingId(a.id);
    setForm({
      name: a.name,
      description: a.description,
      url: a.url,
      chain: a.chain,
      category: a.category,
      reward: a.reward,
      deadline: a.deadline,
      status: a.status,
    });
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!authed) {
    return (
      <div className="min-h-screen bg-black p-6 text-white">
        <form onSubmit={login} className="mx-auto mt-24 max-w-sm space-y-3">
          <h1 className="text-xl font-semibold">Admin</h1>
          <input
            type="password"
            className={input}
            placeholder="Admin token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoFocus
          />
          {loginError && <p className="text-sm text-red-400">{loginError}</p>}
          <button className="w-full rounded-lg bg-sky-500 py-2 font-medium text-black">
            Log in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Manage airdrops</h1>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" className="text-sky-400 hover:underline">
              View site
            </a>
            <button onClick={logout} className="text-white/60 hover:underline">
              Log out
            </button>
          </div>
        </div>

        <form
          onSubmit={save}
          className="mt-4 grid gap-3 rounded-xl bg-white/5 p-4"
        >
          <input
            className={input}
            placeholder="Name *"
            value={form.name}
            onChange={set("name")}
            required
          />
          <input
            className={input}
            placeholder="Link * (https://...)"
            value={form.url}
            onChange={set("url")}
            required
          />
          <textarea
            className={input}
            rows={3}
            placeholder="Description"
            value={form.description}
            onChange={set("description")}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              className={input}
              placeholder="Chain (e.g. Solana)"
              value={form.chain}
              onChange={set("chain")}
            />
            <input
              className={input}
              placeholder="Category (e.g. DeFi)"
              value={form.category}
              onChange={set("category")}
            />
            <input
              className={input}
              placeholder="Reward (e.g. Points)"
              value={form.reward}
              onChange={set("reward")}
            />
            <input
              className={input}
              type="date"
              value={form.deadline}
              onChange={set("deadline")}
            />
          </div>
          <select
            className={input}
            value={form.status}
            onChange={set("status")}
          >
            {STATUSES.map((s) => (
              <option key={s} className="text-black">
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-3">
            <button
              disabled={saving}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Update" : "Add airdrop"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY);
                }}
                className="text-sm text-white/60 hover:underline"
              >
                Cancel edit
              </button>
            )}
            {msg && <span className="text-sm text-white/70">{msg}</span>}
          </div>
        </form>

        <ul className="mt-6 space-y-2">
          {airdrops.map((a) => (
            <li
              key={a.id}
              className="flex items-center gap-3 rounded-xl bg-white/5 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{a.name}</p>
                <p className="text-xs text-white/50">
                  {a.status} · {a.chain || "—"}
                </p>
              </div>
              <button
                onClick={() => edit(a)}
                className="text-sm text-sky-400 hover:underline"
              >
                Edit
              </button>
              <button
                onClick={() => remove(a.id)}
                className="text-sm text-red-400 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
          {!airdrops.length && (
            <p className="text-sm text-white/50">Nothing added yet.</p>
          )}
        </ul>
      </div>
    </div>
  );
}