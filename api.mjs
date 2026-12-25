import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
const validate = new Script(
  readFileSync(new URL("public/engine.js", import.meta.url), "utf8") +
    ";validate",
).runInNewContext({ lessons: [] });
const maxSize = 1450000;
let pool;
async function getPool() {
  if (!pool) {
    const { default: pg } = await import("pg");
    const conn = new URL(process.env.DATABASE_URL);
    const local = ["127.0.0.1", "localhost", "[::1]"].includes(conn.hostname);
    for (const param of ["sslmode", "sslcert", "sslkey", "sslrootcert", "ssl"])
      conn.searchParams.delete(param);
    pool = new pg.Pool({
      connectionString: conn.href,
      ssl: local ? false : { rejectUnauthorized: true },
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 12000,
    });
    pool.on("error", () => console.error("Database connection interrupted"));
  }
  return pool;
}
const schema =
  "CREATE TABLE IF NOT EXISTS parlons_progress (id int PRIMARY KEY CHECK(id=1), revision int NOT NULL, payload jsonb NOT NULL, changed timestamptz NOT NULL DEFAULT now())";
function matches(actual, expected) {
  const a = Buffer.from(actual),
    b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function syncHandler({
  secret = process.env.SYNC_KEY,
  db,
  now = Date.now,
} = {}) {
  let init, pending;
  // A secondary device can sync but cannot issue new pairing codes.
  // Rotating the main key revokes access on both devices.
  const paired =
    secret &&
    "paired." +
      createHmac("sha256", secret)
        .update("parlons/device-sync/v1")
        .digest("base64url");
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const reply = (status, data = {}) => {
      res.writeHead(status);
      res.end(JSON.stringify(data));
    };
    if (!secret || secret.length < 24 || (!db && !process.env.DATABASE_URL))
      return reply(503, { error: "unconfigured" });
    if (req.headers["sec-fetch-site"] === "cross-site") return reply(403);
    const auth = req.headers.authorization || "";
    const owner = matches(auth, "Bearer " + secret);
    if (req.url === "/api/pair") {
      if (req.method !== "POST") return reply(405);
      if (owner) {
        const code = String(randomInt(1e10)).padStart(10, "0");
        pending = { code, expires: now() + 300000, attempts: 5 };
        return reply(200, { code });
      }
      if (!pending || now() >= pending.expires || !/^Pair \d{10}$/.test(auth))
        return reply(401);
      if (!matches(auth, "Pair " + pending.code)) {
        if (--pending.attempts <= 0) pending = null;
        return reply(401);
      }
      pending = null;
      return reply(200, { token: paired });
    }
    if (!owner && !matches(auth, "Bearer " + paired)) return reply(401);
    if (!["GET", "PUT"].includes(req.method)) return reply(405);
    try {
      const client = db || (await getPool());
      init ??= client.query(schema).catch((e) => {
        init = null;
        throw e;
      });
      await init;
      if (req.method === "GET") {
        const { rows } = await client.query(
          "SELECT revision,payload FROM parlons_progress WHERE id=1",
        );
        return reply(200, rows[0] || { revision: 0, payload: null });
      }
      if (req.headers["content-type"]?.split(";")[0] !== "application/json")
        return reply(415);
      let size = 0,
        chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxSize) return reply(413);
        chunks.push(chunk);
      }
      let parsed;
      try {
        parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        return reply(400);
      }
      if (
        !parsed ||
        !Number.isSafeInteger(parsed.revision) ||
        parsed.revision < 0 ||
        !validate(parsed.payload)
      )
        return reply(400);
      const { revision, payload } = parsed;
      const text = JSON.stringify(payload);
      const { rows } =
        revision === 0
          ? await client.query(
              "INSERT INTO parlons_progress (id,revision,payload) VALUES(1,1,$1) ON CONFLICT DO NOTHING RETURNING revision",
              [text],
            )
          : await client.query(
              "UPDATE parlons_progress SET revision=revision+1,payload=$1,changed=now() WHERE id=1 AND revision=$2 RETURNING revision",
              [text, revision],
            );
      if (!rows.length) return reply(409);
      reply(200, rows[0]);
    } catch {
      reply(503, { error: "database" });
    }
  };
}
