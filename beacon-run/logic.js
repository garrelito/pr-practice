/* Beacon Run – game maths. Shared by index.html and the simulator. */
(function (root) {
  const RTP = 0.96;          // return to player, applied once per round
  const STEPS = 8;           // waves to the lighthouse
  const MAX_WIN = 15000;     // cap above the highest reachable multiplier (~14 630x), so RTP is equal for every strategy
  const ROUTES = {
    calm:  { name: 'Calm',  p: 0.80 },
    swell: { name: 'Swell', p: 0.55 },
    storm: { name: 'Storm', p: 0.30 },
  };

  function rand() {
    if (root.crypto && root.crypto.getRandomValues) {
      const a = new Uint32Array(1);
      root.crypto.getRandomValues(a);
      return a[0] / 4294967296;
    }
    return Math.random();
  }

  // Factor applied to the multiplier when a wave is survived.
  // The RTP is taken on the first wave only, so every strategy has the same
  // expected value: stake * RTP (before the max-win cap).
  function stepFactor(route, step) {
    const f = 1 / ROUTES[route].p;
    return step === 0 ? f * RTP : f;
  }

  function newRound(stake) {
    return { stake, banked: 0, live: stake, mult: 1, step: 0, over: false, history: [] };
  }

  function sail(round, route, r = rand()) {
    if (round.over) throw new Error('round over');
    const survived = r < ROUTES[route].p;
    if (survived) {
      round.mult = Math.min(round.mult * stepFactor(route, round.step), MAX_WIN);
    }
    round.history.push({ route, survived });
    round.step++;
    if (!survived) { round.live = 0; round.over = true; }
    else if (round.step >= STEPS || round.mult >= MAX_WIN) { cashOut(round); }
    return survived;
  }

  function liveValue(round) { return round.step === 0 ? round.live : round.live * round.mult; }

  function cashOut(round) {
    round.banked += liveValue(round);
    round.live = 0; round.over = true;
    return round.banked;
  }

  // "Secure half": bank half of the current value, keep sailing with the rest.
  function secureHalf(round) {
    if (round.over || round.step === 0) return 0;
    const half = round.live / 2;
    round.banked += half * round.mult;
    round.live -= half;
    return half * round.mult;
  }

  const api = { RTP, STEPS, MAX_WIN, ROUTES, stepFactor, newRound, sail, cashOut, secureHalf, liveValue };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BeaconRun = api;
})(typeof window !== 'undefined' ? window : globalThis);
