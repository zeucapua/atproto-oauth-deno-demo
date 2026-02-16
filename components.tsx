import { Context } from "hono";
import { oauth } from "./main.tsx";
import { FC, PropsWithChildren } from "hono/jsx";

export const SiteLayout: FC<PropsWithChildren<{ context: Context }>> = async ({ context, children }) => {
  const { session } = await oauth.getSessionFromRequest(context.req.raw);

  return (
    <html>
      <head>
        <script src="https://cdn.jsdelivr.net/npm/htmx.org@2.0.8/dist/htmx.min.js" integrity="sha384-/TgkGk7p307TH7EXJDuUlgG3Ce1UVolAOFopFekQkkXihi5u/6OCvVKyz1W+idaz" crossorigin="anonymous"></script>
      </head>
      <body>
        <nav style={{ display: "flex", "flex-direction": "row", gap: "8px" }}>
          { session ? <LogoutForm /> : <LoginForm /> }
          <a href="/">README</a>
          <a href="/profile">Profile</a>
        </nav>
        <hr />
        {children}
        <div id="error"></div>
      </body>
    </html>
  );
}

export const LoginForm: FC = () => {
  return (
    <form id="authForm" hx-swap-oob="true" method="get" action="/login">
      <input name="handle" type="text" />
      <button type="submit">Login</button>
    </form>
  )
}

export const LogoutForm: FC = () => {
  return (
    <form id="authForm" hx-post="/api/auth/logout" hx-swap="none">
      <button type="submit">Logout</button>
    </form>
  )
}
