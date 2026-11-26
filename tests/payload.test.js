// Run: node tests/payload.test.js
const assert = require('assert');
const C = require('../js/payload-calc.js');

const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

const am5 = { type: 'strain', payload: 13, payloadCw: 20, useCw: false, head: 5.5, cw: 0, rms: 0.6, pe: 40, pePeriod: 288 };
const heq5 = { type: 'gem', payload: 11, head: 7.2, cw: 10.2, rms: 0.8, pe: 35, pePeriod: 638 };

t('image scale', () => {
  near(C.imageScale(4.63, 250), 3.82);
  near(C.imageScale(3.76, 1500 * 0.63), 0.82);
});

t('rated payload uses counterweight rating only for strain-wave with CW', () => {
  assert.strictEqual(C.ratedPayload(am5), 13);
  assert.strictEqual(C.ratedPayload({ ...am5, useCw: true }), 20);
  assert.strictEqual(C.ratedPayload({ ...heq5, useCw: true }), 11);
});

t('load bands differ by mount type', () => {
  assert.strictEqual(C.loadCheck(6, heq5).level, 'good');       // 55%
  assert.strictEqual(C.loadCheck(8, heq5).level, 'marginal');   // 73%
  assert.strictEqual(C.loadCheck(10, heq5).level, 'poor');      // 91%
  assert.strictEqual(C.loadCheck(8, am5).level, 'excellent');   // 62%
  assert.strictEqual(C.loadCheck(12, am5).level, 'marginal');   // 92%
  assert.strictEqual(C.loadCheck(14, am5).level, 'poor');
});

t('tracking: RMS vs half the image scale', () => {
  assert.strictEqual(C.trackingCheck(0.6, 3.8).level, 'excellent');
  assert.strictEqual(C.trackingCheck(0.6, 0.82).level, 'good');
  assert.strictEqual(C.trackingCheck(1.0, 0.82).level, 'poor');
});

t('guide scope ratio and OAG recommendation at long FL', () => {
  const g = C.guideCheck({ type: 'scope', fl: 120, px: 3.75, mainPx: 4.63 }, 3.82, 250);
  assert.strictEqual(g.level, 'excellent');
  const long = C.guideCheck({ type: 'scope', fl: 120, px: 3.75, mainPx: 3.76 }, 0.82, 945);
  assert.strictEqual(long.level, 'marginal'); // ratio ~7.9
  const sct = C.guideCheck({ type: 'scope', fl: 240, px: 2.9, mainPx: 3.76 }, 1.9, 1500);
  assert.strictEqual(sct.level, 'marginal');
  assert.strictEqual(C.guideCheck({ type: 'oag', px: 3.75, mainPx: 3.76 }, 0.8, 1500).level, 'excellent');
});

t('unguided limit from periodic error', () => {
  // AM5: 40″ p-p over 288 s → 0.436″/s; at 3.82″/px → ~8.8 s
  near(C.unguidedLimit(am5, 3.82), 8.75, 0.1);
});

t('evaluate: RedCat 51 on AM5 is excellent', () => {
  const r = C.evaluate({
    mount: am5,
    items: [{ name: 'OTA', g: 1600 }, { name: 'Cam', g: 410 }, { name: 'Air', g: 230 }, { name: 'zero', g: 0 }],
    fl: 250, factor: 1, ap: 51, px: 4.63,
    guide: { type: 'scope', fl: 120, px: 3.75 },
  });
  near(r.payloadKg, 2.24);
  assert.strictEqual(r.breakdown.length, 3);
  assert.strictEqual(r.breakdown[0].name, 'OTA');
  assert.strictEqual(r.overall, 'excellent');
  near(r.carryKg, 2.24 + 5.5);
});

t('evaluate: C11 on HEQ5 is poor', () => {
  const r = C.evaluate({
    mount: heq5, items: [{ name: 'OTA', g: 12500 }, { name: 'Cam', g: 700 }],
    fl: 2800, factor: 1, ap: 280, px: 3.76, guide: { type: 'oag', px: 3.75 },
  });
  assert.strictEqual(r.load.level, 'poor');
  assert.strictEqual(r.overall, 'poor');
  near(r.carryKg, 13.2 + 7.2 + 10.2);
});

console.log(`\n${n} tests passed`);
