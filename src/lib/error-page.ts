export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load | Appel Groups Workspace</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 Inter, system-ui, -apple-system, sans-serif; background: #FAF7F7; color: #1C0A0D; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2.25rem; background: #fff; border: 1px solid #EFE6E8; border-radius: 1rem; box-shadow: 0 12px 32px -12px rgba(28, 10, 13, 0.14); }
      h1 { font-family: Poppins, Inter, sans-serif; font-size: 1.25rem; margin: 0 0 0.5rem; color: #1C0A0D; }
      p { color: #6F5F62; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.55rem 1.1rem; border-radius: 9999px; font: inherit; font-weight: 600; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #D10F2F; color: #fff; }
      .secondary { background: #fff; color: #D10F2F; border-color: #EFE6E8; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
