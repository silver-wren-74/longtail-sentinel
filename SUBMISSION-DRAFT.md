# Submission draft — Long Tail: AI Agents with CoinGecko Data

Deadline: **16 Dec 2026, 06:59 WIB**. One submission only.
Needs: live demo URL, public GitHub repo, 3–5 min demo video.

## Title

Longtail Sentinel — an AI risk-screening agent for long-tail Solana tokens

## Description (paste-ready)

Long-tail Solana tokens are where retail gets hurt: thin liquidity you can't
exit, wash-traded volume that looks like demand, vertical candles that already
happened, micro-caps one wallet can zero. Most tools show a price chart and a
green number. Longtail Sentinel does the opposite.

Paste any Solana mint and the agent resolves it through CoinGecko's
GeckoTerminal on-chain endpoints — price, market cap/FDV, 24h volume, price
change, and total pool reserves as liquidity — then scores it on five
explainable risk signals: liquidity depth, turnover health (dead volume and
wash-churn both fail), volatility control, market-cap maturity, and momentum
quality. Every score ships with a human-readable reason, hard red flags are
called out explicitly, and the verdict is WATCH / CAUTION / AVOID with an agent
brief naming the strongest signal, the weakest signal, and what triggered.

It also ranks the live long-tail universe: Solana-ecosystem tokens under $100M
market cap from CoinGecko `/coins/markets`, sorted by risk score, each linking
out to Solscan and Jupiter.

Deliberately, it never predicts pumps and never says "buy". A WATCH verdict
means "passes the risk screen" — the honest tool long-tail traders actually
need. Zero-dependency Node, vanilla JS UI, CoinGecko API as the data
foundation, with a clearly labelled simulated demo mode when no API key is set.

Repo: https://github.com/silver-wren-74/longtail-sentinel
Demo: https://silver-wren-74.github.io/longtail-sentinel/ (static demo mode,
labelled simulated data; live CoinGecko mode runs with API key — see repo)
Video: <VIDEO URL — fill after recording>

## How to demo (for judges / video)

1. Open the live demo. Point at the mode banner (LIVE CoinGecko data, or
   labelled demo mode).
2. Scroll the ranked universe: STEADY-type tokens on top (WATCH), pump/wash/
   ghost patterns at the bottom (AVOID) — read one red flag out loud.
3. Paste a Solana mint into "Screen any Solana mint", run the agent, read the
   agent brief: strongest signal, weakest signal, red flags.
4. Click through to Solscan/Jupiter to show it's Solana-native.
5. Close on the disclaimer: risk screen, not a buy signal.

## Video script (3–5 minutes)

- **0:00 Hook** — "Everyone building for long-tail tokens promises to find the
  next pump. I built the opposite: an agent that tells you what can hurt you
  before you ape."
- **0:20 Problem** — thin liquidity, wash volume, vertical candles, micro-caps.
  Show a token that pumped 200% with $42k liquidity (demo data labelled, or a
  live example if the key has arrived).
- **0:50 Product tour** — ranked universe, five signals explained in one line
  each, WATCH/CAUTION/AVOID.
- **1:50 Live screen** — paste a real Solana mint, run the agent, read the
  brief. Show Solscan/Jupiter links.
- **3:00 How it works** — CoinGecko markets + GeckoTerminal on-chain endpoints,
  explainable weighted scoring, demo-mode fallback, zero dependencies.
- **3:45 Honest close** — "It will never tell you to buy. That's the point."
  Repo + demo links on screen.

Record in English, or Indonesian with English transcript/subtitles.

## Build-in-public X post (ready to post from @RGerrti)

Building in public for the @SuperteamEarn x @CoinGecko Long Tail hackathon 🛡️

Longtail Sentinel: an AI agent that risk-screens long-tail Solana tokens with
CoinGecko data — liquidity depth, wash-trading churn, volatility, micro-cap
risk. It never says "buy". It tells you what can hurt you first.

Repo: https://github.com/silver-wren-74/longtail-sentinel

#Solana #BuildInPublic

## Checklist before submit

- [x] Deploy live demo — GitHub Pages static demo mode:
      https://silver-wren-74.github.io/longtail-sentinel/ (labelled DEMO DATA)
- [ ] CoinGecko Analyst API key arrived (email, ~14 Dec) → set COINGECKO_API_KEY,
      verify LIVE banner + real-mint lookup; optionally redeploy live mode
- [ ] Record 3–5 min video, fill video URL above
- [ ] Post build-in-public tweet, keep the link
- [ ] Submit once on Superteam before 16 Dec 2026 06:59 WIB (costs 1 credit)
