// Physics Quest AR — เครื่องยนต์หลัก: ฉาก 3 มิติ, โหมดกล้อง AR, เสียง, คะแนน, หน้าแผนที่, ตัวเล่นบทเรียน
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { UNITS } from './data.js';

const $ = (id) => document.getElementById(id);
export const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};
const rnd = (a, b) => a + Math.random() * (b - a);
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- ที่เก็บความคืบหน้า (อยู่ในเครื่องนักเรียน)
const KEY = 'pqar1';
let S = { name: '', no: '', room: '', xp: 0, les: {}, sound: true };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- เสียงสังเคราะห์ (ไม่ต้องโหลดไฟล์)
export const Sound = (() => {
  let ctx = null, noiseBuf = null;
  const ac = () => {
    if (!S.sound) return null;
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (f, d = 0.12, type = 'sine', v = 0.18, when = 0, slide = 0) => {
    const c = ac(); if (!c) return; const t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  };
  const noise = (d = 0.2, v = 0.2, freq = 1200, q = 1, when = 0, type = 'bandpass') => {
    const c = ac(); if (!c) return; const t = c.currentTime + when;
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(); s.buffer = noiseBuf; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  };
  return {
    tone, noise, unlock: ac,
    tap: () => tone(660, 0.06, 'triangle', 0.12),
    ok: () => { tone(660, 0.1, 'triangle', 0.18); tone(990, 0.16, 'triangle', 0.18, 0.08); },
    bad: () => { tone(220, 0.22, 'sawtooth', 0.1, 0, 0.6); },
    coin: () => { tone(988, 0.07, 'square', 0.08); tone(1319, 0.2, 'square', 0.08, 0.07); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, i * 0.11)),
    whoosh: () => noise(0.35, 0.12, 700, 0.6),
    thud: (v = 0.35) => { tone(90, 0.18, 'sine', v, 0, 0.5); noise(0.08, v * 0.4, 400, 1); },
  };
})();

// ---------- เสียงอ่านภาษาไทย (ใช้เสียงในเครื่อง)
export const Voice = (() => {
  let voice = null, q = [];
  const pick = () => { try { const vs = speechSynthesis.getVoices().filter((v) => /^th/i.test(v.lang)); const loc = vs.filter((v) => v.localService !== false); voice = (loc.length ? loc : vs)[0] || null; } catch (e) {} };
  if ('speechSynthesis' in window) { pick(); speechSynthesis.onvoiceschanged = pick; }
  return {
    stop() { q = []; try { speechSynthesis.cancel(); } catch (e) {} },
    say(text) {
      if (!('speechSynthesis' in window)) return toast('เครื่องนี้อ่านออกเสียงไม่ได้');
      this.stop(); if (!voice) pick();
      const parts = []; let cur = '';
      for (const s of String(text).replace(/([.!?。])\s+/g, '$1\u0001').split('\u0001')) { if (cur && cur.length + s.length > 200) { parts.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s; }
      if (cur) parts.push(cur);
      q = parts.map((p) => { const u = new SpeechSynthesisUtterance(p); u.lang = 'th-TH'; if (voice) u.voice = voice; u.rate = 1; return u; });
      const mine = q; setTimeout(() => { if (mine === q) mine.forEach((u) => speechSynthesis.speak(u)); }, 120);
    },
  };
})();

// ---------- ป๊อปอัป, ข้อความแจ้ง, พลุฉลอง
let toastT = 0;
export function toast(msg, ms = 1800) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
export function modal(content, { close = true } = {}) {
  const m = $('modal'), b = $('modalBox'); b.replaceChildren(content); m.classList.add('on');
  const hide = () => m.classList.remove('on');
  if (close) m.onclick = (e) => { if (e.target === m) hide(); }; else m.onclick = null;
  return hide;
}
const FX = (() => {
  const c = $('fx'), g = c.getContext('2d'); let ps = [], raf = 0;
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  addEventListener('resize', size); size();
  const step = () => {
    g.clearRect(0, 0, c.width, c.height);
    ps = ps.filter((p) => (p.t += 1) < p.life);
    for (const p of ps) { p.vy += 0.18; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.globalAlpha = 1 - p.t / p.life; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); }
    raf = ps.length ? requestAnimationFrame(step) : 0;
  };
  return {
    confetti(n = 90) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cols = ['#ffc83d', '#ff7a1a', '#22c55e', '#2f7bff', '#e23d5a', '#a78bfa'];
      for (let i = 0; i < n; i++) ps.push({ x: innerWidth / 2 + rnd(-60, 60), y: innerHeight * 0.35, vx: rnd(-7, 7), vy: rnd(-12, -4), r: 0, vr: rnd(-0.2, 0.2), s: rnd(6, 12), c: cols[i % cols.length], t: 0, life: rnd(60, 110) });
      if (!raf) raf = requestAnimationFrame(step);
    },
  };
})();
export const confetti = FX.confetti;
function xpFly(n, el) {
  const r = (el || $('xp')).getBoundingClientRect();
  const f = h('div', { class: 'xpfly', style: `left:${r.left + r.width / 2 - 20}px;top:${r.top}px` }, `+${n}`);
  document.body.append(f); setTimeout(() => f.remove(), 1000);
}
export function addXP(n, el) { S.xp += n; save(); renderXP(); if (n > 0) { xpFly(n, el); Sound.coin(); } }
const renderXP = () => { $('xp').textContent = `⭐ ${S.xp} XP`; };

