const $ = s => document.querySelector(s);
const fmt = n => n == null ? '—' : '$' + Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(n);
const badge = v => `<span class="badge ${v.toLowerCase()}">${v}</span>`;

function card(t) {
  const bars = t.signals.map(s => `
    <div class="sig"><span>${s.name}</span>
      <div class="bar"><i style="width:${s.score}%"></i></div><b>${s.score}</b></div>
    <div class="detail">${s.detail}</div>`).join('');
  const flags = t.redFlags.length
    ? `<ul class="flags">${t.redFlags.map(f => `<li>🚩 ${f}</li>`).join('')}</ul>` : '';
  const links = t.mint ? `<p class="links">
      <a target="_blank" href="https://solscan.io/token/${t.mint}">Solscan</a> ·
      <a target="_blank" href="https://jup.ag/swap/SOL-${t.mint}">Jupiter</a></p>` : '';
  return `<article class="card">
    <h3>${t.symbol} <small>${t.name}</small> ${badge(t.verdict)} <span class="score">${t.total}/100</span></h3>
    <p class="headline">${t.headline}</p>
    <p class="nums">Price ${t.priceUsd == null ? '—' : '$' + t.priceUsd} · MCap ${fmt(t.marketCapUsd)} ·
       Vol 24h ${fmt(t.volume24hUsd)} · Liquidity ${fmt(t.liquidityUsd)}</p>
    ${bars}${flags}${links}</article>`;
}

async function load() {
  const r = await fetch('/api/tokens').then(r => r.json());
  $('#mode').textContent = r.source === 'coingecko-live'
    ? '● LIVE — CoinGecko API data'
    : '○ DEMO MODE — simulated sample data (set COINGECKO_API_KEY for live CoinGecko data)';
  $('#mode').className = 'mode ' + (r.source === 'coingecko-live' ? 'live' : 'demo');
  $('#grid').innerHTML = r.tokens.map(card).join('');
}

async function lookup() {
  const mint = $('#mint').value.trim();
  if (!mint) return;
  const trace = $('#trace');
  trace.hidden = false;
  trace.innerHTML = '🤖 Agent: resolving mint → fetching CoinGecko market + on-chain liquidity → scoring 5 risk signals…';
  const r = await fetch('/api/lookup?mint=' + encodeURIComponent(mint)).then(r => r.json());
  if (r.error) { trace.innerHTML = '⚠️ ' + r.error; $('#result').innerHTML = ''; return; }
  trace.innerHTML = `🤖 Agent brief: ${r.brief}`;
  $('#result').innerHTML = card(r.token);
}

$('#go').onclick = lookup;
$('#mint').addEventListener('keydown', e => e.key === 'Enter' && lookup());
load();
