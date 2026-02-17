import { Hono } from "hono";
import { createATProtoOAuth } from "@tijs/atproto-oauth";
import { MemoryStorage } from "@tijs/atproto-storage";
import { LoginForm, SiteLayout } from "./components.tsx";

const app = new Hono();

export const oauth = createATProtoOAuth({
  baseUrl: "https://atproto-oauth-deno-demo.zeu.deno.net", // or for local dev: "http://127.0.0.1:8000/",
  appName: "AT Protocol OAuth Example App",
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
  else {
    return c.html(<p hx-swap-oob="innerHTML:#error">Error: Logout unsuccessful</p>)
  }
});

// Routes
app.get("/", (c) => {
  return c.html(
    <SiteLayout context={c}>
      <h1>AT Protocol OAuth Template</h1>
      <h3>for Deno, Hono, and HTMX</h3>

      <hr />

      <h2>Getting Started</h2>
      <ol>
        <li>
          <div style={{ display: "flex", "flex-direction": "column", gap: "0.25em" }}>
            <p>Set up <code>.env</code> file with a <code>COOKIE_SECRET</code> variable</p>
            <code style={{ background: "lightgray", padding: "1em", width: "fit-content" }}>
              COOKIE_SECRET=[run `openssl rand -base64 64` in the terminal]
            </code>
          </div>
        </li>

        <li>
          <div style={{ display: "flex", "flex-direction": "column", gap: "0.25em" }}>
            <p>Run the web application</p>
            <code style={{ background: "lightgray", padding: "1em", width: "fit-content" }}>
              deno task start
            </code>
          </div>
        </li>
      </ol>

      <hr />

      <h2>Packages</h2>
      <ul>
        <li><a href="https://deno.com">Deno</a> - Runtime and package manager</li>
        <li><a href="https://hono.dev">Hono</a> - Web application framework</li>
        <li><a href="https://htmx.org">HTMX</a> - AJAX library</li>
        <li>
          <a href="https://jsr.io/@tijs/atproto-oauth">@tijs/atproto-oauth</a> - AT Protocol OAuth library
        </li>
      </ul>

      <p style={{ "font-style": "italic" }}>
        Source hosted on <a href="https://tangled.org/zeu.dev/atproto-oauth-deno">Tangled</a>
        , mirrored on <a href="https://github.com/zeucapua/atproto-oauth-deno-demo">GitHub</a>
      </p>
    </SiteLayout>
  )
});

// Protected route example
app.get("/profile", async (c) => {
  const { session, error } = await oauth.getSessionFromRequest(
    c.req.raw,
  );

  if (!session || error) {
    return c.html(
      <SiteLayout context={c}>
        <p>No profile logged in</p>
      </SiteLayout>
    )
  }

  return c.html(
    <SiteLayout context={c}>
      <p>PDS: {session.pdsUrl}</p>
      <p>DID: {session.did}</p>
    </SiteLayout>
  );
});

Deno.serve(app.fetch);
