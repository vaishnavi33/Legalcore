// Forwards /api/* to the FastAPI backend. The browser only ever talks to the website's own address,
// so the session cookie stays first-party. API_URL is read at run time.
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const HOP_BY_HOP = ["connection", "keep-alive", "transfer-encoding", "upgrade", "host", "content-length", "accept-encoding"];

// True once the API has answered. Reset when a call cannot reach it (for example after the API restarts).
let apiUp = false;

/** Waits up to `ms` for the API's health check to answer, so a request sent while it is still starting is not lost. */
async function waitForApi(api: string, ms: number) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const r = await fetch(`${api}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
      if (r.ok) {
        apiUp = true;
        return true;
      }
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function proxy(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const api = (process.env.API_URL || "http://localhost:8000").replace(/\/$/, "");
  const { path } = await ctx.params;
  const url = new URL(req.url);
  const target = `${api}/api/${path.map(encodeURIComponent).join("/")}${url.search}`;

  const headers = new Headers(req.headers);
  HOP_BY_HOP.forEach((h) => headers.delete(h));
  const init: RequestInit & { duplex?: "half" } = { method: req.method, headers, redirect: "manual", cache: "no-store" };
  if (!["GET", "HEAD"].includes(req.method)) {
    init.body = req.body;
    init.duplex = "half";
  }

  const starting = () => {
    // Shows in "docker compose logs web" (or the host's log), so a stopped or misconfigured API is easy to spot.
    console.error(`API not reachable at ${api}. Check that the API is running and that API_URL is correct.`);
    return Response.json({ detail: "Legal Core Solutions is starting up. Please try again in a few seconds." }, { status: 503 });
  };
  // A form sent while the API is still starting (or restarting) would be lost, so hold it until the API answers.
  // The check is a quick local call; forms cannot be resent automatically once their body has been read.
  if ((init.body || !apiUp) && !(await waitForApi(api, 45_000))) return starting();

  let res: Response;
  try {
    res = await fetch(target, init);
  } catch {
    apiUp = false;
    // A request without a body can safely be sent again once the API is back.
    if (init.body || !(await waitForApi(api, 20_000))) return starting();
    try {
      res = await fetch(target, init);
    } catch {
      return starting();
    }
  }
  const out = new Headers();
  res.headers.forEach((v, k) => {
    if (!["content-encoding", "content-length", "transfer-encoding", "connection", "set-cookie"].includes(k)) out.set(k, v);
  });
  for (const c of res.headers.getSetCookie()) out.append("set-cookie", c);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE };
