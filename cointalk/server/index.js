import express from "express";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "airdrops.json");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const PORT = process.env.PORT || 3001;
const STATUSES = ["Active", "Upcoming", "Ended"];

if (!ADMIN_TOKEN || ADMIN_TOKEN.length < 12) {
  console.error("Set ADMIN_TOKEN (12+ characters) in your .env file.");
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: "20kb" }));

// ---------- storage ----------
async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return [];
    throw e;
  }
}

async function writeAll(list) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(list, null, 2));
  await fs.rename(tmp, DB_FILE); // atomic swap
}

// ---------- helpers ----------
function requireAdmin(req, res, next) {
  const given = (req.headers.authorization || "").replace("Bearer ", "");
  const a = Buffer.from(given);
  const b = Buffer.from(ADMIN_TOKEN);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

function clean(body) {
  const str = (v, max) => String(v ?? "").trim().slice(0, max);
  const out = {
    name: str(body.name, 100),
    description: str(body.description, 500),
    url: str(body.url, 500),
    chain: str(body.chain, 50),
    category: str(body.category, 50),
    reward: str(body.reward, 100),
    deadline: str(body.deadline, 10), // YYYY-MM-DD or ""
    status: STATUSES.includes(body.status) ? body.status : "Active",
  };
  if (!out.name) return { error: "Name is required" };
  try {
    const u = new URL(out.url);
    if (!["http:", "https:"].includes(u.protocol)) throw new Error();
  } catch {
    return { error: "A valid http(s) link is required" };
  }
  if (out.deadline && Number.isNaN(Date.parse(out.deadline))) {
    return { error: "Invalid deadline" };
  }
  return { data: out };
}

// ---------- routes ----------
app.get("/api/airdrops", async (_req, res) => {
  res.json(await readAll());
});

app.get("/api/admin/check", requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/airdrops", requireAdmin, async (req, res) => {
  const { data, error } = clean(req.body);
  if (error) return res.status(400).json({ error });
  const list = await readAll();
  const item = { id: crypto.randomUUID(), ...data, createdAt: Date.now() };
  list.push(item);
  await writeAll(list);
  res.status(201).json(item);
});

app.put("/api/airdrops/:id", requireAdmin, async (req, res) => {
  const { data, error } = clean(req.body);
  if (error) return res.status(400).json({ error });
  const list = await readAll();
  const i = list.findIndex((a) => a.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: "Not found" });
  list[i] = { ...list[i], ...data };
  await writeAll(list);
  res.json(list[i]);
});

app.delete("/api/airdrops/:id", requireAdmin, async (req, res) => {
  const list = await readAll();
  const next = list.filter((a) => a.id !== req.params.id);
  if (next.length === list.length) {
    return res.status(404).json({ error: "Not found" });
  }
  await writeAll(next);
  res.json({ ok: true });
});

// ---------- serve the built site (production only) ----------
const DIST = path.join(__dirname, "..", "dist");
app.use(express.static(DIST));
app.use((_req, res) => {
  res.sendFile(path.join(DIST, "index.html"), (err) => {
    if (err) res.status(404).send("Build the site first: npm run build");
  });
});

// ---------- error handler: a failed request never crashes the server ----------
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => console.log(`Server on :${PORT}`));