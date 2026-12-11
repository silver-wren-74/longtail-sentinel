# 🛡️ Longtail Sentinel

**An AI risk-screening agent for long-tail Solana tokens, powered by CoinGecko data.**

Long-tail Solana tokens are where retail gets hurt: thin liquidity you can't exit,
wash-traded volume that looks like demand, vertical candles that already happened,
micro-caps one wallet can zero. Most tools show you a price chart and a green
number. Longtail Sentinel does the opposite — it screens for what can hurt you
*before* you ape, and shows its work signal by signal.

It does **not** predict pumps and makes **no profit promises**. A `WATCH` verdict
means "passes the risk screen", never "buy this".

**Live demo:** https://silver-wren-74.github.io/longtail-sentinel/
(static GitHub Pages build in `docs/`, running the same scoring engine in the
browser over a clearly labelled simulated sample set — **DEMO DATA**, not live
market data. Live CoinGecko data runs in the Node app with an API key, below.)

## What it does

- **Screen any Solana mint** — paste a mint address; the agent resolves it via
  CoinGecko's GeckoTerminal on-chain endpoints (price, market cap/FDV, 24h
  volume, price change, total pool reserves as liquidity) and scores it.
- **Long-tail universe ranking** — pulls the Solana-ecosystem category from
  CoinGecko `/coins/markets`, filters to sub-$100M caps, ranks by risk score.
- **Explainable scoring** — five weighted signals, each with a human-readable
  reason, plus hard red flags:
  1. Liquidity depth (30%) — can you exit without moving the price?
  2. Turnover health (20%) — volume/market-cap; dead *and* wash-churn both fail
  3. Volatility control (20%) — 24h/7d swing size
  4. Market-cap maturity (15%) — single-wallet-zero risk
  5. Momentum quality (15%) — steady trend vs. vertical candle / freefall
- **Verdicts** — `WATCH` / `CAUTION` / `AVOID` with an agent brief naming the
  strongest signal, weakest signal, and every red flag triggered.
- **Solana-native links** — every token links to Solscan and Jupiter.

## Run it

Zero dependencies. Node ≥ 18.

```bash
node server.js            # http://localhost:3000
npm test                  # scoring engine tests
```

### Live data vs demo mode

Set a CoinGecko Analyst API key and the app uses live CoinGecko Pro API data:

```bash
COINGECKO_API_KEY=your_key node server.js
```

Without a key it runs in **demo mode** on a simulated sample dataset that is
labelled as such in the UI and in `data/sample.json`. Sample figures are
illustrative and are never presented as live market data. If the live API
errors, the app falls back to demo mode and says so.

## API

| Endpoint | Description |
|---|---|
| `GET /api/health` | `{ ok, liveMode }` |
| `GET /api/tokens` | Ranked long-tail universe with scores |
| `GET /api/lookup?mint=<address>` | Screen one Solana mint + agent brief |

## Architecture

```
server.js          zero-dep Node HTTP server + JSON API
lib/coingecko.js   CoinGecko Pro API layer (markets + on-chain), demo fallback
lib/scoring.js     explainable 5-signal risk engine + agent brief
public/            vanilla JS UI (no build step)
data/sample.json   simulated demo dataset (labelled, not live data)
test/              scoring assertions
```

Built with an AI coding assistant for the Superteam Earn
"Long Tail: AI Agents with CoinGecko Data" hackathon.

## Disclaimer

Risk screening only. Not financial advice. Long-tail tokens can go to zero
even when every signal looks fine.
