# AI Chat Template

A skinnable, single-file React chat assistant with a Cloudflare Worker proxy
to the Anthropic Claude API. Designed to be cloned per project and reskinned
in a single `config.js` edit.

**Live demo:** _(deploy your own — see [TEMPLATE-SETUP.md](TEMPLATE-SETUP.md))_

---

## What's in the box

- **Single `index.html`** — React 18 + Babel-standalone via CDN. No build step.
- **`config.js`** — every per-project knob (brand name, copy, categories,
  system prompt, proxy URL) lives in one file. Skin a new project by editing
  this file only.
- **`design-tokens.css`** — colors, fonts, spacing as CSS custom properties.
  Swap the palette here to change the entire visual language.
- **`public/assets/knowledge-base.json`** — generic catalog format.
  `items / featured` schema with a free-form `attributes` object per item.
- **`worker/`** — Cloudflare Worker proxy (origin allowlist, per-IP rate
  limit, daily token cap). Code is ready; the API key stays unset until you
  go live, so the project ships dormant.

## Quick look

```
index.html             ← React app (read-only for routine reskins)
config.js              ← edit this: brand, categories, prompt, copy
design-tokens.css      ← edit this: colors, fonts
public/assets/
  knowledge-base.json  ← edit this: your catalog
  images/              ← drop in your own logo, avatar, tile art
worker/
  worker.js            ← Cloudflare Worker (Anthropic proxy)
  wrangler.toml        ← KV binding + worker name
```

## How to spin up a new project

See **[TEMPLATE-SETUP.md](TEMPLATE-SETUP.md)** for a full walkthrough.
The short version:

1. **Clone this repo** as your new project.
2. **Edit `config.js`** — brand name, categories, suggestion chips, system prompt.
3. **Replace `public/assets/knowledge-base.json`** with your data
   (any items with `id`, `name`, `type` will work).
4. **Drop your logo/avatar/tile art** into `public/assets/images/` and update
   the paths in `config.js`.
5. _(Optional, when ready to ship)_ — deploy the Cloudflare Worker, set the
   `ANTHROPIC_API_KEY` secret, and paste the worker URL into `config.js`.

Until step 5 is done, the chat input shows a friendly "configure your proxy
first" message and incurs zero API cost.

## Local preview

```bash
# from the repo root
python -m http.server 8000
# open http://localhost:8000
```

Or use the VS Code "Live Server" extension on port 5500 — both are
allowlisted in `worker/worker.js` by default.

## Local development without the worker

Until you wire up the Cloudflare Worker, the chat UI fully works for
browsing items and screens — only the AI reply shows the proxy-not-deployed
message. This is intentional: you can polish the skin before paying for
any API usage.

## License

Use freely for any project. No attribution required.
