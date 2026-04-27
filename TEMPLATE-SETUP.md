# Template Setup

Step-by-step walkthrough for spinning up a new project from this template.

---

## 1. Clone & rename

```bash
git clone https://github.com/XxsaexX/wizard-nuntui-chat.git my-new-project
cd my-new-project
rm -rf .git
git init
git remote add origin https://github.com/<you>/<my-new-project>.git
```

## 2. Edit `config.js`

Open [config.js](config.js). Walk through each section top-to-bottom:

| Section | What to change |
|---|---|
| `brand.name` | Your brand name (shown in the navbar) |
| `brand.tagline` | One-line tagline in EN + ES |
| `brand.poweredBy` | Optional badge (set to `null` to hide) |
| `brand.pageTitle` | Browser tab title |
| `assets.logo` | Path to a small logo PNG/SVG (~30×30) |
| `assets.avatar` | Path to the chat avatar (~52×52). Set `null` for a monogram fallback. |
| `assets.homeBackground` | Optional full-bleed background for the home screen |
| `categories` | The home-screen tiles. See "Categories" below. |
| `greeting` | The first message the assistant says |
| `suggestions` | The clickable suggestion chips below the chat |
| `fieldLabels` | Friendly names for `attributes` keys in your knowledge base |
| `systemPrompt` | The personality / instructions for Claude |

## 3. Replace the knowledge base

Open [public/assets/knowledge-base.json](public/assets/knowledge-base.json).
The minimum schema is:

```json
{
  "meta": { "name": "...", "version": "..." },
  "items": [
    {
      "id": "UNIQUE-ID",
      "name": "Display name",
      "type": "item",
      "category": "Group label",
      "description": "Long-form description shown on the detail screen",
      "attributes": { "any": "key/value pair you want" }
    }
  ],
  "featured": ["Display name", "..."]
}
```

- `type` values become category filters. The default `config.js` ships
  with `type: 'item'` (under TYPE) and `type: 'tool'` (under TOOLS) — add
  more types or rename them in `config.js > categories`.
- `attributes` is free-form. Every key is rendered on the detail screen
  (using `fieldLabels` for friendly names) and forwarded to Claude as
  context.
- `featured` is an array of `name` values to flag as ⭐ featured.

## 4. Drop your assets

Replace the placeholder images in [public/assets/images/](public/assets/images/):

- `tile-type.svg`, `tile-tools.svg`, `tile-promos.svg`, `tile-all.svg` —
  the four category tile backgrounds. Or rename them and point each
  category in `config.js` to wherever you put yours.
- Add a logo, avatar, and (optional) home background; update the paths in
  `config.js > assets`.

## 5. Edit `design-tokens.css` (optional)

[design-tokens.css](design-tokens.css) holds every color and font as a CSS
custom property. Swap the palette here to retheme the whole app without
touching React. The current tokens are a "stone grimoire" theme — replace
them with your own.

## 6. Local preview

```bash
python -m http.server 8000
# open http://localhost:8000
```

The chat will show a "proxy not deployed" message when you try to send —
that's expected until step 7.

## 7. Deploy the front-end (Cloudflare Pages)

1. Push the repo to GitHub.
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git** → pick your repo.
3. Build settings: leave **Build command** empty, set **Build output
   directory** to `/` (the project root). There's no build step.
4. Cloudflare will give you a `<project>.pages.dev` URL.

## 8. Deploy the Worker (when ready to go live)

This is the step that costs money. Leave it until last.

### 8a. Create the KV namespace

Cloudflare dashboard → **Workers & Pages** → **KV** → **Create namespace**.
Name it `CHAT_KV`. Copy the namespace ID.

### 8b. Edit `worker/wrangler.toml`

```toml
name = "my-project-chat-proxy"   # whatever you want as the worker subdomain
kv_namespaces = [
  { binding = "CHAT_KV", id = "<paste the namespace ID here>" }
]
```

### 8c. Edit `worker/worker.js` — `ALLOWED_ORIGINS`

Add your Pages URL (and any custom domain) to the `ALLOWED_ORIGINS` array
at the top of [worker/worker.js](worker/worker.js).

### 8d. Deploy the Worker

Easiest path (recommended) — Cloudflare dashboard:

1. **Workers & Pages** → **Create** → **Worker** → **Deploy a sample
   worker** (then replace its code).
2. Paste the contents of `worker/worker.js` into the editor.
3. Settings → **Variables and Secrets** → bind the `CHAT_KV` namespace
   to the binding name `CHAT_KV`.
4. Note the worker URL: `https://<name>.<your-cf-subdomain>.workers.dev`.

CLI path (if you prefer wrangler):
```bash
cd worker
npx wrangler deploy
```

### 8e. Set the API key (THE LAST STEP)

This is the only step that incurs API spend. Get your key from
[console.anthropic.com](https://console.anthropic.com/) and set it as a
**secret** on the Worker:

- Dashboard: Worker → **Settings** → **Variables and Secrets** → **Add
  variable** → type **Secret** → name `ANTHROPIC_API_KEY` → value `sk-ant-...`
- Or CLI: `npx wrangler secret put ANTHROPIC_API_KEY`

### 8f. Wire the Worker URL into `config.js`

```js
proxyUrl: 'https://<name>.<your-cf-subdomain>.workers.dev',
```

Commit + push. Cloudflare Pages auto-redeploys. The chat is now live.

---

## Going dormant again

To pause API spend without taking the site down:

1. Delete the `ANTHROPIC_API_KEY` secret from the Worker (dashboard
   → Settings → Variables and Secrets → ⋮ → delete).
2. The site keeps working for browsing; chat replies show a 500 error
   message until you re-add the key.

This is the recommended way to "park" a project between active phases.

---

## Customisation cheat sheet

| Want to change… | Edit |
|---|---|
| Brand name, copy, suggestion chips | `config.js > brand`, `suggestions` |
| What the assistant says first | `config.js > greeting` |
| Personality / instructions | `config.js > systemPrompt` |
| Category tiles & filters | `config.js > categories` |
| Detail-screen field labels | `config.js > fieldLabels` |
| Catalog data | `public/assets/knowledge-base.json` |
| Colors, fonts | `design-tokens.css` |
| Logo, avatar, tile art | `public/assets/images/` + `config.js > assets` |
| Rate limit, daily cap, model | `worker/worker.js` (top constants) |
| Allowed origins | `worker/worker.js > ALLOWED_ORIGINS` |
