// Pure framing / suitability logic. No DOM. Works in the browser (window.Fit) and Node (module.exports).
(function (root) {
  const ARCMIN_PER_RAD = 3437.747;

  // rig: { aperture mm, focal mm, reducer, pixel µm, w px, h px }
  function rigGeometry(rig, seeing) {
    const fl = rig.focal * (rig.reducer || 1);
    const scale = 206.265 * rig.pixel / fl;                 // arcsec / px
    const W = (rig.w * rig.pixel / 1000) / fl * ARCMIN_PER_RAD; // arcmin, long side
    const H = (rig.h * rig.pixel / 1000) / fl * ARCMIN_PER_RAD; // arcmin, short side
    const long = Math.max(W, H), short = Math.min(W, H);
    const dawes = 116 / rig.aperture;                         // arcsec
    // Effective star FWHM: ~2 px sampling, seeing and diffraction added in quadrature.
    const fwhm = Math.sqrt((2 * scale) ** 2 + seeing ** 2 + dawes ** 2);
    return { fl, scale, W: long, H: short, fwhm, fratio: fl / rig.aperture };
  }

  // Verdict thresholds. fill = share of the frame the object occupies (long axis on long side, short on short).
  const T = { sweetMin: 0.30, sweetMax: 0.90, tightMax: 1.05, goodRes: 200, fairRes: 90 };

  function assess(obj, geo) {
    const fill = Math.max(obj.maj / geo.W, obj.mnr / geo.H);
    let v;
    if (fill > T.tightMax) v = 'mosaic';
    else if (fill > T.sweetMax) v = 'tight';
    else if (fill >= T.sweetMin) v = 'sweet';
    else {
      const resEl = obj.maj * 60 / geo.fwhm; // resolution elements across the object
      v = resEl >= T.goodRes ? 'good' : resEl >= T.fairRes ? 'fair' : 'poor';
    }
    const ov = 0.85; // 15% panel overlap
    const panels = v === 'mosaic'
      ? [Math.max(1, Math.ceil((obj.maj - geo.W) / (geo.W * ov)) + 1), Math.max(1, Math.ceil((obj.mnr - geo.H) / (geo.H * ov)) + 1)]
      : [1, 1];
    return { verdict: v, fill, px: obj.maj * 60 / geo.scale, panels };
  }

  const RANK = { sweet: 5, good: 4, tight: 3, fair: 2, mosaic: 1, poor: 0 };
  const LABEL = { sweet: 'Sweet spot', good: 'Good', tight: 'Tight', fair: 'Fair', mosaic: 'Mosaic', poor: 'Too small' };

  function maxAltitude(dec, lat) { return 90 - Math.abs(lat - dec); }

  const api = { rigGeometry, assess, maxAltitude, RANK, LABEL, T };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fit = api;
})(typeof window !== 'undefined' ? window : globalThis);
