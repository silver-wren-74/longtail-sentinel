// Explainable risk-screening engine for long-tail Solana tokens.
// Every score is traceable to a named signal so the agent can show its work.
// This is a risk screen, NOT a profit prediction or financial advice.

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const logScore = (value, floor, ceil) => {
  if (!value || value <= 0) return 0;
  const t = (Math.log10(value) - Math.log10(floor)) / (Math.log10(ceil) - Math.log10(floor));
  return clamp(t * 100);
};

export function scoreToken(t) {
  const signals = [];
  const add = (name, score, weight, detail) =>
    signals.push({ name, score: Math.round(clamp(score)), weight, detail });

  // 1. Liquidity depth: can you exit without moving the price?
  const liq = t.liquidityUsd ?? 0;
  add('Liquidity depth', logScore(liq, 5_000, 2_000_000), 0.30,
    liq > 0 ? `$${fmt(liq)} pool liquidity` : 'No liquidity data — treat as untradeable until proven otherwise');

  // 2. Turnover: 24h volume vs market cap. Too low = dead, too high = wash/manipulation risk.
  const turnover = t.marketCapUsd > 0 ? (t.volume24hUsd ?? 0) / t.marketCapUsd : 0;
  const turnoverScore = turnover === 0 ? 0
    : turnover < 0.02 ? 25 + turnover * 1500
    : turnover <= 0.6 ? 90
    : turnover <= 2 ? 60
    : 30;
  add('Turnover health', turnoverScore, 0.20,
    `24h volume is ${(turnover * 100).toFixed(1)}% of market cap` +
    (turnover > 2 ? ' — extreme churn, possible wash trading' : turnover < 0.02 ? ' — barely trades' : ''));

  // 3. Volatility: long-tail tokens that swing >40%/day gap through stops.
  const vol = Math.abs(t.priceChange24hPct ?? 0);
  add('Volatility control', vol <= 5 ? 90 : vol <= 15 ? 70 : vol <= 30 ? 45 : vol <= 60 ? 25 : 10, 0.20,
    `${signed(t.priceChange24hPct)} in 24h, ${signed(t.priceChange7dPct)} in 7d`);

  // 4. Market-cap maturity: sub-$1M caps are one wallet away from zero.
  add('Market-cap maturity', logScore(t.marketCapUsd, 50_000, 50_000_000), 0.15,
    `$${fmt(t.marketCapUsd)} market cap` + ((t.marketCapUsd ?? 0) < 1_000_000 ? ' — micro-cap, single-wallet risk' : ''));

  // 5. Momentum quality: steady trend beats a vertical candle that already happened.
  const d1 = t.priceChange24hPct ?? 0, d7 = t.priceChange7dPct ?? 0;
  const momentum = d1 > 80 ? 20 : d1 > 30 ? 45 : (d1 > 0 && d7 > 0) ? 80 : (d1 < -30) ? 25 : 55;
  add('Momentum quality', momentum, 0.15,
    d1 > 80 ? 'Vertical move already happened — late-entry risk'
      : d1 > 0 && d7 > 0 ? 'Positive on both 24h and 7d without going vertical'
      : d1 < -30 ? 'In freefall — catching knives is not a strategy'
      : 'No clear trend either way');

  const total = Math.round(signals.reduce((s, x) => s + x.score * x.weight, 0));
  const redFlags = [];
  if (liq > 0 && liq < 25_000) redFlags.push('Liquidity under $25k: exiting a meaningful position will move the price hard.');
  if (turnover > 2) redFlags.push('Volume is >2x market cap in 24h: classic wash-trading / bot-churn signature.');
  if (turnover > 3) redFlags.push('Churn above 3x market cap: price discovery is not organic.');
  if (vol > 60) redFlags.push('Moved >60% in 24h: position sizing assumptions break down.');
  if ((t.marketCapUsd ?? 0) > 0 && t.marketCapUsd < 250_000) redFlags.push('Market cap under $250k: one holder exiting can zero it.');
  if (!t.liquidityUsd) redFlags.push('No verifiable liquidity figure from the data source.');

  const verdict = redFlags.length >= 2 || total < 40 ? 'AVOID'
    : total < 65 ? 'CAUTION' : 'WATCH';
  const headline = {
    AVOID: 'Risk screen failed — do not touch without new evidence.',
    CAUTION: 'Tradeable only with small size and a hard exit plan.',
    WATCH: 'Passes the risk screen — still not a buy signal.',
  }[verdict];

  return { total, verdict, headline, signals, redFlags };
}

export function agentBrief(t, scored) {
  const worst = [...scored.signals].sort((a, b) => a.score - b.score)[0];
  const best = [...scored.signals].sort((a, b) => b.score - a.score)[0];
  return [
    `Screened ${t.symbol} (${t.name}) on Solana: ${scored.verdict} — ${scored.total}/100.`,
    `Strongest signal: ${best.name} (${best.score}/100) — ${best.detail}.`,
    `Weakest signal: ${worst.name} (${worst.score}/100) — ${worst.detail}.`,
    scored.redFlags.length
      ? `Red flags: ${scored.redFlags.join(' ')}`
      : 'No hard red flags triggered.',
    'This is a risk screen, not financial advice. It says nothing about whether the price will go up.',
  ].join(' ');
}

const fmt = (n) => n == null ? '—' : Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(n);
const signed = (n) => n == null ? '—' : `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;