// ---------- ฉาก 3 มิติ
const view = $('view'), canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 2, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
camera.position.set(0, 1.6, 3.4);
scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x30305a, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 4, 3); scene.add(sun);
export const world = new THREE.Group(); scene.add(world);
let arScale = 1;
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
controls.minDistance = 1.2; controls.maxDistance = 9; controls.maxPolarAngle = Math.PI * 0.49;
controls.target.set(0, 0.6, 0);
let hintHidden = false;
controls.addEventListener('start', () => { if (!hintHidden) { hintHidden = true; $('hint3d').style.opacity = 0; } });

function resize() {
  const w = view.clientWidth, hgt = view.clientHeight; if (!w || !hgt) return;
  renderer.setSize(w, hgt, false); camera.aspect = w / hgt; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view); resize();

// ตั้งมุมกล้องให้เห็นทั้งฉาก
export function frame(target = [0, 0.6, 0], dist = 3.4, height = 1.0) {
  controls.target.set(...target);
  camera.position.set(target[0], target[1] + height, target[2] + dist);
  controls.update();
}
// ล้างฉาก
function clearWorld() {
  world.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); });
  world.clear(); world.position.set(0, 0, 0); world.rotation.set(0, 0, 0); world.scale.setScalar(arScale);
}
// ป้ายข้อความภาษาไทยในฉาก 3 มิติ
export function label(text, { size = 0.16, color = '#fff', bg = 'rgba(10,16,48,.82)', bold = true, pad = 18 } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const fs = 64, font = `${bold ? 800 : 600} ${fs}px Sarabun, system-ui, sans-serif`;
  g.font = font; const lines = String(text).split('\n'); const w = Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2;
  c.width = Math.ceil(w); c.height = Math.ceil(lines.length * fs * 1.25 + pad * 1.4);
  g.font = font;
  if (bg) { g.fillStyle = bg; const r = 26; g.beginPath(); g.roundRect ? g.roundRect(0, 0, c.width, c.height, r) : g.rect(0, 0, c.width, c.height); g.fill(); }
  g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'center';
  lines.forEach((l, i) => g.fillText(l, c.width / 2, pad * 0.7 + fs * 1.25 * (i + 0.5)));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(size * c.width / c.height, size, 1); sp.renderOrder = 5; sp.userData.text = text;
  return sp;
}
// โต๊ะทดลองพื้นฐาน
export function table(w = 2.4, d = 1.4) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), new THREE.MeshStandardMaterial({ color: 0xd9c4a0, roughness: 0.8 }));
  top.position.y = -0.04; g.add(top);
  const legM = new THREE.MeshStandardMaterial({ color: 0x3a4466 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.07), legM); l.position.set(sx * (w / 2 - 0.1), -0.43, sz * (d / 2 - 0.1)); g.add(l); }
  return g;
}
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });

// แตะเลือกวัตถุในฉาก
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let tapTargets = [], tapCb = null, downAt = null;
export function onTap(objs, cb) { tapTargets = objs; tapCb = cb; }
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY, performance.now()]; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || !tapCb) return; const [x, y, t] = downAt; downAt = null;
  if (Math.hypot(e.clientX - x, e.clientY - y) > 10 || performance.now() - t > 500) return;
  const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(tapTargets, true)[0];
  if (hit) { let o = hit.object; while (o && !tapTargets.includes(o)) o = o.parent; tapCb(o || hit.object, hit); }
});

