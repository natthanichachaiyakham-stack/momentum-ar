// ชุดเครื่องมือกลางสำหรับทุกหน่วย: แอนิเมชัน, ลูกศร 3 มิติ, กราฟสด, แถบปรับค่า, ฉากพื้นฐาน, ด่านบอส
import { Sound } from './app.js';

export const ease = (t) => t * t * (3 - 2 * t);
export const f = (x, d = 2) => (Math.abs(x) < 1e-9 ? 0 : x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const G = 9.8;

export function anim() {
  const list = [];
  return {
    add(dur, fn, done) { list.push({ t: 0, dur, fn, done }); },
    update(dt) { for (let i = list.length - 1; i >= 0; i--) { const a = list[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(k); if (k >= 1) { list.splice(i, 1); a.done && a.done(); } } },
    clear() { list.length = 0; },
    get busy() { return list.length > 0; },
  };
}

// ลูกศรเวกเตอร์ 3 มิติ (แรง ความเร็ว การกระจัด) พร้อมป้ายชื่อ
export function arrow(c, color = 0xff7a1a, { thick = 0.03, text = '' } = {}) {
  const { THREE, label } = c;
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(thick, thick, 1, 10), m);
  const head = new THREE.Mesh(new THREE.ConeGeometry(thick * 2.6, thick * 6, 14), m);
  g.add(shaft, head);
  let tag = null; if (text) { tag = label(text, { size: 0.12 }); g.add(tag); }
  const up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  g.userData.set = (from, vec) => {
    const L = vec.length(); g.visible = L > 0.005; if (!g.visible) return;
    g.position.copy(from); g.quaternion.setFromUnitVectors(up, v.copy(vec).normalize());
    const hl = Math.min(thick * 6, L * 0.5);
    shaft.scale.y = Math.max(0.001, L - hl); shaft.position.y = (L - hl) / 2; head.position.y = L - hl / 2;
    if (tag) { tag.position.set(0, L + 0.1, 0); }
  };
  g.userData.text = (t) => { if (!tag) return; g.remove(tag); tag = label(t, { size: 0.12 }); g.add(tag); };
  return g;
}

// กราฟสด SVG: series = [{color, name}]
export function graph(c, { w = 340, hgt = 200, xmin = 0, xmax = 10, ymin = 0, ymax = 10, xl = 't (s)', yl = 'y', series = [{ color: '#22c55e' }], grid = true } = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
  const ml = 42, mb = 26, mt = 14, mr = 10;
  const svg = el('svg', { viewBox: `0 0 ${w} ${hgt}`, style: 'width:100%;max-width:520px;background:#0d1330;border-radius:12px;display:block;touch-action:none', role: 'img', 'aria-label': `กราฟ ${yl} กับ ${xl}` });
  const st = { xmin, xmax, ymin, ymax };
  const X = (x) => ml + (x - st.xmin) / (st.xmax - st.xmin) * (w - ml - mr);
  const Y = (y) => hgt - mb - (y - st.ymin) / (st.ymax - st.ymin) * (hgt - mb - mt);
  const axes = el('g', {}); svg.append(axes);
  const nice = (span) => { const r = span / 5, p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= r); };
  const drawAxes = () => {
    axes.replaceChildren();
    const dx = nice(st.xmax - st.xmin), dy = nice(st.ymax - st.ymin);
    for (let x = Math.ceil(st.xmin / dx) * dx; x <= st.xmax + 1e-9; x += dx) { if (grid) axes.append(el('line', { x1: X(x), x2: X(x), y1: Y(st.ymin), y2: Y(st.ymax), stroke: '#ffffff14' })); const t = el('text', { x: X(x), y: hgt - 8, 'text-anchor': 'middle', fill: '#a9b3d9', 'font-size': 11 }); t.textContent = +x.toFixed(2); axes.append(t); }
    for (let y = Math.ceil(st.ymin / dy) * dy; y <= st.ymax + 1e-9; y += dy) { if (grid) axes.append(el('line', { x1: X(st.xmin), x2: X(st.xmax), y1: Y(y), y2: Y(y), stroke: Math.abs(y) < 1e-9 ? '#ffffff55' : '#ffffff14' })); const t = el('text', { x: ml - 5, y: Y(y) + 4, 'text-anchor': 'end', fill: '#a9b3d9', 'font-size': 11 }); t.textContent = +y.toFixed(2); axes.append(t); }
    const a = el('text', { x: w - mr, y: hgt - mb - 4, 'text-anchor': 'end', fill: '#fff', 'font-size': 11 }); a.textContent = xl; axes.append(a);
    const b = el('text', { x: ml + 4, y: mt + 2, fill: '#fff', 'font-size': 11 }); b.textContent = yl; axes.append(b);
  };
  drawAxes();
  const extra = el('g', {}); svg.append(extra);
  const lines = series.map((s) => { const p = el('polyline', { fill: 'none', stroke: s.color, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-dasharray': s.dash || '' }); svg.append(p); return { p, pts: [] }; });
  const render = (i) => lines[i].p.setAttribute('points', lines[i].pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(Math.max(st.ymin, Math.min(st.ymax, y))).toFixed(1)}`).join(' '));
  return {
    el: svg, X, Y, svgEl: el, extra,
    add(i, x, y) { const L = lines[i]; const last = L.pts[L.pts.length - 1]; if (last && Math.abs(X(x) - X(last[0])) < 1.2 && L.pts.length > 1) L.pts[L.pts.length - 1] = [x, y]; else L.pts.push([x, y]); render(i); },
    set(i, pts) { lines[i].pts = pts.slice(); render(i); },
    clear() { lines.forEach((L, i) => { L.pts = []; render(i); }); extra.replaceChildren(); },
    range(r) { Object.assign(st, r); drawAxes(); lines.forEach((_, i) => render(i)); },
    area(i, color = '#22c55e44') { const pts = lines[i].pts; if (pts.length < 2) return; const d = `M${X(pts[0][0])},${Y(0)} ` + pts.map(([x, y]) => `L${X(x)},${Y(y)}`).join(' ') + ` L${X(pts[pts.length - 1][0])},${Y(0)} Z`; extra.append(el('path', { d, fill: color })); },
  };
}

// แถบปรับค่า
export function slider(c, label, { min, max, step = 1, val, unit = '', dec = 0 }, on) {
  const { h } = c;
  const out = h('b', {}, `${f(val, dec)} ${unit}`);
  const inp = h('input', { type: 'range', min, max, step, value: val, style: 'width:100%', 'aria-label': label });
  inp.oninput = () => { const v = +inp.value; out.textContent = `${f(v, dec)} ${unit}`; on && on(v); };
  const el = h('div', { style: 'margin:6px 0' }, h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', {}, label), out), inp);
  el.set = (v) => { inp.value = v; out.textContent = `${f(+v, dec)} ${unit}`; };
  el.get = () => +inp.value; el.input = inp;
  return el;
}
// ปุ่มเลือกแบบแบ่งช่อง
export function seg(c, opts, val, on) {
  const { h } = c;
  const bs = opts.map(([k, t]) => h('button', { class: 'btn' + (k === val ? ' pri' : ''), style: 'flex:1;min-height:44px;padding:6px 8px;font-size:14px', onclick: () => { bs.forEach((b) => b.classList.remove('pri')); bs[opts.findIndex((o) => o[0] === k)].classList.add('pri'); Sound.tap(); on(k); } }, t));
  return h('div', { class: 'row', style: 'flex-wrap:nowrap;gap:6px;margin:6px 0' }, ...bs);
}
export const card = (c, ...kids) => c.h('div', { class: 'card' }, ...kids);
export const mission = (c, title, text) => c.h('div', { class: 'card', style: 'border-color:#ffc83d88;background:#ffc83d14' }, c.h('div', { style: 'font-weight:800;color:#ffc83d' }, '🎯 ภารกิจ: ' + title), c.h('div', {}, text));

// ---------- ฉากพื้นฐาน
export function road(c, { from = -5, to = 25, step = 5, scale = 0.1, width = 0.5, color = 0x3a4470, z = 0, unit = 'm' } = {}) {
  const { THREE, mat, label } = c;
  const g = new THREE.Group();
  const L = (to - from) * scale;
  const r = new THREE.Mesh(new THREE.BoxGeometry(L + 0.3, 0.02, width), mat(color)); r.position.set((from + to) / 2 * scale, -0.01, z); g.add(r);
  const line = new THREE.Mesh(new THREE.BoxGeometry(L, 0.022, 0.012), mat(0xffffff)); line.position.set((from + to) / 2 * scale, 0, z); g.add(line);
  for (let x = from; x <= to + 1e-9; x += step) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.025, 0.1), mat(0xffffff)); t.position.set(x * scale, 0.001, z + width / 2 - 0.05); g.add(t);
    const lb = label(`${+x.toFixed(2)}`, { size: 0.08, bg: null }); lb.position.set(x * scale, 0.05, z + width / 2 + 0.06); g.add(lb);
  }
  return g;
}
export function car(c, color = 0xff7a1a, s = 1) {
  const { THREE, mat } = c;
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.18), mat(color)); b.position.y = 0.09; g.add(b);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.16), mat(0xdfe8ff, { roughness: 0.2 })); top.position.set(-0.02, 0.18, 0); g.add(top);
  const wm = mat(0x1a1a22);
  for (const x of [-0.11, 0.11]) for (const zz of [-0.09, 0.09]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14), wm); w.rotation.x = Math.PI / 2; w.position.set(x, 0.045, zz); g.add(w); }
  g.scale.setScalar(s); return g;
}
export const block = (c, color = 0xe2a04a, w = 0.3, hh = 0.2, d = 0.25) => { const m = new c.THREE.Mesh(new c.THREE.BoxGeometry(w, hh, d), c.mat(color)); m.position.y = hh / 2; const g = new c.THREE.Group(); g.add(m); g.userData.mesh = m; return g; };
export const ball = (c, color = 0xff7a1a, r = 0.06) => new c.THREE.Mesh(new c.THREE.SphereGeometry(r, 24, 14), c.mat(color, { roughness: 0.35 }));
export function ground(c, color = 0x2a355e, size = 6) { const m = new c.THREE.Mesh(new c.THREE.CircleGeometry(size, 48), c.mat(color)); m.rotation.x = -Math.PI / 2; m.position.y = -0.002; return m; }
// สปริงแบบขดลวด ยืดได้ตามความยาว
export function spring(c, color = 0xcbd5e1, turns = 12, r = 0.05) {
  const { THREE, mat } = c;
  const pts = []; for (let i = 0; i <= turns * 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, i / (turns * 24), Math.sin(a) * r)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, 0.008, 6, false), mat(color, { metalness: 0.5 }));
  const g = new THREE.Group(); g.add(m); g.userData.len = (L) => { m.scale.y = Math.max(0.02, L); }; return g;
}
export function particles(c, n = 300, spread = 10, color = 0xffffff, size = 0.03) {
  const { THREE } = c; const a = []; for (let i = 0; i < n * 3; i++) a.push((Math.random() - 0.5) * spread);
  return new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3)), new THREE.PointsMaterial({ size, color, transparent: true, opacity: 0.8 }));
}

// ---------- ภารกิจเป็นข้อ ๆ (ไม่มีจับเวลา) แล้วจบด่านตามจำนวนข้อถูก
export function tasks(c, box, qs, note = '') {
  c.runQuiz(box, qs, { title: 'ข้อ', onEnd: (s, n) => c.finish(s >= n ? 3 : s >= Math.ceil(n * 0.6) ? 2 : 1, `${note}${note ? ' · ' : ''}ตอบถูก ${s}/${n} ข้อ`) });
}
// ด่านท้าทายแบบลองหลายครั้ง: ได้ดาวตามจำนวนครั้งที่ใช้
export const starsByTries = (n) => (n <= 1 ? 3 : n <= 3 ? 2 : 1);

// ---------- ด่านบอส (คริสตัลแตกทีละชิ้นเมื่อตอบถูก)
export function boss(c, qs, { color = 0x8b5cf6 } = {}) {
  const { THREE, world, body, finish, frame, label, mat, runQuiz } = c;
  frame([0, 0.9, 0], 3.0, 0.4);
  const A = anim();
  const g = new THREE.Group(); g.position.y = 0.95; world.add(g);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), mat(color, { emissive: color, emissiveIntensity: 0.5, flatShading: true, roughness: 0.2, metalness: 0.3 }));
  g.add(core);
  const shards = qs.map((_, i) => { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.16, 0), mat(0xc4b5fd, { emissive: 0x7c3aed, flatShading: true })); const a = (i / qs.length) * Math.PI * 2; s.position.set(Math.cos(a) * 0.95, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.95); g.add(s); return s; });
  world.add(particles(c, 200, 8, 0xc4b5fd, 0.025));
  let left = qs.length, hp = label(`พลังบอส ${left}/${qs.length}`, { size: 0.15 }); hp.position.set(0, 1.95, 0); world.add(hp);
  const q = runQuiz(body, qs, { time: 30, lives: 3, title: 'บอส',
    onAnswer(right) {
      if (right) { const s = shards[qs.length - left]; left--; if (s) { const p0 = s.position.clone(); A.add(0.6, (k) => { s.position.copy(p0).multiplyScalar(1 + k * 3); s.scale.setScalar(Math.max(0.001, 1 - k)); }, () => g.remove(s)); } A.add(0.3, (k) => core.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.15)); Sound.thud(0.2); }
      else A.add(0.5, (k) => { g.position.x = Math.sin(k * 30) * 0.06 * (1 - k); });
      world.remove(hp); hp = label(`พลังบอส ${left}/${qs.length}`, { size: 0.15 }); hp.position.set(0, 1.95, 0); world.add(hp);
    },
    onEnd(s, n) { if (s === n) A.add(0.8, (k) => core.scale.setScalar(Math.max(0.001, 1 - k))); finish(s >= n ? 3 : s >= Math.ceil(n * 0.7) ? 2 : 1, `ตอบถูก ${s}/${n} ข้อ`); } });
  return { update(dt) { A.update(dt); g.rotation.y += dt * 0.6; core.rotation.x += dt * 0.3; }, dispose() { q.stop(); } };
}
// โครงด่านทดลอง: สร้างฉาก + แผงควบคุม แล้วต่อด้วยคำถาม
export function labStage(c, { view = [[0, 0.5, 0], 3, 0.8], setup, quiz, note = '', ready = 'ทดลองแล้ว → ตอบคำถาม', minRuns = 1 }) {
  const { h, body, frame } = c; frame(...view);
  const A = anim();
  let runs = 0;
  const qBox = h('div');
  const go = h('button', { class: 'btn pri big', style: 'margin-top:10px', disabled: minRuns > 0, onclick: () => { panel.style.display = 'none'; go.remove(); tasks(c, qBox, typeof quiz === 'function' ? quiz(S) : quiz, note); qBox.scrollIntoView({ behavior: 'smooth' }); } }, minRuns > 0 ? `ทดลองอย่างน้อย ${minRuns} ครั้งก่อน` : ready);
  const ran = () => { runs++; if (runs >= minRuns) { go.disabled = false; go.textContent = ready; } };
  const panel = h('div');
  const S = setup({ ...c, A, panel, ran }) || {};
  body.replaceChildren(panel, go, qBox);
  return { update(dt, t) { A.update(dt); S.update && S.update(dt, t); }, dispose() { S.dispose && S.dispose(); } };
}
