// Monte Carlo check of the RTP for several strategies: node simulate.js
const G = require('./logic.js');
const N = 400000;
const strategies = {
  'calm, cash out after 3':   r => r.step < 3 ? 'calm' : null,
  'storm once, cash out':     r => r.step < 1 ? 'storm' : null,
  'swell all the way':        () => 'swell',
  'mixed + secure half at 2': r => { if (r.step === 2 && r.banked === 0) G.secureHalf(r); return r.step < 5 ? (r.step % 2 ? 'swell' : 'calm') : null; },
};
let fail = false;
for (const [name, pick] of Object.entries(strategies)) {
  let paid = 0;
  for (let i = 0; i < N; i++) {
    const r = G.newRound(1);
    while (!r.over) { const c = pick(r); if (!c) { G.cashOut(r); break; } G.sail(r, c, Math.random()); }
    paid += r.banked;
  }
  const rtp = paid / N;
  const ok = rtp <= G.RTP + 0.01 && rtp > 0.90;
  if (!ok) fail = true;
  console.log(`${ok ? 'OK ' : 'BAD'} ${name.padEnd(26)} RTP ${(rtp * 100).toFixed(2)}%`);
}
// Exact EV for "storm all the way" (too rare to sample well): p^8 * (1/p)^8 * RTP
const p = G.ROUTES.storm.p, m = Math.min(G.RTP / p ** G.STEPS, G.MAX_WIN);
const exact = p ** G.STEPS * m;
console.log(`${Math.abs(exact - G.RTP) < 1e-9 ? 'OK ' : 'BAD'} storm all the way (exact)    RTP ${(exact * 100).toFixed(2)}%, top win ${m.toFixed(0)}x`);
if (Math.abs(exact - G.RTP) > 1e-9) fail = true;
process.exit(fail ? 1 : 0);