// ---------- โหมดกล้อง AR: ภาพจริงจากกล้องหลังเป็นฉากหลัง + หมุนตามการเอียงโทรศัพท์
const AR = (() => {
  let stream = null, on = false, q0 = null, gotOri = false;
  const qDev = new THREE.Quaternion(), qBase = new THREE.Quaternion(), qWorld = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), euler = new THREE.Euler(), zee = new THREE.Vector3(0, 0, 1), q1 = new THREE.Quaternion();
  let ori = null;
  const onOri = (e) => { if (e.alpha == null) return; ori = e; gotOri = true; };
  function devQuat() {
    const d = THREE.MathUtils.DEG2RAD, sc = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    euler.set(ori.beta * d, ori.alpha * d, -ori.gamma * d, 'YXZ');
    qDev.setFromEuler(euler).multiply(qWorld).multiply(q1.setFromAxisAngle(zee, -sc * d));
    return qDev;
  }
  return {
    get on() { return on; },
    async start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('เบราว์เซอร์นี้เปิดกล้องไม่ได้ ใช้โหมด 3 มิติแทน', 2600); return false; }
      try {
        if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { try { await DeviceOrientationEvent.requestPermission(); } catch (e) {} }
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (e) { toast('ไม่ได้รับอนุญาตให้ใช้กล้อง (กดอนุญาตแล้วลองใหม่)', 2800); return false; }
      const v = $('cam'); v.srcObject = stream; try { await v.play(); } catch (e) {}
      on = true; view.classList.add('ar'); scene.background = null;
      addEventListener('deviceorientation', onOri); q0 = null; gotOri = false;
      // วางฉากลอยอยู่ด้านหน้า ย่อให้พอดีกล้อง
      camera.position.set(0, 0.9, 2.6); controls.target.set(0, 0.5, 0); controls.update(); qBase.copy(camera.quaternion);
      setTimeout(() => { if (on && !gotOri) toast('ลากนิ้วเพื่อหมุนฉากได้ (เครื่องนี้ไม่ส่งค่าการเอียง)', 2600); }, 1500);
      return true;
    },
    stop() {
      on = false; arScale = 1; world.scale.setScalar(1); view.classList.remove('ar'); removeEventListener('deviceorientation', onOri);
      if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; $('cam').srcObject = null; controls.enabled = true;
    },
    update() {
      if (!on || !ori) return;
      controls.enabled = false;
      const q = devQuat();
      if (!q0) q0 = q.clone().invert();
      // หมุนกล้องตามการเปลี่ยนท่าโทรศัพท์จากตอนเริ่ม -> วัตถุดูเหมือนลอยค้างอยู่ในห้องจริง
      // หมุนอย่างเดียว (3DoF) กล้องอยู่กับที่ ฉากจึงดูเหมือนลอยค้างอยู่ในห้อง
      camera.quaternion.copy(qBase).multiply(q0.clone().multiply(q));
    },
    recenter() { q0 = null; },
  };
})();
$('arBtn').onclick = async () => {
  Sound.tap();
  if (AR.on) { AR.stop(); $('arBtn').classList.remove('on'); toast('ปิดกล้องแล้ว'); return; }
  if (await AR.start()) { $('arBtn').classList.add('on'); toast('โหมด AR: ส่องไปที่โต๊ะหรือพื้น · แตะ 📷 อีกครั้งเพื่อปิด', 2800); }
};
// ปุ่มบนฉาก: ย่อ/ขยาย, ถ่ายภาพ, เต็มจอ
$('zIn').onclick = () => { arScale = Math.min(3, arScale * 1.25); world.scale.setScalar(arScale); Sound.tap(); };
$('zOut').onclick = () => { arScale = Math.max(0.3, arScale / 1.25); world.scale.setScalar(arScale); Sound.tap(); };
$('fsBtn').onclick = () => { document.body.classList.toggle('fs'); view.classList.toggle('full'); Sound.tap(); setTimeout(resize, 50); };
$('shotBtn').onclick = () => {
  const w = canvas.width, hh = canvas.height, out = document.createElement('canvas'); out.width = w; out.height = hh; const g = out.getContext('2d');
  if (AR.on) { const v = $('cam'); const s = Math.max(w / v.videoWidth, hh / v.videoHeight); const vw = v.videoWidth * s, vh = v.videoHeight * s; try { g.drawImage(v, (w - vw) / 2, (hh - vh) / 2, vw, vh); } catch (e) {} }
  else { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(1, '#0b1028'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }
  renderer.render(scene, camera); g.drawImage(canvas, 0, 0);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, hh - 44, w, 44); g.fillStyle = '#fff'; g.font = `700 ${Math.round(hh / 28)}px Sarabun, sans-serif`; g.fillText(`Physics Quest AR · ${$('title').textContent} · ${S.name || ''}`, 14, hh - 15);
  Sound.tone(1200, 0.05, 'square', 0.08); view.animate([{ filter: 'brightness(3)' }, { filter: 'none' }], 250);
  const url = out.toDataURL('image/jpeg', 0.9);
  const img = h('img', { src: url, alt: 'ภาพที่ถ่าย', style: 'width:100%;border-radius:12px' });
  const hide = modal(h('div', {}, h('h2', {}, '📸 ภาพจากฉาก'), img, h('p', { class: 'mut' }, 'กดค้างที่รูปเพื่อบันทึก หรือกดปุ่มด้านล่าง'),
    h('div', { class: 'grid2' }, h('a', { class: 'btn pri', href: url, download: 'PhysicsQuestAR.jpg', style: 'display:flex;align-items:center;justify-content:center;text-decoration:none' }, '⬇️ บันทึกรูป'), h('button', { class: 'btn', onclick: () => hide() }, 'ปิด'))));
};
$('recBtn').onclick = () => { AR.recenter(); Sound.tap(); toast('จัดฉากมาไว้ตรงหน้าแล้ว'); };
$('sndBtn').onclick = () => { S.sound = !S.sound; save(); $('sndBtn').textContent = S.sound ? '🔊' : '🔇'; if (!S.sound) Voice.stop(); else Sound.tap(); };
$('sndBtn').textContent = S.sound ? '🔊' : '🔇';

