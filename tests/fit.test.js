// Run: node tests/fit.test.js
const assert = require('assert');
const F = require('../js/fit.js');

const redcat294 = { aperture: 51, focal: 250, reducer: 1, pixel: 4.63, w: 4144, h: 2822 };
const c6r294 = { aperture: 150, focal: 1500, reducer: 0.63, pixel: 4.63, w: 4144, h: 2822 };
const g1 = F.rigGeometry(redcat294, 2.5);
const g2 = F.rigGeometry(c6r294, 2.5);

assert(Math.abs(g1.scale - 3.82) < 0.01, 'RedCat 294 scale');
assert(Math.abs(g1.W / 60 - 4.40) < 0.02 && Math.abs(g1.H / 60 - 2.99) < 0.02, 'RedCat 294 field');
assert.strictEqual(F.assess({ maj: 190, mnr: 60 }, g1).verdict, 'sweet', 'M31 on RedCat');
assert.strictEqual(F.assess({ maj: 300, mnr: 120 }, g1).verdict, 'mosaic', 'Heart+Soul on RedCat');
assert.strictEqual(F.assess({ maj: 11, mnr: 7 }, g1).verdict, 'poor', 'M51 on RedCat');
assert.strictEqual(F.assess({ maj: 29, mnr: 27 }, g2).verdict, 'sweet', 'M101 on C6 0.63x');
assert.deepStrictEqual(F.assess({ maj: 85, mnr: 60 }, g2).panels, [2, 2], 'M42 mosaic on C6');
assert.strictEqual(F.maxAltitude(-63, 35), -8, 'Coalsack never rises at 35N');
console.log('fit tests passed');
