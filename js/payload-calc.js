/* Mount & payload maths. Pure functions, shared by the browser and Node tests. */
(function (root) {
  'use strict';

  const LEVELS = ['excellent', 'good', 'marginal', 'poor'];
  const worst = (...ls) => LEVELS[Math.max(...ls.map((l) => LEVELS.indexOf(l)))];

  // Load thresholds as fraction of rated payload, per mount type.
  // Worm-gear GEMs and trackers are rated optimistically, so imaging wants ~50–66%.
  // Strain-wave ratings are closer to real imaging capacity.
  const LOAD_BANDS = {
    gem:     [0.5, 0.66, 0.85],
    tracker: [0.5, 0.66, 0.85],
    strain:  [0.7, 0.85, 1.0],
  };

  const imageScale = (pxUm, flMm) => (flMm > 0 ? (206.265 * pxUm) / flMm : NaN);

  function band(value, [a, b, c]) {
    if (value <= a) return 'excellent';
    if (value <= b) return 'good';
    if (value <= c) return 'marginal';
    return 'poor';
  }

  function ratedPayload(m) {
    if (m.type === 'strain' && m.useCw && m.payloadCw) return m.payloadCw;
    return m.payload;
  }

  function loadCheck(payloadKg, m) {
    const rated = ratedPayload(m);
    const ratio = rated > 0 ? payloadKg / rated : Infinity;
    const bands = LOAD_BANDS[m.type] || LOAD_BANDS.gem;
    const level = band(ratio, bands);
    const comfortable = rated * bands[1]; // top of "good"
    let note;
    if (ratio > 1) note = 'Over the rated payload. Expect poor tracking and strain on the gears.';
    else if (level === 'poor') note = 'Near the limit for imaging. Guiding will suffer, especially in wind.';
    else if (level === 'marginal') note = 'Workable on calm nights with good balance, but little headroom.';
    else if (level === 'good') note = 'Comfortable imaging load.';
    else note = 'Plenty of headroom.';
    return { rated, ratio, level, comfortable, headroom: comfortable - payloadKg, note };
  }

  // Guided RMS expected on this rig. Mount base RMS degrades as load rises past the
  // comfortable point, and long focal lengths add windage/flexure sensitivity.
  function expectedRms(m, loadRatio, effFl) {
    const bands = LOAD_BANDS[m.type] || LOAD_BANDS.gem;
    const over = Math.max(0, loadRatio - bands[0]);
    const loadPenalty = 1 + 1.2 * over;
    const flPenalty = effFl > 1200 ? 1 + 0.1 * ((effFl - 1200) / 1000) : 1;
    return m.rms * loadPenalty * flPenalty;
  }

  // Rule of thumb: total guided RMS should be ≤ half the imaging scale.
  function trackingCheck(rms, scale) {
    const ratio = rms / scale;
    const level = band(ratio, [0.5, 0.75, 1.0]);
    let note;
    if (level === 'excellent') note = 'Guiding error well under half a pixel. Stars stay round.';
    else if (level === 'good') note = 'Slightly above the half-pixel target. Round stars on good nights.';
    else if (level === 'marginal') note = 'Guiding error near one pixel. Expect some elongation; binning helps.';
    else note = 'Guiding error exceeds a pixel. Stars will be soft or elongated at this image scale.';
    return { rms, ratio, level, note };
  }

  function guideCheck(guide, mainScale, effFl) {
    if (guide.type === 'none') {
      return {
        level: effFl > 400 ? 'poor' : effFl > 250 ? 'marginal' : 'good',
        note: effFl > 400
          ? 'Unguided at this focal length limits you to short subs. A guider is strongly recommended.'
          : 'Unguided works at short focal lengths with good polar alignment. Keep subs short.',
      };
    }
    if (guide.type === 'oag') {
      return {
        guideScale: imageScale(guide.px, effFl),
        ratio: guide.px / guide.mainPx,
        level: 'excellent',
        note: 'Off-axis guider sees through the main optics: no differential flexure.',
      };
    }
    const guideScale = imageScale(guide.px, guide.fl);
    const ratio = guideScale / mainScale;
    let level = band(ratio, [3, 5, 8]);
    let note;
    if (level === 'excellent') note = 'Guide scale is well matched to the imaging scale.';
    else if (level === 'good') note = 'Fine thanks to sub-pixel centroiding.';
    else if (level === 'marginal') note = 'Guide scale is coarse for this imaging scale. A longer guide scope or smaller-pixel guide camera would help.';
    else note = 'Guide scale is far too coarse. Use a longer guide scope or an off-axis guider.';
    if (effFl >= 1000) {
      level = worst(level, 'marginal');
      note += ' At this focal length differential flexure is a risk; an off-axis guider is recommended.';
    }
    return { guideScale, ratio, level, note };
  }

  // Max unguided exposure before periodic error drifts the star by one pixel.
  // PE is modelled as a sinusoid: peak drift rate = π × PE(p-p) / period.
  function unguidedLimit(m, scale) {
    if (!(m.pe > 0) || !(m.pePeriod > 0)) return NaN;
    const rate = (Math.PI * m.pe) / m.pePeriod; // ″/s
    return scale / rate;
  }

  function evaluate(rig) {
    const items = rig.items.filter((i) => i.g > 0);
    const payloadG = items.reduce((s, i) => s + i.g, 0);
    const payloadKg = payloadG / 1000;
    const m = rig.mount;

    const effFl = rig.fl * (rig.factor || 1);
    const scale = imageScale(rig.px, effFl);
    const fRatio = rig.ap > 0 ? effFl / rig.ap : NaN;

    const load = loadCheck(payloadKg, m);
    const rms = expectedRms(m, load.ratio, effFl);
    const tracking = trackingCheck(rms, scale);
    const guiding = guideCheck({ ...rig.guide, mainPx: rig.px }, scale, effFl);
    const unguidedSec = unguidedLimit(m, scale);

    const notes = [];
    if (m.type === 'strain' && !m.useCw && effFl >= 1000) {
      notes.push('Strain-wave mounts without a counterweight are sensitive to long lever arms. A counterweight adds stability for long tubes.');
    }
    if (m.type === 'tracker' && effFl > 400) {
      notes.push('Star trackers are designed for lenses and small refractors. This focal length is beyond what they track reliably.');
    }
    if (scale < 0.6) {
      notes.push('Image scale under 0.6″/px is oversampled for typical seeing. Consider binning 2×2 or a reducer.');
    }

    const overall = worst(load.level, tracking.level, guiding.level);
    const counterweightKg = m.type === 'strain' && !m.useCw ? 0 : (m.cw || 0);
    const carryKg = payloadKg + (m.head || 0) + counterweightKg;

    return {
      payloadKg,
      breakdown: items.slice().sort((a, b) => b.g - a.g),
      effFl, scale, fRatio,
      load, tracking, guiding, unguidedSec,
      notes, overall, carryKg,
    };
  }

  const api = { evaluate, imageScale, loadCheck, trackingCheck, guideCheck, unguidedLimit, expectedRms, ratedPayload, LEVELS, worst };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
