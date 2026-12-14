# SignalLens
Independent read-only prediction market research workspace by Samer Tallauze.

## MVP
- Public Gamma API snapshot with market search and sorting
- Public CLOB price history for the first outcome
- Research context and original resolution descriptions
- Device-local watchlist, English and Arabic RTL interface
- Explicitly labeled fictional sample mode when source data is unavailable

Market questions and descriptions are displayed in the original language from the source. The interface is bilingual; no automated translation or AI-generated summaries are enabled. No wallets, order execution, deposits, trading recommendations, authentication, or paid services.

## Deployment
Native HTML, CSS, JavaScript, and two Vercel Node.js functions. No third-party dependencies or secrets. Import this repository into Vercel (framework preset Other) or use Vercel CLI. No build step required. For local development use vercel dev after installing the Vercel CLI and linking your project.

API endpoints:
- GET /api/markets
- GET /api/history?token=TOKEN_ID&interval=1w

Source docs: https://docs.polymarket.com/
Data can be delayed or unavailable. Market prices are not objective probabilities. Not affiliated with Polymarket.

## Next steps
Add source-grounded AI summaries only after a secured backend with authentication, rate limits, evaluation and budget controls is configured. Confirm grant eligibility for a read-only project; do not imply funding approval.
