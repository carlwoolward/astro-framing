/* Mount & payload tab. Works on the shared rigs from app.js: each rig carries an optional
 * `payload` object (mount, guiding, accessories, weights). Optics (focal length, reducer,
 * aperture, pixel size) come from the rig itself. All maths lives in payload-calc.js. */
(function () {
  'use strict';
  const P = window.PRESETS;
  const Calc = window.Calc;
  let App = null; // { state, save, renderRigs, openForm }
  const S = () => App.state();
  const $ = (sel) => document.querySelector(sel);

  const ACC_CATS = {
    controllers: 'Controller',
    focusers: 'Focuser motor',
    rotators: 'Rotator',
    filterHolders: 'Filter wheel / drawer',
    filters: 'Filters',
    heaters: 'Dew heaters',
    power: 'Power / USB hub',
    mounting: 'Dovetail / rings',
    misc: 'Other',
  };
  const LEVEL_LABEL = { excellent: 'Excellent', good: 'Good', marginal: 'Marginal', poor: 'Poor' };
  const LEVEL_ICON = { excellent: '✓', good: '✓', marginal: '!', poor: '✕' };
  const TYPE_LABEL = { gem: 'Worm-gear equatorial', strain: 'Strain-wave', tracker: 'Star tracker' };

  const find = (list, id) => list.find((x) => x.id === id);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const shortMount = (n) => n.replace(/^(Sky-Watcher|ZWO|iOptron|Celestron|Rainbow Astro|Pegasus|Losmandy|Software Bisque) /, '');

  // ---------- units (state is always metric; conversion at the edges) ----------
  const KG_LB = 2.20462, G_OZ = 28.3495;
  const imp = () => S().units === 'imperial';
  // unit 'g!' = grams shown as lb in imperial (heavy items like the telescope)
  function toDisp(v, unit) {
    if (unit === 'g!') return imp() ? { v: v / (G_OZ * 16), unit: 'lb' } : { v, unit: 'g' };
    if (imp() && unit === 'kg') return { v: v * KG_LB, unit: 'lb' };
    if (imp() && unit === 'g') return { v: v / G_OZ, unit: 'oz' };
    return { v, unit };
  }
  function fromDisp(v, unit) {
    if (unit === 'g!') return imp() ? v * G_OZ * 16 : v;
    if (imp() && unit === 'kg') return v / KG_LB;
    if (imp() && unit === 'g') return v * G_OZ;
    return v;
  }
  const inVal = (v, unit) => (Number.isFinite(v) ? +v.toFixed(unit === 'lb' || unit === 'oz' ? 1 : 2) : '');
  const fmt = (n, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : '–');
  const kg = (n) => {
    if (!imp()) return `${fmt(n, n < 10 ? 2 : 1)} kg`;
    const lb = n * KG_LB;
    return `${fmt(lb, lb < 10 ? 2 : 1)} lb`;
  };
  const wt = (g) => {
    if (!imp()) return g >= 1000 ? `${(g / 1000).toFixed(2)} kg` : `${Math.round(g)} g`;
    const oz = g / G_OZ;
    return oz >= 16 ? `${(oz / 16).toFixed(2)} lb` : `${oz.toFixed(1)} oz`;
  };

  // ---------- per-rig payload model ----------
  const fromPreset = (list, id, extra = {}) => { const p = find(list, id) || list[0]; return { preset: p.id, ...clone(p), ...extra }; };
  const scopeWeight = (id) => (find(P.scopes, id) || {}).g || 0;
  const cameraWeight = (id) => (find(P.cameras, id) || {}).g || 0;
  const reducerWeight = (f) => (!f || f === 1 ? 0 : f < 0.66 ? 230 : 350);
  const isSmart = (rig) => rig.camera === 'integrated';

  function ensure(rig) {
    if (isSmart(rig)) return null;
    if (!rig.payload) {
      const d = P.defaultPayload;
      const eff = rig.focal * (rig.reducer || 1);
      rig.payload = {
        mount: fromPreset(P.mounts, d.mount, { useCw: false }),
        guide: eff >= 1000 ? 'oag' : 'scope',
        guideScope: fromPreset(P.guideScopes, d.guideScope),
        oag: fromPreset(P.oags, d.oag),
        guideCam: fromPreset(P.guideCams, d.guideCam),
        accessories: d.accessories.map((a) => ({ cat: a.cat, qty: a.qty, ...fromPreset(P[a.cat], a.preset) })),
        scopeG: scopeWeight(rig.scope),
        reducerG: reducerWeight(rig.reducer),
        cameraG: cameraWeight(rig.camera),
      };
    }
    return rig.payload;
  }

  // Called by app.js after the rig form saves, so weights follow a changed scope/camera/reducer.
  function onRigEdited(rig, prev) {
    const p = rig.payload;
    if (!p || isSmart(rig)) return;
    if (prev.scope !== rig.scope) p.scopeG = scopeWeight(rig.scope);
    if (prev.camera !== rig.camera) p.cameraG = cameraWeight(rig.camera);
    if (prev.reducer !== rig.reducer && (prev.reducer === 1) !== (rig.reducer === 1)) p.reducerG = reducerWeight(rig.reducer);
  }

  function calcInput(rig) {
    const p = ensure(rig);
    const scopeName = (find(P.scopes, rig.scope) || {}).name;
    const camName = (find(P.cameras, rig.camera) || {}).name;
    const items = [
      { name: scopeName && rig.scope !== 'custom' ? scopeName : 'Telescope', cat: 'Telescope', g: p.scopeG },
      { name: 'Reducer / flattener', cat: 'Reducer / flattener', g: p.reducerG },
      { name: camName && rig.camera !== 'custom' ? camName : 'Main camera', cat: 'Main camera', g: p.cameraG },
    ];
    if (p.guide === 'scope') items.push({ name: p.guideScope.name || 'Guide scope', cat: 'Guide scope', g: p.guideScope.g });
    if (p.guide === 'oag') items.push({ name: p.oag.name || 'Off-axis guider', cat: 'Off-axis guider', g: p.oag.g });
    if (p.guide !== 'none') items.push({ name: p.guideCam.name || 'Guide camera', cat: 'Guide camera', g: p.guideCam.g });
    for (const a of p.accessories) {
      items.push({ name: a.qty > 1 ? `${a.name} ×${a.qty}` : a.name, cat: ACC_CATS[a.cat], g: (a.g || 0) * (a.qty || 0) });
    }
    const guide = p.guide === 'scope' ? { type: 'scope', fl: p.guideScope.fl, px: p.guideCam.px }
      : p.guide === 'oag' ? { type: 'oag', px: p.guideCam.px } : { type: 'none' };
    return { mount: p.mount, items, fl: rig.focal, factor: rig.reducer, ap: rig.aperture, px: rig.pixel, guide };
  }

  // Short summary for the rig chips. Only for rigs whose payload has been set up.
  function summary(rig) {
    if (isSmart(rig) || !rig.payload) return null;
    const r = Calc.evaluate(calcInput(rig));
    return { text: `${kg(r.payloadKg)} on ${shortMount(rig.payload.mount.name || 'mount')}`, level: r.overall, label: LEVEL_LABEL[r.overall] };
  }

  // ---------- DOM helpers ----------
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  }

  function assign(target, preset) {
    for (const k of Object.keys(target)) if (!['preset', 'useCw', 'cat', 'qty'].includes(k)) delete target[k];
    Object.assign(target, preset, { preset: preset.id });
  }

  function presetSelect(label, list, obj) {
    const sel = el('select', {
      onchange: (e) => {
        const id = e.target.value;
        if (id === 'custom') obj.preset = 'custom'; else assign(obj, clone(find(list, id)));
        changed(true);
      },
    },
    list.map((p) => el('option', { value: p.id, selected: obj.preset === p.id }, p.name)),
    el('option', { value: 'custom', selected: obj.preset === 'custom' }, 'Custom…'));
    return el('label', { class: 'field wide' }, el('span', {}, label), sel);
  }

  function num(label, obj, key, unit, opts = {}) {
    const d = toDisp(obj[key] ?? NaN, unit);
    const input = el('input', {
      type: 'number', inputmode: 'decimal', min: 0, step: opts.step || 'any',
      value: inVal(d.v, d.unit),
      oninput: (e) => { obj[key] = e.target.value === '' ? 0 : fromDisp(parseFloat(e.target.value), unit); changed(false); },
    });
    return el('label', { class: 'field' }, el('span', {}, label), el('div', { class: 'unit' }, input, el('em', {}, d.unit)));
  }
  const frow = (...kids) => el('div', { class: 'frow' }, kids);
  const card = (title, ...kids) => el('section', { class: 'pcard' }, el('h2', {}, title), ...kids);

  // ---------- form ----------
  function mountCard(p) {
    const m = p.mount;
    const kids = [
      presetSelect('Mount', P.mounts, m),
      frow(
        el('label', { class: 'field' }, el('span', {}, 'Type'),
          el('select', { onchange: (e) => { m.type = e.target.value; changed(true); } },
            Object.entries(TYPE_LABEL).map(([v, t]) => el('option', { value: v, selected: m.type === v }, t)))),
        num(m.type === 'strain' ? 'Rated payload (no CW)' : 'Rated payload', m, 'payload', 'kg'),
        m.type === 'strain' ? num('Rated payload (with CW)', m, 'payloadCw', 'kg') : null,
      ),
    ];
    if (m.type === 'strain') {
      kids.push(el('label', { class: 'pcheck' },
        el('input', { type: 'checkbox', checked: !!m.useCw, onchange: (e) => { m.useCw = e.target.checked; changed(true); } }),
        'Using a counterweight'));
    }
    kids.push(frow(num('Mount head weight', m, 'head', 'kg'),
      m.type !== 'strain' || m.useCw ? num('Counterweights', m, 'cw', 'kg') : null));
    kids.push(el('details', { class: 'adv' }, el('summary', {}, 'Tracking performance'),
      frow(num('Typical guided RMS', m, 'rms', '″'), num('Periodic error (peak-to-peak)', m, 'pe', '″'), num('PE period', m, 'pePeriod', 's'))));
    return card('Mount', ...kids.filter(Boolean));
  }

  function opticsCard(rig, p) {
    const scope = find(P.scopes, rig.scope), cam = find(P.cameras, rig.camera);
    const scopeN = rig.scope === 'custom' ? `${rig.aperture}mm aperture, ${rig.focal}mm` : scope?.name;
    const camN = rig.camera === 'custom' ? `custom camera (${rig.pixel} µm)` : cam?.name;
    const red = rig.reducer !== 1 ? ` with ${rig.reducer}× reducer` : '';
    return card('Optics and camera',
      el('p', { class: 'phint' }, `${scopeN}${red} + ${camN}. `,
        el('button', { type: 'button', class: 'linkbtn', onclick: () => App.openForm(rig) }, 'Edit rig optics')),
      frow(num('Telescope weight', p, 'scopeG', 'g!'), num('Reducer / flattener weight', p, 'reducerG', 'g'), num('Camera weight', p, 'cameraG', 'g')));
  }

  function guideCard(p) {
    const seg = el('div', { class: 'pseg', role: 'radiogroup', 'aria-label': 'Guiding method' },
      [['scope', 'Guide scope'], ['oag', 'Off-axis guider'], ['none', 'Unguided']].map(([v, t]) =>
        el('label', {}, el('input', { type: 'radio', name: 'pl-guide', value: v, checked: p.guide === v,
          onchange: () => { p.guide = v; changed(true); } }), ` ${t}`)));
    const kids = [seg];
    if (p.guide === 'scope') kids.push(presetSelect('Guide scope', P.guideScopes, p.guideScope),
      frow(num('Focal length', p.guideScope, 'fl', 'mm'), num('Weight', p.guideScope, 'g', 'g')));
    if (p.guide === 'oag') kids.push(presetSelect('Off-axis guider', P.oags, p.oag), frow(num('Weight', p.oag, 'g', 'g')));
    if (p.guide !== 'none') kids.push(presetSelect('Guide camera', P.guideCams, p.guideCam),
      frow(num('Pixel size', p.guideCam, 'px', 'µm', { step: 0.01 }), num('Weight', p.guideCam, 'g', 'g')));
    return card('Guiding', ...kids);
  }

  function accCard(p) {
    const rows = p.accessories.map((a, i) => {
      const list = P[a.cat] || [];
      const catSel = el('select', { 'aria-label': 'Category', onchange: (e) => {
        const cat = e.target.value;
        p.accessories[i] = { cat, qty: 1, ...fromPreset(P[cat], P[cat][0].id) };
        changed(true);
      } }, Object.entries(ACC_CATS).map(([v, t]) => el('option', { value: v, selected: a.cat === v }, t)));
      const itemSel = el('select', { 'aria-label': 'Item', onchange: (e) => {
        const id = e.target.value;
        if (id === 'custom') { a.preset = 'custom'; a.name = a.name || 'Custom item'; } else assign(a, clone(find(list, id)));
        changed(true);
      } },
      list.map((x) => el('option', { value: x.id, selected: a.preset === x.id }, x.name)),
      el('option', { value: 'custom', selected: a.preset === 'custom' }, 'Custom…'));
      const nameInput = a.preset === 'custom'
        ? el('input', { type: 'text', value: a.name, 'aria-label': 'Item name', oninput: (e) => { a.name = e.target.value; changed(false); } })
        : null;
      const gd = toDisp(a.g, 'g');
      const g = el('input', { type: 'number', min: 0, step: 'any', value: inVal(gd.v, gd.unit), 'aria-label': `Weight (${gd.unit})`,
        oninput: (e) => { a.g = fromDisp(parseFloat(e.target.value) || 0, 'g'); changed(false); } });
      const qty = el('input', { type: 'number', min: 0, step: 1, value: a.qty, 'aria-label': 'Quantity',
        oninput: (e) => { a.qty = parseInt(e.target.value, 10) || 0; changed(false); } });
      const del = el('button', { type: 'button', class: 'icon', title: 'Remove', 'aria-label': `Remove ${a.name}`,
        onclick: () => { p.accessories.splice(i, 1); changed(true); } }, '×');
      return el('div', { class: 'acc' }, catSel, el('div', { class: 'acc-item' }, itemSel, nameInput),
        el('div', { class: 'unit' }, g, el('em', {}, gd.unit)), el('div', { class: 'unit qty' }, el('em', {}, '×'), qty), del);
    });
    return card('Accessories',
      el('p', { class: 'phint' }, 'Controller, focuser, rotator, filters, dew heaters, power, dovetails and anything else riding on the mount.'),
      p.accessories.length
        ? el('div', { class: 'acc head' }, el('span', {}, 'Category'), el('span', {}, 'Item'), el('span', {}, 'Weight'), el('span', {}, 'Qty'), el('span'))
        : el('p', { class: 'phint' }, 'No accessories yet.'),
      ...rows,
      el('button', { type: 'button', class: 'btn', onclick: () => {
        p.accessories.push({ cat: 'misc', qty: 1, ...fromPreset(P.misc, 'cables') }); changed(true);
      } }, '+ Add item'));
  }

  // ---------- results ----------
  const badge = (level) => el('span', { class: `badge lv-${level}` }, el('b', { 'aria-hidden': 'true' }, LEVEL_ICON[level]), LEVEL_LABEL[level]);

  function gauge(r, type) {
    const bands = type === 'strain' ? [0.7, 0.85, 1.0] : [0.5, 0.66, 0.85];
    const max = Math.max(1.2, r.load.ratio * 1.08);
    const pct = (v) => `${(Math.min(v, max) / max) * 100}%`;
    const segs = [['excellent', 0, bands[0]], ['good', bands[0], bands[1]], ['marginal', bands[1], bands[2]], ['poor', bands[2], max]];
    return el('div', { class: 'gauge', role: 'img', 'aria-label': `Payload is ${Math.round(r.load.ratio * 100)}% of rated capacity` },
      el('div', { class: 'track' },
        segs.map(([l, a, b]) => el('div', { class: `band lv-${l}`, style: `left:${pct(a)};width:calc(${pct(b)} - ${pct(a)})` })),
        el('div', { class: 'rated', style: `left:${pct(1)}` }, el('span', {}, '100%')),
        el('div', { class: 'marker', style: `left:${pct(r.load.ratio)}` })),
      el('div', { class: 'gauge-legend' },
        el('span', {}, `${Math.round(r.load.ratio * 100)}% of rated payload`),
        el('span', {}, `Comfortable up to ${kg(r.load.comfortable)}`)));
  }
  const stat = (label, value, sub) => el('div', { class: 'stat' }, el('span', { class: 'lbl' }, label), el('strong', {}, value), sub ? el('span', { class: 'psub' }, sub) : null);
  const check = (title, level, note, detail) => el('div', { class: 'check-card' },
    el('div', { class: 'check-head' }, el('h3', {}, title), badge(level)), el('p', {}, note), detail ? el('p', { class: 'cdetail' }, detail) : null);

  function breakdown(r) {
    const top = r.breakdown[0] ? r.breakdown[0].g : 1;
    const total = r.payloadKg * 1000;
    return el('div', { class: 'wbars' }, r.breakdown.map((i) =>
      el('div', { class: 'wbar-row', title: `${i.cat}: ${wt(i.g)} (${((i.g / total) * 100).toFixed(0)}% of payload)` },
        el('span', { class: 'wbar-name' }, i.name),
        el('span', { class: 'wbar-track' }, el('span', { class: 'wbar', style: `width:${(i.g / top) * 100}%` })),
        el('span', { class: 'wbar-val' }, wt(i.g)))));
  }

  function renderResults(rig) {
    const p = rig.payload, m = p.mount;
    const r = Calc.evaluate(calcInput(rig));
    const unguided = Number.isFinite(r.unguidedSec)
      ? (r.unguidedSec >= 60 ? `${fmt(r.unguidedSec / 60, 1)} min` : `${fmt(r.unguidedSec, 0)} s`) : '–';
    const guideDetail = p.guide === 'none' ? `Unguided sub limit from periodic error: about ${unguided}.`
      : `Guide scale ${fmt(r.guiding.guideScale, 2)}″/px` + (p.guide === 'scope' ? ` (${fmt(r.guiding.ratio, 1)}× the imaging scale).` : '.');

    $('#pl-results').replaceChildren(
      el('section', { class: `pcard verdict lv-${r.overall}` },
        el('div', { class: 'verdict-top' },
          el('div', {}, el('span', { class: 'lbl' }, 'Overall suitability'), el('div', { class: 'verdict-badge' }, badge(r.overall))),
          el('div', { class: 'payload' },
            el('span', { class: 'lbl' }, 'Payload on mount'),
            el('strong', {}, kg(r.payloadKg)),
            el('span', { class: 'psub' }, `of ${kg(r.load.rated)} rated${m.type === 'strain' ? (m.useCw ? ' (with CW)' : ' (no CW)') : ''}`))),
        gauge(r, m.type)),
      el('section', { class: 'pcard stats' },
        stat('Image scale', `${fmt(r.scale, 2)}″/px`),
        stat('Effective focal length', `${fmt(r.effFl, 0)} mm`, `f/${fmt(r.fRatio, 1)}`),
        stat('Expected guided RMS', `${fmt(r.tracking.rms, 2)}″`),
        stat('Unguided sub limit', unguided, 'from periodic error'),
        stat('Total to carry', kg(r.carryKg), 'payload + head + counterweights')),
      el('section', { class: 'pcard checks' },
        el('h2', {}, 'Checks'),
        check('Payload', r.load.level, r.load.note,
          r.load.headroom >= 0 ? `${kg(r.load.headroom)} of headroom before leaving the comfortable range.` : `${kg(-r.load.headroom)} over the comfortable range.`),
        check('Tracking precision', r.tracking.level, r.tracking.note,
          `Expected RMS ${fmt(r.tracking.rms, 2)}″ against ${fmt(r.scale, 2)}″/px: ${fmt(r.tracking.ratio, 2)} px. Target is 0.5 px or less.`),
        check('Guiding setup', r.guiding.level, r.guiding.note, guideDetail),
        r.notes.length ? el('ul', { class: 'notes' }, r.notes.map((n) => el('li', {}, n))) : null),
      el('section', { class: 'pcard' }, el('h2', {}, 'Weight breakdown'), breakdown(r)));
  }

  // ---------- view ----------
  function currentRig() {
    const st = S();
    let rig = st.rigs.find((r) => r.id === st.payloadRig);
    if (!rig) rig = st.rigs.find((r) => !isSmart(r)) || st.rigs[0];
    if (rig) st.payloadRig = rig.id;
    return rig;
  }

  function render() {
    if (!App) return;
    const st = S();
    const rig = currentRig();
    document.querySelectorAll('input[name=units]').forEach((x) => { x.checked = x.value === st.units; });
    $('#pl-rig').replaceChildren(...st.rigs.map((r) => el('option', { value: r.id, selected: rig && r.id === rig.id }, r.name)));
    $('#pl-rig').disabled = !st.rigs.length;

    if (!rig) {
      $('#pl-inputs').replaceChildren(el('p', { class: 'pcard phint' }, 'Add a rig above to check it against a mount.'));
      $('#pl-results').replaceChildren();
      return;
    }
    if (isSmart(rig)) {
      $('#pl-inputs').replaceChildren(el('section', { class: 'pcard' }, el('h2', {}, rig.name),
        el('p', { class: 'phint' }, 'Smart telescopes have their own built-in mount, so there is no payload to check. Pick another rig above.')));
      $('#pl-results').replaceChildren();
      return;
    }
    const p = ensure(rig);
    $('#pl-inputs').replaceChildren(mountCard(p), opticsCard(rig, p), guideCard(p), accCard(p));
    renderResults(rig);
  }

  function changed(rebuild) {
    if (rebuild) render(); else renderResults(currentRig());
    App.save();
    App.renderRigs();
  }

  function init(api) {
    App = api;
    $('#pl-rig').addEventListener('change', (e) => { S().payloadRig = e.target.value; render(); App.save(); App.renderRigs(); });
    document.querySelectorAll('input[name=units]').forEach((x) =>
      x.addEventListener('change', (e) => { S().units = e.target.value; render(); App.save(); App.renderRigs(); }));
  }

  window.PayloadUI = { init, render, summary, onRigEdited, ensure, isSmart };
})();
