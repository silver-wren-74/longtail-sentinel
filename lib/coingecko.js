// CoinGecko data layer.
// With COINGECKO_API_KEY set (Analyst plan), uses the Pro API including
// GeckoTerminal on-chain endpoints for Solana mint lookups.
// Without a key, falls back to the clearly-labelled sample dataset so the
// demo always runs. Sample data is NEVER presented as live market data.
import { readFile } from 'node:fs/promises';

const KEY = process.env.COINGECKO_API_KEY || '';
export const liveMode = Boolean(KEY);

async function cg(path) {
  const base = 'https://pro-api.coingecko.com/api/v3';
  const res = await fetch(base + path, {
    headers: { accept: 'application/json', 'x-cg-pro-api-key': KEY },
  });
  if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
  return res.json();
}

export async function sampleTokens() {
  const raw = await readFile(new URL('../data/sample.json', import.meta.url), 'utf8');
  return JSON.parse(raw).tokens;
}

// Long-tail Solana universe: small/mid caps from CoinGecko markets, filtered
// to the Solana ecosystem category. Falls back to sample data on any error.
export async function listTokens() {
  if (!liveMode) return { source: 'sample', tokens: await sampleTokens() };
  try {
    // NOTE: market_cap_asc returns zero-mcap rows first, so fetch the top
    // page descending and filter down to the long tail (<$100M) ourselves.
    const rows = await cg('/coins/markets?vs_currency=usd&category=solana-ecosystem' +
      '&order=market_cap_desc&per_page=250&page=1&price_change_percentage=24h,7d');
    const tokens = rows
      .filter(r => r.market_cap && r.market_cap < 100_000_000)
      .sort((a, b) => a.market_cap - b.market_cap)
      .slice(0, 50)
      .map(r => ({
        id: r.id, symbol: (r.symbol || '').toUpperCase(), name: r.name,
        priceUsd: r.current_price, marketCapUsd: r.market_cap,
        volume24hUsd: r.total_volume,
        priceChange24hPct: r.price_change_percentage_24h_in_currency,
        priceChange7dPct: r.price_change_percentage_7d_in_currency,
        liquidityUsd: null, // enriched per-token via on-chain endpoint
        mint: null,
      }));
    if (!tokens.length) throw new Error('empty universe');
    return { source: 'coingecko-live', tokens };
  } catch (e) {
    return { source: 'sample', tokens: await sampleTokens(), warning: String(e.message || e) };
  }
}

// Look up any Solana mint via GeckoTerminal on-chain data (CoinGecko).
export async function lookupMint(mint) {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint)) throw new Error('Not a valid Solana mint address');
  if (!liveMode) {
    const hit = (await sampleTokens()).find(t => t.mint === mint);
    if (hit) return { source: 'sample', token: hit };
    throw new Error('Live mint lookup needs COINGECKO_API_KEY (demo mode: pick a sample token)');
  }
  const data = await cg(`/onchain/networks/solana/tokens/${mint}`);
  const a = data?.data?.attributes || {};
  return {
    source: 'coingecko-live',
    token: {
      id: mint, mint, symbol: (a.symbol || '?').toUpperCase(), name: a.name || 'Unknown token',
      priceUsd: Number(a.price_usd) || null,
      marketCapUsd: Number(a.market_cap_usd) || Number(a.fdv_usd) || null,
      volume24hUsd: Number(a.volume_usd?.h24) || null,
      priceChange24hPct: Number(a.price_change_percentage?.h24) || null,
      priceChange7dPct: null,
      liquidityUsd: Number(a.total_reserve_in_usd) || null,
    },
  };
}
