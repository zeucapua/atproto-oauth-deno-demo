import { Context, Hono } from "hono";
import { createATProtoOAuth } from "@tijs/atproto-oauth";
import { MemoryStorage } from "@tijs/atproto-storage";
import { LoginForm, SiteLayout } from "./components.tsx";

const app = new Hono();

export const oauth = createATProtoOAuth({
  baseUrl: "http://127.0.0.1:8000/",
  appName: "Pedro",
  cookieSecret: Deno.env.get("COOKIE_SECRET")!,
  storage: new MemoryStorage(),
  sessionTtl: 60 * 60 * 24 * 14, // 14 days
});


app.get("/login", (c) => oauth.handleLogin(c.req.raw));
app.get("/oauth/callback", (c) => oauth.handleCallback(c.req.raw));
app.get("/oauth-client-metadata.json", () => oauth.handleClientMetadata());
app.post("/api/auth/logout", async (c) => {
  const res = await oauth.handleLogout(c.req.raw)
  const { success } = await res.json();
  if (success) {
    return c.html(<LoginForm />)
  }
  return res;
});

// Mount OAuth routes
app.get("/", (c) => {
  return c.html(
    <SiteLayout context={c}>
      <h1>Hello</h1>
    </SiteLayout>
  )
});

// Protected route example
app.get("/api/profile", async (c) => {
  const { session, setCookieHeader, error } = await oauth.getSessionFromRequest(
    c.req.raw,
  );

  if (!session) {
    return c.json({ error: error?.message || "Not authenticated" }, 401);
  }

  // Make authenticated API call
  const response = await session.makeRequest(
    "GET",
    `${session.pdsUrl}/xrpc/app.bsky.actor.getProfile?actor=${session.did}`,
  );

  const profile = await response.json();

  const res = c.json(profile);
  if (setCookieHeader) {
    res.headers.set("Set-Cookie", setCookieHeader);
  }
  return res;
});

Deno.serve(app.fetch);
