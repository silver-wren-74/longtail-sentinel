// Static GitHub Pages demo: same scoring engine as lib/scoring.js (docs/scoring.js),
// running in the browser over the clearly labelled simulated sample set.
// Live CoinGecko data requires the Node app + COINGECKO_API_KEY (see repo README).
const $ = s => document.querySelector(s);
const fmtUsd = n => n == null ? '—' : '$' + Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(n);
const badge = v => `<span class="badge ${v.toLowerCase()}">${v}</span>`;
let TOKENS = [];

function enrich(t) { return { ...t, ...scoreToken(t) }; }

function card(t) {
  const bars = t.signals.map(s => `
    <div class="sig"><span>${s.name}</span>
      <div class="bar"><i style="width:${s.score}%"></i></div><b>${s.score}</b></div>
    <div class="detail">${s.detail}</div>`).join('');
  const flags = t.redFlags.length
    ? `<ul class="flags">${t.redFlags.map(f => `<li>🚩 ${f}</li>`).join('')}</ul>` : '';
  return `<article class="card">
    <h3>${t.symbol} <small>${t.name}</small> ${badge(t.verdict)} <span class="score">${t.total}/100</span></h3>
    <p class="headline">${t.headline}</p>
    <p class="nums">Price ${t.priceUsd == null ? '—' : '$' + t.priceUsd} · MCap ${fmtUsd(t.marketCapUsd)} ·
       Vol 24h ${fmtUsd(t.volume24hUsd)} · Liquidity ${fmtUsd(t.liquidityUsd)} <small>(demo data)</small></p>
    ${bars}${flags}</article>`;
}

async function load() {
  const r = await fetch('sample.json').then(r => r.json());
  TOKENS = r.tokens.map(enrich).sort((a, b) => b.total - a.total);
  $('#grid').innerHTML = TOKENS.map(card).join('');
}

function lookup(q) {
  const query = (q ?? $('#mint').value).trim().toLowerCase();
  if (!query) return;
  const trace = $('#trace');
  trace.hidden = false;
  const t = TOKENS.find(x =>
    x.mint.toLowerCase() === query ||
    x.symbol.toLowerCase() === query ||
    x.name.toLowerCase().includes(query));
  if (!t) {
    trace.innerHTML = '⚠️ Not in the demo sample set. This static page runs on labelled DEMO DATA only — ' +
      'live screening of any Solana mint runs in the full app with a CoinGecko API key. Try STEADY, PUMPX, GHOST, or WASH.';
    $('#result').innerHTML = '';
    return;
  }
  trace.innerHTML = `🤖 Agent brief: ${agentBrief(t, t)}`;
  $('#result').innerHTML = card(t);
}

$('#go').onclick = () => lookup();
$('#mint').addEventListener('keydown', e => e.key === 'Enter' && lookup());
document.querySelectorAll('[data-try]').forEach(a =>
  a.onclick = e => { e.preventDefault(); $('#mint').value = a.dataset.try; lookup(a.dataset.try); });
load();
