# Cloudflare deployment

This repository uses Vite to build a static React application and Wrangler to deploy the generated `dist/` folder as Cloudflare Workers Static Assets.

## Cloudflare Workers Builds settings

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

`wrangler.toml` defines the asset directory and SPA fallback. Do not add API keys or customer documents to this public repository.
