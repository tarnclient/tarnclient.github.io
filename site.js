/* The website's own small script. It loads nothing, stores one mark in this tab (opening seen) and sends nothing. */
(() => {
  const R = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches; R.classList.add('js');
  const home = document.currentScript.dataset.page === '/'; let first = home && !calm && !location.hash;
  try { if (sessionStorage.tarnSeen) first = false; else sessionStorage.tarnSeen = 1; } catch { }
  if (first) { R.classList.add('opening'); setTimeout(() => R.classList.remove('opening'), 6000); } // never stuck behind it
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], el = (t, c) => Object.assign(document.createElement(t), { className: c }), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seen = (e, f) => { let on = false; new IntersectionObserver(l => { const v = l.at(-1).isIntersecting; if (v !== on) f(on = v); }, { threshold: .05 }).observe(e); };

  /* the opening: the logo builds itself, the sun comes up in it, then blocks fall away and the logo moves to its place in the menu */
  function opening() {
    const o = el('div', 'intro'), c = el('canvas', ''), nav = $('nav .word'), w = nav.cloneNode(true), skip = el('button', 'skipper'); w.setAttribute('viewBox', '90 470 1060 340'); w.classList.add('big'); skip.type = 'button'; skip.textContent = 'Skip'; o.append(c, w, skip); document.body.append(o); R.classList.add('ready');
    const ease = 'cubic-bezier(.2,.8,.2,1)', go = (e, k, delay, duration, easing = ease) => e.animate(k, { delay, duration, easing, fill: 'both' });
    const W = innerWidth, H = innerHeight, S = Math.max(44, Math.ceil(Math.max(W, H) / 22)), g = c.getContext('2d'); c.width = W; c.height = H; const cells = [];
    for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) { const u = (x + S / 2) / W, v = (y + S / 2) / H, corner = Math.max(1 - Math.hypot(u, v) * 2.1, 1 - Math.hypot(1 - u, 1 - v) * 2.1), r = Math.random(); cells.push({ x, y, d: Math.hypot((u - .5) * W, (v - .5) * H) / Math.hypot(W, H) * 840 + r * 150, lit: corner > .12 && r < corner * .75 ? .12 + corner * Math.random() * .8 : 0, at: r * 700 }); }
    const base = () => { g.fillStyle = '#0f1114'; g.fillRect(0, 0, W, H); }; let t0 = performance.now(), leave = 0, done = false; base();
    const draw = now => { if (done) return; const t = now - t0;
      if (!leave) { base(); for (const q of cells) if (q.lit) { g.globalAlpha = q.lit * clamp((t - q.at) / 420, 0, 1); g.fillStyle = '#ffc533'; g.fillRect(q.x, q.y, S, S); } g.globalAlpha = 1; }
      else { const k = now - leave; g.clearRect(0, 0, W, H); let left = 0; for (const q of cells) { const p = clamp((k - q.d) / 260, 0, 1); if (p >= 1) continue; left++; const s = S * (1 - p * p), m = (S - s) / 2; g.fillStyle = p > .02 && q.at < 190 ? '#ffc533' : '#0f1114'; g.fillRect(q.x + m, q.y + m, s + .6, s + .6); if (q.lit && !p) { g.globalAlpha = q.lit; g.fillStyle = '#ffc533'; g.fillRect(q.x, q.y, S, S); g.globalAlpha = 1; } } if (!left) return end(); }
      requestAnimationFrame(draw); };
    const end = () => { if (done) return; done = true; o.remove(); R.classList.remove('opening', 'ready'); removeEventListener('keydown', out); removeEventListener('wheel', out); };
    const out = () => { if (leave || done) return; leave = performance.now(); skip.remove(); R.classList.add('leaving'); const a = w.getBoundingClientRect(), b = nav.getBoundingClientRect(), i = a.width / 1060, k = b.width / 1030 / i;
      for (const e of $$('.cl,.ln', w)) e.animate({ opacity: 0 }, { duration: 160, fill: 'forwards' }); w.animate({ transform: ['none', `translate(${b.left - a.left - 10 * i * k}px,${b.top - a.top - 16 * i * k}px) scale(${k})`] }, { duration: 760, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'forwards' }); setTimeout(() => R.classList.remove('leaving'), 780); };
    const L = $$('.lt path', w); L.forEach((p, i) => go(p, { opacity: [0, 1], transform: [`translate(${[-90, 0, 0, 90][i]}px,${[0, 80, -80, 0][i]}px)`, 'none'] }, 180 + i * 90, 620));
    go($('.sun', w), { transform: ['translateY(120px)', 'none'], opacity: [0, 1] }, 820, 700); $$('.cl path', w).forEach((p, i) => go(p, { opacity: [0, 1], transform: [`translateX(${(2.5 - i) * 46}px)`, 'none'] }, 1050, 620)); $$('.ln path', w).forEach((p, i) => go(p, { transform: ['scaleX(0)', 'none'], opacity: [0, 1] }, 1250, 500));
    requestAnimationFrame(draw); setTimeout(out, 2500); o.addEventListener('click', out); addEventListener('keydown', out); addEventListener('wheel', out, { passive: true });
  }

  /* the lake: the picture follows the pointer a little, and the water glints, most of all where the pointer is */
  function lake(h) {
    const i = $('img', h), c = el('canvas', 'glints'), g = c.getContext('2d'); $('picture', h).append(c); let on = false, W = 0, H = 0, tx = 0, ty = 0, x = 0, y = 0, m = null; const dots = [];
    const size = () => { W = c.width = h.clientWidth; H = c.height = h.clientHeight; }; size(); addEventListener('resize', size);
    // where the water of the picture is on this screen (the picture fills the box, position 62% 40%)
    const at = (u, v) => { const s = Math.max(W / 2400, H / 1350), w = 2400 * s, q = 1350 * s; return [(W - w) * .62 + u * w, (H - q) * .4 + v * q]; };
    h.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = h.getBoundingClientRect(); m = [e.clientX - r.left, e.clientY - r.top]; tx = (.5 - m[0] / W) * 22; ty = (.5 - m[1] / H) * 14; }); h.addEventListener('pointerleave', () => { m = null; tx = ty = 0; });
    const step = t => { if (!on) return; x += (tx - x) * .06; y += (ty - y) * .06; i.style.transform = c.style.transform = `scale(1.03) translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;
      if (dots.length < 34 && Math.random() < .4) { let p = at(.43 + Math.random() * .3, .66 + Math.random() * .26); if (m && Math.random() < .5) { const l = at(.4, .62), r = at(.78, .95), q = [m[0] + (Math.random() - .5) * 150, m[1] + (Math.random() - .5) * 60]; if (q[0] > l[0] && q[0] < r[0] && q[1] > l[1] && q[1] < r[1]) p = q; } dots.push({ x: Math.round(p[0] / 4) * 4, y: Math.round(p[1] / 4) * 4, w: 4 + 4 * Math.floor(Math.random() * 4), t, d: 700 + Math.random() * 1100 }); }
      g.clearRect(0, 0, W, H); for (let n = dots.length; n--;) { const d = dots[n], k = (t - d.t) / d.d; if (k >= 1) { dots.splice(n, 1); continue; } g.globalAlpha = Math.sin(k * Math.PI) * .75; g.fillStyle = d.w > 8 ? '#ffe3a0' : '#fff6dc'; g.fillRect(d.x, d.y, d.w, 3); } requestAnimationFrame(step); };
    seen(h, v => { on = v; if (v) requestAnimationFrame(step); });
  }

  /* one big picture, and a list that says what it shows */
  function tabs(box) {
    const p = $$('.panel', box), l = el('div', 'tabs'), bar = el('i', ''); l.setAttribute('role', 'tablist'); l.setAttribute('aria-label', 'Parts of Tarn');
    const b = p.map((e, i) => { const t = el('button', ''); t.type = 'button'; t.textContent = e.dataset.name; t.id = 'tab-' + i; e.id ||= 'panel-' + i; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', e.id); e.setAttribute('role', 'tabpanel'); e.setAttribute('aria-labelledby', t.id); t.onclick = () => pick(i, 1); return t; });
    const pick = (n, anim) => { p.forEach((e, i) => { e.hidden = i !== n; b[i].setAttribute('aria-selected', i === n); b[i].tabIndex = i === n ? 0 : -1; if (i !== n) $('video', e)?.pause(); }); const t = b[n]; bar.style.width = t.offsetWidth + 'px'; bar.style.transform = `translate(${t.offsetLeft}px,${t.offsetTop + t.offsetHeight - 3}px)`; if (anim && !calm) p[n].animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 320, easing: 'ease-out' }); if (anim) l.scrollTo({ left: t.offsetLeft - 40, behavior: calm ? 'auto' : 'smooth' }); };
    l.append(...b, bar); $('.panels', box).before(l); box.classList.add('on'); l.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (b.indexOf(document.activeElement) + d + b.length) % b.length; pick(n, 1); b[n].focus(); } });
    const now = () => Math.max(0, b.findIndex(x => x.getAttribute('aria-selected') === 'true')), film = () => { if (location.hash === '#film') pick(0); }; pick(0); film(); document.fonts?.ready.then(() => pick(now())); addEventListener('resize', () => pick(now())); addEventListener('hashchange', film); $$('a[href="#film"]').forEach(a => a.addEventListener('click', () => pick(0)));
  }

  /* a small copy of the HUD page: real dragging, real keys and clicks, the browser's real frame rate */
  function hud(box) {
    box.hidden = false; const st = $('.stage', box), pan = $('.pan', box), it = $$('.it', st), sets = {}, start = { fps: [.02, .03], ping: [.02, .16], keys: [.02, .97], cps: [.98, .97] }, C = ['#f3f5f6', '#ffc533', '#6fe08d', '#7fc4ff', '#ff8fa8']; let cur = null, live = false;
    const gx = el('i', 'gl v'), gy = el('i', 'gl h'); st.append(gx, gy); gx.hidden = gy.hidden = true;
    const put = e => { const s = sets[e.dataset.it]; e.style.setProperty('--z', s.size / 100); e.style.setProperty('--c', C[s.col]); e.style.setProperty('--b', s.bg / 100); e.classList.toggle('sh', s.sh); e.hidden = !s.on; e.style.left = s.x * Math.max(0, st.clientWidth - e.offsetWidth) + 'px'; e.style.top = s.y * Math.max(0, st.clientHeight - e.offsetHeight) + 'px'; };
    const all = () => it.forEach(put), reset = () => { for (const e of it) { const [x, y] = start[e.dataset.it]; sets[e.dataset.it] = { x, y, size: 100, col: 0, bg: 62, sh: true, on: true }; } all(); };
    const f = { size: $('#tz', pan), bg: $('#tb', pan), sh: $('#ts', pan) }, sw = $('.sw', pan), list = $('.which', pan); C.forEach((c, i) => { const b = el('button', ''); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', ['White', 'Yellow', 'Green', 'Blue', 'Pink'][i]); b.onclick = () => { sets[cur.dataset.it].col = i; show(); }; sw.append(b); });
    const rows = it.map(e => { const r = el('div', 'wr'), n = el('button', ''), t = el('input', 'tg'); n.type = 'button'; n.textContent = e.dataset.name; n.onclick = () => pick(e); t.type = 'checkbox'; t.setAttribute('aria-label', 'Show ' + e.dataset.name); t.onchange = () => { sets[e.dataset.it].on = t.checked; pick(e); }; r.append(n, t); list.append(r); return [e, r, t]; });
    const show = () => { const s = sets[cur.dataset.it]; put(cur); $('.nm', pan).textContent = cur.dataset.name; f.size.value = s.size; f.bg.value = s.bg; f.sh.checked = s.sh; for (const r of [f.size, f.bg]) r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%'); $$('button', sw).forEach((b, i) => b.setAttribute('aria-pressed', i === s.col)); it.forEach(e => e.classList.toggle('cur', e === cur && box.classList.contains('open'))); rows.forEach(([e, r, t]) => { r.classList.toggle('cur', e === cur); t.checked = sets[e.dataset.it].on; }); };
    const pick = e => { cur = e; show(); }, menu = v => { box.classList.toggle('open', v); pan.inert = !v; $('.key', box).setAttribute('aria-expanded', v); show(); };
    f.size.oninput = () => { sets[cur.dataset.it].size = +f.size.value; show(); }; f.bg.oninput = () => { sets[cur.dataset.it].bg = +f.bg.value; show(); }; f.sh.onchange = () => { sets[cur.dataset.it].sh = f.sh.checked; show(); }; $('.reset', pan).onclick = () => { reset(); show(); }; $('.shut', pan).onclick = () => { menu(false); $('.key', box).focus(); }; $('.key', box).onclick = () => menu(!box.classList.contains('open'));
    // moving with the mouse, a finger or the arrow keys; it catches at the middle
    for (const e of it) { let d = null; e.addEventListener('pointerdown', v => { if (v.button) return; pick(e); d = [v.clientX - e.offsetLeft, v.clientY - e.offsetTop]; e.setPointerCapture(v.pointerId); e.classList.add('drag'); });
      e.addEventListener('pointermove', v => { if (!d) return; const w = st.clientWidth - e.offsetWidth, h = st.clientHeight - e.offsetHeight, s = sets[e.dataset.it]; let x = clamp((v.clientX - d[0]) / w, 0, 1), y = clamp((v.clientY - d[1]) / h, 0, 1); const mx = Math.abs(x - .5) * w < 9, my = Math.abs(y - .5) * h < 9; if (mx) x = .5; if (my) y = .5; gx.hidden = !mx; gy.hidden = !my; s.x = x; s.y = y; put(e); });
      const up = () => { d = null; gx.hidden = gy.hidden = true; e.classList.remove('drag'); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
      e.addEventListener('focus', () => pick(e)); e.addEventListener('keydown', v => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[v.key]; if (!k) return; v.preventDefault(); const s = sets[e.dataset.it]; s.x = clamp(s.x + k[0] * .02, 0, 1); s.y = clamp(s.y + k[1] * .02, 0, 1); put(e); }); }
    // keys and clicks
    const keys = Object.fromEntries($$('[data-k]', st).map(e => [e.dataset.k, e])), typing = e => e.target.matches?.('input[type=text],textarea'); addEventListener('keydown', e => { if (!live || typing(e)) return; if (e.code === 'ShiftRight' && !e.repeat) menu(!box.classList.contains('open')); if (e.key === 'Escape' && box.classList.contains('open')) menu(false); keys[e.code]?.classList.add('dn'); }); addEventListener('keyup', e => keys[e.code]?.classList.remove('dn')); addEventListener('blur', () => Object.values(keys).forEach(k => k.classList.remove('dn')));
    const hits = [], cps = $('[data-it=cps] b', st); st.addEventListener('pointerdown', e => { if (e.target.closest('.key')) return; const kk = e.target.closest('[data-k]'); if (kk) { kk.classList.add('dn'); setTimeout(() => kk.classList.remove('dn'), 160); } hits.push(performance.now()); if (!e.target.closest('.it') && !calm) { const r = st.getBoundingClientRect(), s = el('i', 'hit'); s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px'; st.append(s); setTimeout(() => s.remove(), 380); } });
    let n = 0, t0 = 0, last = 0; const fps = $('[data-it=fps] b', st), ms = $('[data-it=ping] b', st), pl = $('polyline', st), ring = Array.from({ length: 24 }, (_, i) => 40 + (i * 7 % 5)); const graph = () => pl.setAttribute('points', ring.map((v, i) => `${i * 100 / 23},${26 - (v - 34) * .8}`).join(' ')); graph();
    const tick = t => { if (!live) return; n++; if (!t0) t0 = t; if (t - t0 > 500) { fps.textContent = Math.round((n - 1) * 1000 / (t - t0)); n = 1; t0 = t; } while (hits.length && t - hits[0] > 1000) hits.shift(); if (cps.textContent !== '' + hits.length) cps.textContent = hits.length; if (t - last > 900) { last = t; ring.shift(); const v = 40 + Math.round(Math.random() * 5) + (Math.random() < .08 ? 16 : 0); ring.push(v); ms.textContent = v; graph(); } requestAnimationFrame(tick); };
    seen(st, v => { live = v; if (v) { n = 0; t0 = 0; all(); requestAnimationFrame(tick); } }); new ResizeObserver(all).observe(st); reset(); cur = it[0]; menu(false); document.fonts?.ready.then(all);
  }

  const run = () => { if (first) opening(); const h = $('.hero'); if (h && !calm) lake(h); $$('.show').forEach(tabs); const t = $('#try'); if (t) { hud(t); if (location.hash === '#try') t.scrollIntoView(); }
    if (!calm) { const l = $$('.row,.meet>h2,.meet>.lead,.trytop,.band .wrap,.two>div,.news,.last'), o = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -8% 0px' }); for (const e of l) if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rise'); o.observe(e); } } };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
})();
