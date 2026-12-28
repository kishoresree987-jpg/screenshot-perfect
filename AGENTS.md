<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Backend is a separate Laravel REST API (PHP 8.3+, MySQL 8+).** Never enable Lovable Cloud, Supabase, Firebase or PostgreSQL, and never add server functions or `/api` routes for app data: the user builds the backend separately.
- **All data goes through `src/lib/api/client.ts`**, with paths listed in `src/lib/api/endpoints.ts` and the base URL from `VITE_API_BASE_URL` (`src/config/env.ts`). Why: one place for CSRF, errors and session expiry.
- **Auth is Laravel Sanctum cookie sessions.** Never store passwords, tokens or secrets in localStorage/sessionStorage; the user lives in memory via `src/features/auth/auth-context.tsx`. Do not use Lovable Auth.
- **Routing is TanStack Router** (fixed by the platform) although the brief names React Router. Protected pages live under `src/routes/_authenticated/`; role checks use `RequireRole` and `src/features/auth/access.ts`. Frontend guards are UX only.
- **Structure:** `src/features/<module>/` for module logic and components, `src/components/{brand,form,layout,ui}` for shared UI, `src/types/` for API-facing types, `src/config/` for configuration.
- **No fake data or fake success.** Preview-only fixtures go in `src/dev-fixtures/` and are labelled as such in the UI; payroll calculation rules stay configurable, never invented.
- **Design tokens live in `src/styles.css`**; components use tokens, never raw colours.