// ---------- วงรอบวาดภาพ
let cur = null; const clock = new THREE.Clock();
let acc = 0, frames = 0, pr = renderer.getPixelRatio();
renderer.setAnimationLoop(() => {
  const raw = clock.getDelta(); const dt = Math.min(raw, 0.05);
  if (document.hidden) return;
  if (raw < 0.5) { acc += raw; frames++; if (acc > 2) { const fps = frames / acc; acc = 0; frames = 0; if (fps < 40 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); resize(); } } }
  if (cur && cur.update) { try { cur.update(dt, clock.elapsedTime); } catch (e) { console.error(e); } }
  if (AR.on) AR.update(); else controls.update();
  renderer.render(scene, camera);
});

// ---------- โครงหน้าจอ
const sheet = $('sheet');
const setTitle = (t) => { $('title').textContent = t; document.title = t + ' · Physics Quest AR'; };
function setStage(build) {
  if (cur && cur.dispose) try { cur.dispose(); } catch (e) {}
  onTap([], null); clearWorld(); cur = build ? build() || {} : {};
}
const lessonKey = (id) => (S.les[id] = S.les[id] || { stars: {}, done: false, best: 0 });
const starsOf = (id) => { const r = S.les[id]; return r ? Object.values(r.stars).reduce((a, b) => a + b, 0) : 0; };

