(function () {
  const OBJ = window.OBJECTS, PRE = window.PRESETS, Fit = window.Fit;
  const COLORS = { sweet: '#0ca30c', good: '#1baf7a', fair: '#eda100', tight: '#ec835a', mosaic: '#d03b3b', poor: '#58575a' };
  const STORE = 'framing-finder.v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- state ----------
  const defaults = {
    rigs: PRE.defaultRigs.map((r, i) => Object.assign({ id: 'r' + i, on: true }, r)),
    lat: 35, seeing: 2.5,
    tab: 'targets', payloadRig: '',
    units: /^en-(US|LR|MM)$/i.test(navigator.language || '') ? 'imperial' : 'metric',
    f: { q: '', cats: ['Messier', 'Caldwell', 'Other'], type: '', minalt: 10, rig: '', level: '', sort: 'size-desc' }
  };
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.rigs) return Object.assign({}, defaults, s, { f: Object.assign({}, defaults.f, s.f) }); } catch (e) {}
    return JSON.parse(JSON.stringify(defaults));
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }

  const activeRigs = () => S.rigs.filter((r) => r.on);
  const geo = (r) => Fit.rigGeometry(r, S.seeing);

  // ---------- rigs ----------
  function renderRigs() {
    const n = S.rigs.length;
    $('rig-list').innerHTML = S.rigs.map((r, i) => {
      const g = geo(r);
      const pl = window.PayloadUI.summary(r);
      const plLine = pl ? `<div class="spec pl">${esc(pl.text)} · <span class="lv-${pl.level}">${pl.label}</span></div>` : '';
      const sel = S.tab === 'payload' && r.id === S.payloadRig ? ' sel' : '';
      return `<div class="rig ${r.on ? '' : 'off'}${sel}" data-id="${r.id}" draggable="true">
        <span class="grip" aria-hidden="true" title="Drag to reorder">⋮⋮</span>
        <label class="switch" title="${r.on ? 'Shown: click to hide this column' : 'Hidden: click to show this column'}">
          <input type="checkbox" ${r.on ? 'checked' : ''} aria-label="Show ${esc(r.name)} column" data-act="toggle"><i></i></label>
        <div><b>${esc(r.name)}</b><div class="spec">${(g.W / 60).toFixed(2)}° × ${(g.H / 60).toFixed(2)}° · ${g.scale.toFixed(2)}″/px · f/${g.fratio.toFixed(1)}</div>${plLine}</div>
        <span class="move">
          <button class="btn small" data-act="left" aria-label="Move ${esc(r.name)} left" ${i === 0 ? 'disabled' : ''}>‹</button><button class="btn small" data-act="right" aria-label="Move ${esc(r.name)} right" ${i === n - 1 ? 'disabled' : ''}>›</button>
        </span>
        <button class="btn small" data-act="edit">Edit</button><button class="btn small" data-act="del" aria-label="Remove ${esc(r.name)}">✕</button>
      </div>`;
    }).join('');
  }
  function moveRig(from, to) {
    if (from === to || from < 0 || to < 0 || to >= S.rigs.length) return;
    const [r] = S.rigs.splice(from, 1); S.rigs.splice(to, 0, r);
    save(); refreshAll();
  }
  $('rig-list').addEventListener('click', (e) => {
    const el = e.target.closest('.rig'); if (!el) return;
    const i = S.rigs.findIndex((x) => x.id === el.dataset.id); const r = S.rigs[i];
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'left' || act === 'right') {
      moveRig(i, act === 'left' ? i - 1 : i + 1);
      $('rig-list').querySelector(`[data-id="${r.id}"] [data-act="${act}"]:not(:disabled)`)?.focus();
      return;
    }
    if (act === 'toggle') r.on = e.target.checked;
    else if (act === 'del') { if (!confirm(`Remove "${r.name}"?`)) return; S.rigs = S.rigs.filter((x) => x !== r); }
    else if (act === 'edit') return openForm(r);
    else if (S.tab === 'payload' && !e.target.closest('button,label,input')) { S.payloadRig = r.id; window.PayloadUI.render(); save(); renderRigs(); return; }
    else return;
    save(); refreshAll();
  });
  // Drag-and-drop reordering. Rig order is column order in the list.
  let dragId = null;
  const clearDrop = () => $('rig-list').querySelectorAll('.drop-before,.drop-after').forEach((x) => x.classList.remove('drop-before', 'drop-after'));
  $('rig-list').addEventListener('dragstart', (e) => {
    const el = e.target.closest('.rig'); if (!el) return;
    dragId = el.dataset.id; el.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId);
  });
  $('rig-list').addEventListener('dragover', (e) => {
    const el = e.target.closest('.rig'); if (!dragId || !el) return;
    e.preventDefault(); clearDrop();
    if (el.dataset.id === dragId) return;
    const b = el.getBoundingClientRect();
    el.classList.add(e.clientX < b.left + b.width / 2 ? 'drop-before' : 'drop-after');
  });
  $('rig-list').addEventListener('drop', (e) => {
    const el = e.target.closest('.rig'); if (!dragId || !el) return;
    e.preventDefault();
    const after = el.classList.contains('drop-after');
    const from = S.rigs.findIndex((x) => x.id === dragId);
    let to = S.rigs.findIndex((x) => x.id === el.dataset.id) + (after ? 1 : 0);
    if (from < to) to--;
    dragId = null; clearDrop(); moveRig(from, to);
  });
  $('rig-list').addEventListener('dragend', () => { dragId = null; clearDrop(); $('rig-list').querySelectorAll('.dragging').forEach((x) => x.classList.remove('dragging')); });

  // ---------- rig form ----------
  let editing = null;
  $('f-scope').innerHTML = PRE.scopes.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  $('f-cam').innerHTML = PRE.cameras.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  function formRig() {
    const sc = PRE.scopes.find((s) => s.id === $('f-scope').value);
    const cm = PRE.cameras.find((c) => c.id === $('f-cam').value);
    const r = { scope: sc.id, aperture: +$('f-ap').value, focal: +$('f-fl').value, reducer: +$('f-red').value || 1 };
    if (sc.integrated) Object.assign(r, { camera: 'integrated', pixel: sc.integrated.pixel, w: sc.integrated.w, h: sc.integrated.h, reducer: 1 });
    else Object.assign(r, { camera: cm.id, pixel: +$('f-pix').value, w: +$('f-w').value, h: +$('f-h').value });
    return r;
  }
  function syncForm(fromPreset) {
    const sc = PRE.scopes.find((s) => s.id === $('f-scope').value);
    const cm = PRE.cameras.find((c) => c.id === $('f-cam').value);
    if (fromPreset && sc.id !== 'custom') { $('f-ap').value = sc.aperture; $('f-fl').value = sc.focal; }
    if (fromPreset && cm.id !== 'custom') { $('f-pix').value = cm.pixel; $('f-w').value = cm.w; $('f-h').value = cm.h; }
    document.querySelectorAll('.custom-scope').forEach((el) => (el.hidden = sc.id !== 'custom'));
    document.querySelectorAll('.not-smart').forEach((el) => (el.hidden = !!sc.integrated));
    document.querySelectorAll('.custom-cam').forEach((el) => (el.hidden = !!sc.integrated || cm.id !== 'custom'));
    const r = formRig();
    if (r.aperture > 0 && r.focal > 0 && r.pixel > 0 && r.w > 0 && r.h > 0) {
      const g = geo(r);
      $('f-preview').textContent = `${(g.W / 60).toFixed(2)}° × ${(g.H / 60).toFixed(2)}° field · ${g.scale.toFixed(2)}″/px · ${g.fl.toFixed(0)}mm f/${g.fratio.toFixed(1)}`;
      if (!$('f-name').dataset.touched) {
        const scN = sc.id === 'custom' ? `${r.aperture}mm ${r.focal}mm` : sc.name.replace(/^(ZWO|William Optics|Askar|Sky-Watcher|Celestron) /, '');
        const red = !sc.integrated && r.reducer !== 1 ? ` ${r.reducer}x` : '';
        const camN = sc.integrated ? '' : ' + ' + (cm.id === 'custom' ? 'custom camera' : cm.name.replace(/^ZWO ASI/, '').replace(/ \(Pro\)| Pro$/, ''));
        $('f-name').value = scN + red + camN;
      }
    } else $('f-preview').textContent = '';
  }
  function openForm(r) {
    editing = r || null;
    $('f-name').dataset.touched = r ? '1' : '';
    $('f-scope').value = r ? r.scope : 'redcat51';
    $('f-cam').value = r ? (r.camera === 'integrated' ? 'asi294mc' : r.camera) : 'asi2600mc';
    syncForm(!r);
    if (r) { $('f-ap').value = r.aperture; $('f-fl').value = r.focal; $('f-red').value = r.reducer; $('f-pix').value = r.pixel; $('f-w').value = r.w; $('f-h').value = r.h; $('f-name').value = r.name; syncForm(false); }
    $('f-error').hidden = true; $('rig-form').hidden = false; $('rig-form').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('f-scope').focus({ preventScroll: true });
  }
  $('add-rig').onclick = () => openForm(null);
  $('f-cancel').onclick = () => { $('rig-form').hidden = true; };
  ['f-scope', 'f-cam'].forEach((id) => $(id).addEventListener('change', () => syncForm(true)));
  ['f-ap', 'f-fl', 'f-red', 'f-pix', 'f-w', 'f-h'].forEach((id) => $(id).addEventListener('input', () => { syncForm(false); $('f-error').hidden = true; }));
  $('f-name').addEventListener('input', () => { $('f-name').dataset.touched = '1'; });
  $('rig-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const r = formRig(); const name = $('f-name').value.trim();
    const bad = !(r.aperture >= 10 && r.focal >= 20 && r.pixel >= 0.5 && r.w >= 100 && r.h >= 100 && r.reducer >= 0.2);
    if (bad || !name) { $('f-error').textContent = bad ? 'Check the numbers: every field needs a sensible positive value.' : 'Give the rig a name.'; $('f-error').hidden = false; return; }
    r.name = name;
    if (editing) {
      const prev = { scope: editing.scope, camera: editing.camera, reducer: editing.reducer };
      Object.assign(editing, r);
      window.PayloadUI.onRigEdited(editing, prev);
    } else S.rigs.push(Object.assign({ id: 'r' + Date.now(), on: true }, r));
    $('rig-form').hidden = true; save(); refreshAll();
  });

  // ---------- filters ----------
  const types = [...new Set(OBJ.map((o) => o.type))].sort();
  $('type').innerHTML += types.map((t) => `<option>${esc(t)}</option>`).join('');
  $('cat-chips').innerHTML = ['Messier', 'Caldwell', 'Other'].map((c) => `<button class="chip" data-cat="${c}">${c === 'Other' ? 'Extras' : c}</button>`).join('');
  $('cat-chips').addEventListener('click', (e) => {
    const c = e.target.dataset.cat; if (!c) return;
    S.f.cats = S.f.cats.includes(c) ? S.f.cats.filter((x) => x !== c) : S.f.cats.concat(c);
    save(); renderList();
  });
  const bind = (id, key, ev = 'input', num = false) => $(id).addEventListener(ev, () => { S.f[key] = num ? +$(id).value : $(id).value; save(); renderList(); });
  bind('q', 'q'); bind('type', 'type', 'change'); bind('minalt', 'minalt', 'input', true); bind('fits-rig', 'rig', 'change');
  bind('fits-level', 'level', 'change'); bind('sort', 'sort', 'change');
  $('lat').addEventListener('input', () => { const v = parseFloat($('lat').value); if (isFinite(v) && v >= -90 && v <= 90) { S.lat = v; save(); renderList(); } });
  $('seeing').addEventListener('input', () => { const v = parseFloat($('seeing').value); if (v >= 0.5 && v <= 6) { S.seeing = v; save(); refreshAll(); } });

  function syncControls() {
    $('q').value = S.f.q; $('type').value = S.f.type; $('minalt').value = S.f.minalt; $('fits-level').value = S.f.level; $('sort').value = S.f.sort;
    $('lat').value = S.lat; $('seeing').value = S.seeing;
    $('fits-rig').innerHTML = '<option value="">Any rig</option>' + activeRigs().map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('');
    if (!activeRigs().some((r) => r.id === S.f.rig)) S.f.rig = '';
    $('fits-rig').value = S.f.rig;
    document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', S.f.cats.includes(c.dataset.cat)));
  }

  // ---------- list ----------
  const LEVEL_MIN = { sweet: 5, good: 4, fair: 2 };
  function catNum(o) { const m = o.id.match(/^([MCX])(\d+)/); return { M: 0, C: 1000, X: 2000 }[m[1]] + +m[2]; }

  function renderList() {
    syncControls();
    const rigs = activeRigs(); const geos = rigs.map(geo);
    document.documentElement.style.setProperty('--rigs', Math.max(rigs.length, 1));
    $('list-head').innerHTML = '<div></div><div>Target</div>' + rigs.map((r, i) => `<div title="${esc(r.name)}">${esc(r.name)}<br><span class="muted">${(geos[i].W / 60).toFixed(1)}° × ${(geos[i].H / 60).toFixed(1)}°</span></div>`).join('');
    const q = S.f.q.trim().toLowerCase().replace(/\s+/g, '');
    const fr = S.f.rig ? rigs.findIndex((r) => r.id === S.f.rig) : -1;
    let rows = OBJ.map((o) => {
      const a = geos.map((g) => Fit.assess(o, g));
      return { o, a, alt: Fit.maxAltitude(o.dec, S.lat) };
    }).filter(({ o, a, alt }) => {
      if (!S.f.cats.includes(o.catalog)) return false;
      if (S.f.type && o.type !== S.f.type) return false;
      if (alt < S.f.minalt) return false;
      if (q && !(o.name + o.cat + o.id).toLowerCase().replace(/\s+/g, '').includes(q)) return false;
      if (S.f.level) {
        const need = LEVEL_MIN[S.f.level];
        const pool = fr >= 0 ? [a[fr]] : a;
        if (!pool.some((x) => Fit.RANK[x.verdict] >= need)) return false;
      }
      return true;
    });
    const s = S.f.sort;
    if (s === 'size-asc') rows.sort((x, y) => x.o.maj - y.o.maj);
    else if (s === 'catalog') rows.sort((x, y) => catNum(x.o) - catNum(y.o));
    else if (s === 'name') rows.sort((x, y) => x.o.name.localeCompare(y.o.name));
    else if (s === 'best') {
      const k = fr >= 0 ? fr : 0;
      rows.sort((x, y) => (Fit.RANK[y.a[k]?.verdict] ?? 0) - (Fit.RANK[x.a[k]?.verdict] ?? 0) || Math.abs(0.6 - (x.a[k]?.fill ?? 0)) - Math.abs(0.6 - (y.a[k]?.fill ?? 0)));
    } else rows.sort((x, y) => y.o.maj - x.o.maj);
    $('count').textContent = `${rows.length} of ${OBJ.length} targets`;
    $('list').innerHTML = rows.length ? rows.map(rowHtml(rigs)).join('') : '<p class="panel muted">No targets match these filters. Try lowering the minimum altitude or widening the fit filter.</p>';
  }

  function sizeStr(o) { return o.maj >= 60 ? `${(o.maj / 60).toFixed(1)}°` : `${+o.maj.toPrecision(3)}′`; }
  const rowHtml = (rigs) => ({ o, a, alt }) => {
    const altTxt = alt < 0 ? '<span class="never">never rises</span>' : alt < 20 ? `<span class="warn">max ${alt.toFixed(0)}° alt</span>` : `max ${alt.toFixed(0)}° alt`;
    const cells = a.map((x, i) => {
      const w = Math.min(x.fill / 1.3, 1) * 100;
      const extra = x.verdict === 'mosaic' ? ` ${x.panels[0]}×${x.panels[1]}` : ` ${Math.round(x.fill * 100)}%`;
      return `<div class="cell" title="${esc(rigs[i].name)}: ${Fit.LABEL[x.verdict]}, fills ${Math.round(x.fill * 100)}% of frame, ~${Math.round(x.px)} px across">
        <span class="rn">${esc(rigs[i].name)}</span>
        <div class="bar"><i style="width:${w}%;background:${COLORS[x.verdict]}"></i></div>
        <div class="lab"><b style="color:${COLORS[x.verdict]}">${Fit.LABEL[x.verdict]}</b>${extra}</div></div>`;
    }).join('');
    const cat = o.cat.split(' · ');
    return `<div class="row obj" data-id="${o.id}" tabindex="0" aria-expanded="false">
      <img class="thumb ${o.thumbGeneric ? 'generic' : ''}" src="img/thumbs/${o.thumb}.webp" alt="" loading="lazy">
      <div class="name"><b>${esc(o.name)}</b><div class="meta">${esc(cat.join(' · '))}</div>
        <div class="meta">${sizeStr(o)} · ${esc(o.type)} · ${altTxt}</div></div>
      <div class="cells">${cells}</div></div>`;
  };

  // ---------- framing preview ----------
  const imgCache = {};
  function loadImg(src) { return imgCache[src] || (imgCache[src] = new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; })); }
  function toggleDetail(row) {
    const open = row.querySelector('.detail');
    if (open) { open.remove(); row.setAttribute('aria-expanded', 'false'); return; }
    row.setAttribute('aria-expanded', 'true');
    const o = OBJ.find((x) => x.id === row.dataset.id); const rigs = activeRigs();
    const d = document.createElement('div'); d.className = 'detail';
    d.innerHTML = rigs.map((r, i) => `<div class="frame"><canvas width="220" height="150" data-i="${i}"></canvas><span>${esc(r.name)}</span></div>`).join('')
      || '<span class="muted">Add or enable a rig to see framing previews.</span>';
    row.appendChild(d);
    loadImg(`img/thumbs/${o.thumb}.webp`).then((im) => d.querySelectorAll('canvas').forEach((cv) => drawFrame(cv, o, geo(rigs[+cv.dataset.i]), im)));
  }
  // Draws the object (illustration + true-size ellipse) inside the rig's field. If the object overflows, zooms out and shows mosaic panels.
  function drawFrame(cv, o, g, im) {
    const dpr = window.devicePixelRatio || 1, CW = 220, CH = 150;
    cv.width = CW * dpr; cv.height = CH * dpr; cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const a = Fit.assess(o, g);
    const [nx, ny] = a.panels;
    const tW = g.W * (1 + 0.85 * (nx - 1)), tH = g.H * (1 + 0.85 * (ny - 1));
    const viewW = Math.max(tW, tH * CW / CH, o.maj * 1.15, (o.mnr * 1.15) * CW / CH) * 1.06;
    const k = CW / viewW; // px per arcmin
    c.fillStyle = '#000'; c.fillRect(0, 0, CW, CH);
    const ow = Math.max(o.maj * k, 2), oh = Math.max(o.mnr * k, 2);
    if (im) { const s = ow / 0.8; c.save(); c.globalAlpha = 0.9; c.drawImage(im, CW / 2 - s / 2, CH / 2 - s / 2, s, s); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([3, 3]); c.beginPath(); c.ellipse(CW / 2, CH / 2, ow / 2, oh / 2, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    const fw = g.W * k, fh = g.H * k;
    c.strokeStyle = COLORS[a.verdict]; c.lineWidth = 2;
    if (a.verdict === 'mosaic') {
      const stepX = fw * 0.85, stepY = fh * 0.85;
      const tw = fw + stepX * (nx - 1), th = fh + stepY * (ny - 1);
      for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) c.strokeRect(CW / 2 - tw / 2 + x * stepX, CH / 2 - th / 2 + y * stepY, fw, fh);
    } else c.strokeRect(CW / 2 - fw / 2, CH / 2 - fh / 2, fw, fh);
    c.fillStyle = '#ddd'; c.font = '11px system-ui, sans-serif';
    c.fillText(a.verdict === 'mosaic' ? `${a.panels[0]}×${a.panels[1]} mosaic` : `${Fit.LABEL[a.verdict]} · ${Math.round(a.fill * 100)}%`, 6, CH - 7);
  }
  $('list').addEventListener('click', (e) => { const row = e.target.closest('.row.obj'); if (row && !e.target.closest('.detail')) toggleDetail(row); });
  $('list').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('row')) { e.preventDefault(); toggleDetail(e.target); } });

  $('legend').innerHTML = Object.entries({ sweet: 'Sweet spot: fills 30–90%', good: 'Good: smaller, plenty of detail', fair: 'Fair', tight: 'Tight: 90–105%', mosaic: 'Too big: mosaic', poor: 'Too small' })
    .map(([k, t]) => `<span><i style="background:${COLORS[k]}"></i>${t}</span>`).join('');
  $('minalt').addEventListener('input', () => { $('minalt-o').textContent = $('minalt').value + '°'; });

  // ---------- tabs ----------
  function showTab(tab) {
    S.tab = tab;
    document.querySelectorAll('.tabs [role=tab]').forEach((b) => {
      const on = b.dataset.tab === tab;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    $('targets-view').hidden = tab !== 'targets';
    $('payload-view').hidden = tab !== 'payload';
    document.querySelectorAll('.targets-only').forEach((el) => (el.hidden = tab !== 'targets'));
    $('rig-hint').textContent = tab === 'payload' ? 'Click a rig to check it on the mount.' : 'Each enabled rig is a column in the list.';
  }
  document.querySelectorAll('.tabs [role=tab]').forEach((b) => b.addEventListener('click', () => { showTab(b.dataset.tab); window.PayloadUI.render(); save(); renderRigs(); }));
  document.querySelector('.tabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tabs = [...document.querySelectorAll('.tabs [role=tab]')];
    const i = tabs.findIndex((b) => b.dataset.tab === S.tab);
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.click(); next.focus();
  });

  function refreshAll() { window.PayloadUI.render(); renderRigs(); renderList(); $('minalt-o').textContent = S.f.minalt + '°'; }
  window.PayloadUI.init({ state: () => S, save, renderRigs, openForm });
  showTab(S.tab === 'payload' ? 'payload' : 'targets');
  refreshAll();
})();
