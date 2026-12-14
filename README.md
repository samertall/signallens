# SignalLens v2.0
Independent, read-only research workspace by Samer Tallauze. Not affiliated with Polymarket. No execution, deposits, or betting recommendations.
## Features
Public Gamma API snapshot, Data API v2 outcome history, market discovery and comparison, local watchlist, English/Arabic UI, downloadable research notes. Market questions and rules retain source language. All results are source data, not verified forecasts.
## Build
Node.js 22. Run npm test and npm run build. Vercel uses the Other preset, dist output and api/ Node functions.
## AI research (restricted, disabled by default)
The server retrieves the market by ID and sends bounded market metadata to Vercel AI Gateway (openai/gpt-5.4-mini). No open prompt or exposed provider credentials. The endpoint requires all of:
- SIGNALLENS_AI_ENABLED=true
- SIGNALLENS_RESEARCH_KEY: generate a strong random secret of at least 32 characters; share only with authorized reviewers, never commit or place in a URL.
- Vercel OIDC (VERCEL_OIDC_TOKEN) on deployed Vercel environments so the project budget applies. A server-side AI_GATEWAY_API_KEY is accepted for non-Vercel local development only.
- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN, or the Vercel Marketplace-injected KV_REST_API_URL and KV_REST_API_TOKEN, for an atomic global rate limit of 10 requests per hour. If Redis fails, no AI request is made.
Configure a small AI Gateway project budget in the dashboard before enabling, then redeploy. No paid service is provisioned automatically. POST /api/summary accepts only market id and en/ar language with an Authorization bearer research key. GET returns readiness only. The model's text is not verified news and must be checked against the linked original source. The app never stores the research key locally.
## Data source
https://docs.polymarket.com/ — Gamma markets and Data API v2 prices-history. Historical data may be missing or delayed. No fabricated live chart.