// ---------- หน้าแผนที่ (หน้าแรก)
function hub() {
  Voice.stop(); setTitle('Physics Quest AR'); $('backBtn').hidden = true; sheet.className = 'hub'; history.replaceState(null, '', location.pathname);
  setStage(() => {
    frame([0, 0.4, 0], 5.2, 1.6);
    const ps = [];
    UNITS.forEach((u, i) => {
      const a = (i / UNITS.length) * Math.PI * 2;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * 2.1, 0.55 + Math.sin(i * 1.7) * 0.25, Math.sin(a) * 1.3);
      const col = new THREE.Color(u.color);
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(u.ready ? 0.42 : 0.32, 1), mat(col, { flatShading: true, emissive: col.clone().multiplyScalar(u.ready ? 0.25 : 0.05), roughness: 0.4 }));
      g.add(ball);
      if (u.ready) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 8, 48), mat(0xffc83d, { emissive: 0x996600 })); ring.rotation.x = Math.PI / 2.4; g.add(ring); }
      const lb = label(`${u.icon} ${u.n}`, { size: 0.2 }); lb.position.y = 0.62; g.add(lb);
      g.userData.unit = u; world.add(g); ps.push(g);
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xff9a1a, emissiveIntensity: 1.2 }));
    core.position.y = 0.5; world.add(core);
    const t = label('PHYSICS QUEST', { size: 0.26, bg: null, color: '#ffe08a' }); t.position.set(0, 1.45, 0); world.add(t);
    const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 600 }, () => rnd(-12, 12)), 3)), new THREE.PointsMaterial({ size: 0.04, color: 0xffffff }));
    world.add(stars);
    onTap(ps, (g) => openUnit(g.userData.unit));
    return { update(dt, t) { world.rotation.y += dt * 0.12; ps.forEach((g, i) => { g.children[0].rotation.y += dt * 0.6; g.position.y = 0.55 + Math.sin(t * 1.2 + i) * 0.12; }); core.rotation.y -= dt * 0.3; } };
  });
  const totalLes = UNITS.reduce((a, u) => a + u.lessons.length, 0);
  const doneLes = Object.values(S.les).filter((r) => r.done).length;
  sheet.replaceChildren(
    h('h1', {}, 'Physics Quest AR ⚛️'),
    h('p', { class: 'mut' }, `ฟิสิกส์ ม.4 ทั้งปี · ${UNITS.length} หน่วย ${totalLes} บทเรียน · แตะดาวเคราะห์หรือเลือกหน่วยด้านล่าง`),
    h('div', { class: 'card row' },
      h('div', { style: 'flex:1' }, h('div', { style: 'font-weight:800' }, S.name ? `👋 ${S.name}${S.no ? ' · เลขที่ ' + S.no : ''}${S.room ? ' · ' + S.room : ''}` : '👋 ยังไม่ได้ใส่ชื่อ'), h('div', { class: 'mut' }, `ผ่านแล้ว ${doneLes}/${totalLes} บท · ${S.xp} XP`)),
      h('button', { class: 'btn', onclick: () => askName() }, S.name ? 'แก้ชื่อ' : 'ใส่ชื่อ')),
    ...[1, 2].map((term) => h('div', {}, h('h3', {}, `ภาคเรียนที่ ${term}`),
      ...UNITS.filter((u) => u.term === term).map((u) => {
        const got = u.lessons.reduce((a, _, i) => a + (S.les[`${u.n}-${i + 1}`]?.done ? 1 : 0), 0);
        return h('button', { class: 'unit', onclick: () => openUnit(u) },
          h('div', { class: 'ic', style: `background:${u.color}33` }, u.icon),
          h('div', { style: 'flex:1' }, h('div', { class: 'nm' }, `หน่วยที่ ${u.n} ${u.name}`),
            h('div', { class: 'st' }, u.ready ? `${u.lessons.length} บทเรียน · ผ่าน ${got}` : `${u.lessons.length} บทเรียน · 🛠️ กำลังสร้าง`),
            h('div', { class: 'bar' }, h('i', { style: `width:${(got / u.lessons.length) * 100}%` }))),
          h('span', { style: 'font-size:22px' }, u.ready ? '▶' : '🔒'));
      }))),
    h('p', { class: 'mut', style: 'text-align:center;margin-top:16px' }, h('a', { href: './teacher.html', style: 'color:var(--gold)' }, '👩‍🏫 สำหรับครู: คิวอาร์ เฉลย และรวมคะแนน')),
  );
  sheet.scrollTop = 0;
}

function openUnit(u) {
  Sound.tap();
  const list = h('div', {}, h('h2', {}, `${u.icon} หน่วยที่ ${u.n} ${u.name}`),
    u.ready ? null : h('p', { class: 'feedback bad' }, 'หน่วยนี้กำลังสร้าง ตอนนี้เล่นได้หน่วยที่ 1'),
    ...u.lessons.map((name, i) => {
      const id = `${u.n}-${i + 1}`, st = starsOf(id), r = S.les[id];
      return h('button', { class: 'lesson', disabled: !u.ready, onclick: () => { hide(); openLesson(id); } },
        h('div', { class: 'no' }, i + 1), h('div', { style: 'flex:1;font-weight:700' }, name),
        u.ready ? h('span', { class: 'stars' }, r && r.done ? `⭐ ${st}` : '▶') : h('span', {}, '🔒'));
    }),
    h('button', { class: 'btn big', style: 'margin-top:10px', onclick: () => hide() }, 'ปิด'));
  const hide = modal(list);
}

function askName(then) {
  const n = h('input', { class: 'in', placeholder: 'ชื่อเล่นหรือชื่อจริง', value: S.name, maxlength: 30, autocomplete: 'off' });
  const no = h('input', { class: 'in', placeholder: 'เลขที่', value: S.no, inputmode: 'numeric', maxlength: 3 });
  const rm = h('input', { class: 'in', placeholder: 'ห้อง เช่น ม.4/1', value: S.room, maxlength: 12 });
  const go = () => { S.name = n.value.trim(); S.no = no.value.trim(); S.room = rm.value.trim(); save(); hide(); if (then) then(); else hub(); };
  const hide = modal(h('div', {}, h('h2', {}, '🧑‍🚀 ลงทะเบียนนักสำรวจ'), h('p', { class: 'mut' }, 'ใช้ทำรหัสผลคะแนนส่งครู (เก็บไว้ในเครื่องนี้เท่านั้น)'),
    h('div', { style: 'display:grid;gap:8px' }, n, h('div', { class: 'grid2' }, no, rm)),
    h('div', { class: 'grid2', style: 'margin-top:12px' }, h('button', { class: 'btn', onclick: () => { hide(); if (then) then(); } }, 'ข้ามไปก่อน'), h('button', { class: 'btn pri', onclick: go }, 'เริ่มเลย!'))), { close: false });
  setTimeout(() => n.focus(), 100);
}

