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
        { session ? <LogoutForm /> : <LoginForm /> }
        {children}
      </body>
    </html>
  );
}

export const LoginForm: FC = () => {
  return (
    <form method="get" action="/login">
      <input name="handle" type="text" />
      <button type="submit">Login</button>
    </form>
  )
}

export const LogoutForm: FC = () => {
  return (
    <form hx-post="/api/auth/logout" hx-swap="outerHTML">
      <button type="submit">Logout</button>
    </form>
  )
}