// ---------- รหัสผลคะแนน (ส่งครู)
const hash = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36).slice(-4); };
export function resultCode(id, score, max) {
  const d = new Date(); const ts = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  const body = [id, S.name || '-', S.no || '-', S.room || '-', score, max, ts].join('|');
  const b64 = btoa(unescape(encodeURIComponent(body))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `PQ.${b64}.${hash(body)}`;
}

// ---------- ระบบคำถาม (ใช้ได้ทุกด่าน)
// qs: [{q, a:[...], ok: index, why}] · opts: {time: วินาทีต่อข้อ, lives}
export function runQuiz(box, qs, { time = 0, lives = 0, onEnd, title, onAnswer } = {}) {
  let i = 0, score = 0, life = lives, timer = 0;
  const order = qs.map((q) => ({ ...q, idx: shuffle(q.a.map((_, k) => k)) }));
  const show = () => {
    clearInterval(timer);
    if (i >= order.length || (lives && life <= 0)) return onEnd && onEnd(score, order.length);
    const q = order[i]; let left = time, locked = false;
    const bar = time ? h('div', { class: 'timer' }, h('i', { style: 'width:100%' })) : null;
    const fb = h('div');
    const opts = q.idx.map((k) => h('button', { class: 'opt', onclick: (e) => pick(k, e.currentTarget) }, q.a[k]));
    const pick = (k, el) => {
      if (locked) return; locked = true; clearInterval(timer);
      const right = k === q.ok;
      opts.forEach((o, j) => { if (q.idx[j] === q.ok) o.classList.add('right'); });
      if (!right && el) el.classList.add('wrong');
      if (right) { score++; Sound.ok(); } else { Sound.bad(); if (lives) life--; }
      if (onAnswer) try { onAnswer(right, i) } catch (e) {}
      fb.replaceChildren(h('div', { class: 'feedback ' + (right ? 'ok' : 'bad') }, (right ? '✅ ถูกต้อง! ' : (k == null ? '⏰ หมดเวลา! ' : '❌ ยังไม่ถูก ')) + (q.why || '')),
        h('button', { class: 'btn pri big', onclick: () => { i++; show(); } }, i + 1 < order.length && !(lives && life <= 0) ? 'ข้อต่อไป →' : 'ดูผล'));
    };
    box.replaceChildren(
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `${title || 'คำถาม'} ${i + 1}/${order.length}`),
        h('span', { class: 'chip' }, `✅ ${score}${lives ? ' · ' + '❤️'.repeat(Math.max(life, 0)) : ''}`)),
      bar, h('h2', { class: 'pop', style: 'margin-top:8px' }, q.q), ...(q.img ? [q.img] : []), ...opts, fb);
    if (time) timer = setInterval(() => { left -= 0.25; bar.firstChild.style.width = `${Math.max(0, left / time) * 100}%`; if (left <= 0) pick(null, null); }, 250);
  };
  show();
  return { stop: () => clearInterval(timer) };
}
// จับคู่ (แตะซ้ายแล้วแตะขวา) pairs: [[ซ้าย, ขวา], ...]
export function runMatch(box, pairs, { onEnd, prompt = 'แตะการ์ดซ้าย แล้วแตะคู่ของมันทางขวา' } = {}) {
  let pick = null, done = 0, miss = 0;
  const L = shuffle(pairs.map((p, i) => ({ t: p[0], i }))), R = shuffle(pairs.map((p, i) => ({ t: p[1], i })));
  const lb = L.map((x) => h('button', { class: 'tag', style: 'width:100%' }, x.t)), rb = R.map((x) => h('button', { class: 'tag', style: 'width:100%' }, x.t));
  lb.forEach((b, k) => b.onclick = () => { if (b.classList.contains('done')) return; Sound.tap(); lb.forEach((x) => x.classList.remove('pick')); b.classList.add('pick'); pick = L[k].i; });
  rb.forEach((b, k) => b.onclick = () => {
    if (b.classList.contains('done') || pick == null) return toast('แตะการ์ดฝั่งซ้ายก่อน');
    if (R[k].i === pick) { Sound.ok(); b.classList.add('done'); lb.find((x, j) => L[j].i === pick).classList.add('done'); lb.forEach((x) => x.classList.remove('pick')); pick = null; if (++done === pairs.length) onEnd && onEnd(miss); }
    else { Sound.bad(); miss++; b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 250); }
  });
  box.replaceChildren(h('p', { class: 'mut' }, prompt), h('div', { class: 'grid2' }, h('div', {}, ...lb), h('div', {}, ...rb)));
}
// จัดหมวด items: [{t, c: index ของหมวด, why?}], cats: ['หมวด1','หมวด2',...]
export function runSort(box, items, cats, { onEnd, prompt, onPick, onShow } = {}) {
  const list = shuffle(items); let i = 0, ok = 0;
  const show = () => {
    if (i >= list.length) return onEnd && onEnd(ok, list.length);
    const it = list[i];
    const fb = h('div'); if (onShow) try { onShow(it, i) } catch (e) {}
    box.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `${i + 1}/${list.length}`), h('span', { class: 'chip' }, `✅ ${ok}`)),
      prompt ? h('p', { class: 'mut' }, prompt) : null,
      h('div', { class: 'card pop', style: 'text-align:center;font-size:20px;font-weight:800;padding:18px' }, it.t),
      h('div', { class: cats.length === 3 ? 'grid3' : 'grid2' }, ...cats.map((c, k) => h('button', { class: 'btn', style: 'min-height:56px', onclick: () => {
        if (fb.childNodes.length) return;
        const right = k === it.c; if (right) { ok++; Sound.ok(); } else Sound.bad();
        if (onPick) try { onPick(it, k, right) } catch (e) {}
        fb.replaceChildren(h('div', { class: 'feedback ' + (right ? 'ok' : 'bad') }, (right ? '✅ ' : `❌ ที่ถูกคือ "${cats[it.c]}" `) + (it.why || '')), h('button', { class: 'btn pri big', onclick: () => { i++; show(); } }, 'ต่อไป →'));
        if (right && !it.why) setTimeout(() => { if (list[i] === it) { i++; show(); } }, 550);
      } }, c))), fb);
  };
  show();
}
// เรียงลำดับ (แตะตามลำดับที่ถูก)
export function runOrder(box, steps, { onEnd, prompt = 'แตะเรียงลำดับให้ถูกต้อง' } = {}) {
  let n = 0, miss = 0; const shown = shuffle(steps.map((s, i) => ({ s, i })));
  const out = h('ol', { style: 'margin:6px 0 10px;padding-left:22px' });
  const btns = shown.map((x) => h('button', { class: 'tag', style: 'width:100%;justify-content:flex-start' }, x.s));
  btns.forEach((b, k) => b.onclick = () => {
    if (b.disabled) return;
    if (shown[k].i === n) { Sound.ok(); b.disabled = true; b.classList.add('done'); out.append(h('li', { class: 'pop' }, shown[k].s)); if (++n === steps.length) onEnd && onEnd(miss); }
    else { Sound.bad(); miss++; b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 250); }
  });
  box.replaceChildren(h('p', { class: 'mut' }, prompt), out, ...btns);
}
const starsFromMiss = (miss, a = 0, b = 2) => (miss <= a ? 3 : miss <= b ? 2 : 1);
export { starsFromMiss };

// ---------- ตัวเล่นบทเรียน
async function openLesson(id, stageIdx = 0) {
  const [u, l] = id.split('-').map(Number);
  const unit = UNITS.find((x) => x.n === u); if (!unit || !unit.ready) return hub();
  let mod; try { mod = await import(`./u${u}.js`); } catch (e) { console.error(e); toast('โหลดบทเรียนไม่สำเร็จ ลองเชื่อมต่อเน็ตแล้วเปิดใหม่', 3000); return hub(); }
  const L = mod.LESSONS[l - 1]; if (!L) return hub();
  history.replaceState(null, '', `?l=${id}`);
  $('backBtn').hidden = false; sheet.className = '';
  const rec = lessonKey(id);
  const runStage = (k) => {
    Voice.stop(); const st = L.stages[k];
    setTitle(`${unit.icon} ${u}.${l} ${L.title}`);
    const steps = h('div', { id: 'steps' }, ...L.stages.map((s, j) => h('button', { class: (j === k ? 'cur ' : '') + (rec.stars[j] ? 'done' : ''), onclick: () => runStage(j) }, `${s.boss ? '👑' : j + 1}. ${s.name}${rec.stars[j] ? ' ' + '★'.repeat(rec.stars[j]) : ''}`)));
    const body = h('div');
    const intro = h('div', { class: 'card' }, h('h2', {}, `${st.boss ? '👑' : '🎯'} ${st.name}`), h('p', {}, st.goal),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => Voice.say(`${st.name}. ${st.goal}`) }, '🔈 อ่านให้ฟัง'), st.e5 ? h('span', { class: 'chip' }, st.e5) : null));
    sheet.replaceChildren(steps, intro, body); sheet.scrollTop = 0;
    steps.querySelector('.cur')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    const finish = (stars, note) => {
      stars = Math.max(1, Math.min(3, stars | 0));
      const prev = rec.stars[k] || 0; if (stars > prev) { addXP((stars - prev) * 10); rec.stars[k] = stars; }
      const last = k === L.stages.length - 1;
      if (last) rec.done = true;
      save();
      Sound.win(); confetti(stars * 40);
      const sum = Object.values(rec.stars).reduce((a, b) => a + b, 0), max = L.stages.length * 3;
      const res = h('div', { class: 'card pop', style: 'text-align:center' },
        h('div', { style: 'font-size:40px;letter-spacing:4px' }, '⭐'.repeat(stars) + '☆'.repeat(3 - stars)),
        h('h2', {}, stars === 3 ? 'สุดยอด!' : stars === 2 ? 'เก่งมาก!' : 'ผ่านด่าน!'), note ? h('p', {}, note) : null,
        last ? h('div', {}, h('p', {}, `จบบทเรียนนี้แล้ว ได้ดาวรวม ${sum}/${max}`), codeBox(id, sum, max)) : null,
        h('div', { class: 'grid2', style: 'margin-top:10px' },
          h('button', { class: 'btn', onclick: () => runStage(k) }, '↻ เล่นอีกครั้ง'),
          last ? h('button', { class: 'btn pri', onclick: () => { const nx = `${u}-${l + 1}`; l < unit.lessons.length ? openLesson(nx) : hub(); } }, l < unit.lessons.length ? 'บทต่อไป →' : 'กลับแผนที่') :
            h('button', { class: 'btn pri', onclick: () => runStage(k + 1) }, 'ด่านต่อไป →')));
      body.replaceChildren(res); res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    setStage(() => st.build({ THREE, world, body, finish, frame, label, table, mat, onTap, Sound, Voice, toast, h, shuffle, runQuiz, runMatch, runSort, runOrder, starsFromMiss, addXP, camera, controls, modal, confetti }));
  };
  runStage(stageIdx);
}
function codeBox(id, s, m) {
  const code = resultCode(id, s, m);
  const inp = h('input', { class: 'in', value: code, readonly: true, style: 'font-size:13px;text-align:center' });
  return h('div', { class: 'card', style: 'text-align:left' }, h('div', { style: 'font-weight:800' }, '📨 รหัสผลคะแนนส่งครู'), inp,
    h('div', { class: 'grid2', style: 'margin-top:8px' },
      h('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(code); toast('คัดลอกแล้ว ส่งให้ครูทางไลน์ได้เลย'); } catch (e) { inp.select(); document.execCommand('copy'); toast('คัดลอกแล้ว'); } } }, '📋 คัดลอก'),
      h('button', { class: 'btn', onclick: () => { if (navigator.share) navigator.share({ text: code }).catch(() => {}); else toast('กดคัดลอกแล้ววางในไลน์'); } }, '📤 แชร์')),
    S.name ? null : h('p', { class: 'mut' }, 'ยังไม่ได้ใส่ชื่อ ครูจะไม่รู้ว่าเป็นของใคร ', h('button', { class: 'btn', onclick: () => askName(() => openLesson(id, 0)) }, 'ใส่ชื่อ')));
}

$('backBtn').onclick = () => { Sound.tap(); if (AR.on) { AR.stop(); $('arBtn').classList.remove('on'); } hub(); };
document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });
renderXP();
// เปิดตรงจากคิวอาร์: ?l=1-2
const want = new URLSearchParams(location.search).get('l');
if (want && /^\d-\d$/.test(want)) { openLesson(want); if (!S.name) setTimeout(() => askName(() => {}), 500); }
else { hub(); if (!S.name) setTimeout(() => askName(), 600); }
window.__pq = { S, openLesson, hub };
