// หน่วยที่ 7 การเคลื่อนที่แนวโค้ง — 2 บทเรียนตามแผนที่ 1–2
import { Sound } from './app.js';
import { anim, arrow, graph, slider, seg, card, mission, road, car, block, ball, ground, spring, particles, tasks, starsByTries, boss, labStage, f, clamp } from './kit.js';
const V = (c, x, y, z) => new c.THREE.Vector3(x, y, z);
const g = 9.8;

// เส้นทางโพรเจกไทล์ (แสดงเป็นจุด)
function trail(c, n = 60, color = 0xffc83d) { const { THREE } = c; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setDrawRange(0, 0); const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.035 })); let k = 0; p.userData.push = (v) => { if (k >= n) return; pos.set([v.x, v.y, v.z], k * 3); k++; geo.setDrawRange(0, k); geo.attributes.position.needsUpdate = true; }; p.userData.reset = () => { k = 0; geo.setDrawRange(0, 0); }; return p; }
function cannon(c) { const { THREE, mat } = c; const gr = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.08, 16), mat(0x475569)); base.position.y = 0.04; gr.add(base); const piv = new THREE.Group(); piv.position.y = 0.1; gr.add(piv); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 14), mat(0x1e293b, { metalness: 0.6 })); b.rotation.z = -Math.PI / 2; b.position.x = 0.13; piv.add(b); gr.userData.aim = (deg) => { piv.rotation.z = deg * Math.PI / 180; }; return gr; }

// ---------------- 7.1 การเคลื่อนที่แบบโพรเจกไทล์
const L1 = { title: 'การเคลื่อนที่แบบโพรเจกไทล์', stages: [
  { name: 'ตกพร้อมกันไหม?', e5: 'ขั้นสำรวจและค้นหา', goal: 'ลูกแดงปล่อยให้ตกอิสระ ลูกน้ำเงินถูกดีดออกในแนวระดับพร้อมกัน สังเกตว่าลูกใดถึงพื้นก่อน การเคลื่อนที่แนวดิ่งและแนวระดับเป็นอิสระต่อกัน',
    build: (c) => labStage(c, { view: [[0.6, 0.6, 0], 2.4, 0.2], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(ground(c, 0x30384f, 3)); const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.4), mat(0x7c4a1e)); tbl.position.set(-0.3, 0.6, 0); world.add(tbl);
        const R = ball(c, 0xe23d5a, 0.05), B = ball(c, 0x3b82f6, 0.05); world.add(R, B); const tR = trail(c, 80, 0xe23d5a), tB = trail(c, 80, 0x3b82f6); world.add(tR, tB);
        const gx = new THREE.Group(); world.add(gx); let u = 2, t = -1, strobe = 0; const H = 1.25; const out = h('div', { class: 'card' });
        const reset = () => { R.position.set(-0.1, H, 0.08); B.position.set(-0.1, H, -0.08); tR.userData.reset(); tB.userData.reset(); gx.clear(); };
        reset();
        panel.append(slider(c, 'ความเร็วแนวระดับของลูกน้ำเงิน', { min: 0, max: 3, step: 0.5, val: u, unit: 'm/s', dec: 1 }, (v) => { u = v; reset(); }), h('button', { class: 'btn pri big', onclick: () => { reset(); t = 0; strobe = 0; Sound.tap(); } }, '▶ ปล่อยพร้อมกัน (ภาพแสงวาบทุก 0.05 s)'), out);
        return { update(dt) { if (t < 0) return; t += dt * 0.5; const tf = Math.sqrt(2 * H / g); const tt = Math.min(t, tf); const y = H - 0.5 * g * tt * tt;
          R.position.y = Math.max(0.05, y); B.position.set(-0.1 + u * tt, Math.max(0.05, y), -0.08); strobe += dt * 0.5; if (strobe > 0.05) { strobe = 0; tR.userData.push(R.position); tB.userData.push(B.position); const ln = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.003, 0.003), mat(0xffffff, { transparent: true, opacity: 0.25 })); ln.position.set(0.5, y, 0); gx.add(ln); }
          if (t >= tf) { t = -1; Sound.thud(0.25); ran(); out.replaceChildren(h('b', {}, `ถึงพื้นพร้อมกัน! เวลา t = √(2h/g) = ${f(tf, 2)} s`), h('div', {}, `ลูกน้ำเงินไปได้ไกล x = ut = ${u} × ${f(tf, 2)} = ${f(u * tf, 2)} m`), h('div', { class: 'mut' }, 'เส้นขาวแสดงว่าในเวลาเดียวกันทั้งสองลูกอยู่สูงเท่ากันเสมอ')); } } };
      },
      quiz: [
        { q: 'ลูกบอลสองลูก ลูกหนึ่งปล่อยตก อีกลูกขว้างออกแนวระดับจากความสูงเดียวกันพร้อมกัน ลูกใดถึงพื้นก่อน (ไม่คิดแรงต้านอากาศ)', a: ['ถึงพร้อมกัน', 'ลูกที่ปล่อยตก', 'ลูกที่ขว้างออกไป', 'ขึ้นกับมวล'], ok: 0 },
        { q: 'ในการเคลื่อนที่แบบโพรเจกไทล์ ความเร็วแนวระดับเป็นอย่างไร', a: ['คงตัว (ความเร่งแนวระดับเป็นศูนย์)', 'เพิ่มขึ้น', 'ลดลง', 'เป็นศูนย์'], ok: 0 },
        { q: 'ความเร่งของวัตถุแบบโพรเจกไทล์มีขนาดและทิศอย่างไร', a: ['g ทิศลงในแนวดิ่งตลอดการเคลื่อนที่', 'ทิศตามแนวการเคลื่อนที่', 'เป็นศูนย์ที่จุดสูงสุด', 'ทิศขึ้นขณะขึ้น ทิศลงขณะลง'], ok: 0 },
        { q: 'ขว้างวัตถุออกแนวระดับด้วย 5 m/s จากหน้าผาสูง 20 m (g = 10 m/s²) ตกห่างจากฐานหน้าผาเท่าใด', a: ['10 m', '20 m', '5 m', '25 m'], ok: 0, why: 't = √(2×20/10) = 2 s → x = 5 × 2 = 10 m' },
      ] }) },
  { name: 'มุมไหนไปไกลสุด', e5: 'กิจกรรม 7.1', goal: 'ยิงลูกบอลด้วยอัตราเร็วเท่าเดิมที่มุมต่าง ๆ บันทึกระยะตก พิสัย R = u²sin2θ/g ไกลที่สุดที่ 45° และมุมที่รวมกันได้ 90° ให้พิสัยเท่ากัน',
    build: (c) => labStage(c, { view: [[1.2, 0.4, 0], 2.8, 0.3], minRuns: 4, ready: 'ยิงครบหลายมุมแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, ran }) {
        world.add(road(c, { from: 0, to: 25, step: 5, scale: 0.1, width: 0.5 })); const cn = cannon(c); world.add(cn); const b = ball(c, 0xff7a1a, 0.04); world.add(b); const tr = trail(c, 120); world.add(tr);
        let th = 30, t = -1, sp = 0; const u = 14; const rec = []; const out = h('div', { class: 'card' }); const tbl = h('div', { class: 'mut' }); const marks = new THREE.Group(); world.add(marks);
        cn.userData.aim(th);
        panel.append(slider(c, 'มุมยิง θ', { min: 15, max: 75, step: 15, val: th, unit: '°' }, (v) => { th = v; cn.userData.aim(v); }), h('p', { class: 'mut' }, `อัตราเร็วยิง u = ${u} m/s (มาตราส่วน 1 ช่อง = 5 m)`), h('button', { class: 'btn pri big', onclick: () => { t = 0; sp = 0; tr.userData.reset(); Sound.thud(0.3); } }, '💥 ยิง!'), out, tbl);
        return { update(dt) { if (t < 0) return; t += dt; const r = th * Math.PI / 180, T = 2 * u * Math.sin(r) / g, tt = Math.min(t, T); const x = u * Math.cos(r) * tt, y = u * Math.sin(r) * tt - 0.5 * g * tt * tt; b.position.set(x * 0.1, 0.1 + y * 0.1, 0); sp += dt; if (sp > 0.06) { sp = 0; tr.userData.push(b.position); }
          if (t >= T) { t = -1; const R = u * u * Math.sin(2 * r) / g; ran(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), c.mat(0xffc83d)); m.position.set(R * 0.1, 0.05, 0); marks.add(m); rec.push([th, R]); out.replaceChildren(h('b', {}, `θ = ${th}° → พิสัย R = u²sin2θ/g = ${f(R, 1)} m`), h('div', {}, `เวลาลอย = ${f(T, 2)} s · สูงสุด = ${f((u * Math.sin(r)) ** 2 / (2 * g), 1)} m`)); tbl.textContent = 'ตารางบันทึก: ' + rec.map(([a, R2]) => `${a}° → ${f(R2, 1)} m`).join(' · '); } } };
      },
      quiz: [
        { q: 'ยิงวัตถุด้วยอัตราเร็วเท่ากัน มุมใดให้พิสัยไกลที่สุด (พื้นราบ ไม่คิดแรงต้าน)', a: ['45°', '30°', '60°', '90°'], ok: 0 },
        { q: 'ยิงที่มุม 30° และ 60° ด้วยอัตราเร็วเท่ากัน พิสัยเป็นอย่างไร', a: ['เท่ากัน แต่มุม 60° ลอยสูงและนานกว่า', '30° ไกลกว่า', '60° ไกลกว่า', 'ไม่สามารถเปรียบเทียบได้'], ok: 0 },
        { q: 'ที่จุดสูงสุดของการเคลื่อนที่แบบโพรเจกไทล์ ข้อใดถูก', a: ['ความเร็วแนวดิ่งเป็นศูนย์ แต่ความเร็วแนวระดับไม่เป็นศูนย์', 'ความเร็วเป็นศูนย์', 'ความเร่งเป็นศูนย์', 'ความเร็วแนวระดับเป็นศูนย์'], ok: 0 },
        { q: 'ยิงลูกบอล 20 m/s ทำมุม 30° กับพื้น (g = 10 m/s²) ลอยอยู่ในอากาศนานเท่าใด', a: ['2 s', '1 s', '4 s', '3.46 s'], ok: 0, why: 'uy = 20 sin30° = 10 m/s → T = 2uy/g = 2 s' },
      ] }) },
  { name: 'ยิงทลายป้อม!', e5: 'เกม', goal: 'เกมแองกรีโพรเจกไทล์! ปรับมุมและอัตราเร็วยิงลูกบอลให้โดนเป้าที่อยู่ไกลและสูงต่างกัน คิดด้วย x = (u cosθ)t และ y = (u sinθ)t − ½gt²',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast, confetti } = c;
      frame([1.4, 0.5, 0], 3.0, 0.25); world.add(road(c, { from: 0, to: 30, step: 5, scale: 0.1, width: 0.6 })); const cn = cannon(c); world.add(cn); const b = ball(c, 0xff7a1a, 0.045); world.add(b); const tr = trail(c, 120); world.add(tr);
      const TG = [[15, 0], [22, 3], [12, 4], [26, 0]]; const tgt = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 24), mat(0xff3d6e, { emissive: 0xff3d6e, emissiveIntensity: 0.6 })); tgt.add(ring); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1), mat(0x94a3b8)); tgt.add(pole); world.add(tgt);
      let i = 0, tries = 0, pts = 0, th = 45, u = 12, run = null; const ui = h('div'); body.replaceChildren(ui); cn.userData.aim(th);
      const show = () => { if (i >= TG.length) return finish(pts >= 10 ? 3 : pts >= 6 ? 2 : 1, `ได้ ${pts}/12 คะแนน`); tries = 0; tr.userData.reset(); const [X, Y] = TG[i]; tgt.position.set(X * 0.1, 0.1 + Y * 0.1, 0); pole.scale.y = Math.max(0.01, Y * 0.1 + 0.1); pole.position.y = -(Y * 0.1 + 0.1) / 2; b.position.set(0, 0.1, 0);
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `เป้า ${i + 1}/${TG.length}`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `เป้าห่าง ${X} m สูง ${Y} m`, 'ปรับมุมและอัตราเร็วให้ลูกบอลลอดห่วง'),
          slider(c, 'มุมยิง θ', { min: 10, max: 80, step: 1, val: th, unit: '°' }, (v) => { th = v; cn.userData.aim(v); }), slider(c, 'อัตราเร็ว u', { min: 5, max: 25, step: 0.5, val: u, unit: 'm/s', dec: 1 }, (v) => u = v),
          h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; tr.userData.reset(); run = { t: 0, sp: 0, hit: false, best: 1e9 }; Sound.thud(0.3); } }, '💥 ยิง!')); };
      show();
      return { update(dt) { ring.rotation.y += dt * 2; if (!run) return; run.t += dt * 1.2; const r = th * Math.PI / 180; const x = u * Math.cos(r) * run.t, y = u * Math.sin(r) * run.t - 0.5 * g * run.t * run.t; b.position.set(x * 0.1, 0.1 + y * 0.1, 0); run.sp += dt; if (run.sp > 0.04) { run.sp = 0; tr.userData.push(b.position); }
        const [X, Y] = TG[i]; const d = Math.hypot(x - X, y - Y); run.best = Math.min(run.best, d);
        if (d < 1.2 && !run.hit) { run.hit = true; Sound.coin(); confetti(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`โดนเป้า! (${th}°, ${u} m/s)`, 2200); setTimeout(() => { run = null; i++; show(); }, 1400); }
        if (!run.hit && (y < -0.5 || x > 32)) { run = null; Sound.bad(); toast(x < X ? 'สั้นไป → เพิ่มอัตราเร็วหรือปรับมุมเข้าใกล้ 45°' : 'ไกลไป/สูงไป → ลองปรับมุมหรือลดอัตราเร็ว', 2400); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการเคลื่อนที่แบบโพรเจกไทล์', build: (c) => boss(c, [
    { q: 'ปัจจัยใดไม่มีผลต่อพิสัยของโพรเจกไทล์บนพื้นราบ (ไม่คิดแรงต้าน)', a: ['มวลของวัตถุ', 'อัตราเร็วต้น', 'มุมยิง', 'ค่า g'], ok: 0 },
    { q: 'ยิงวัตถุ 10 m/s ทำมุม 45° (g = 10 m/s²) พิสัยเท่าใด', a: ['10 m', '5 m', '20 m', '7.07 m'], ok: 0 },
    { q: 'วัตถุถูกขว้างแนวระดับ 10 m/s ตกถึงพื้นใช้เวลา 3 s ระยะตามแนวระดับเท่าใด', a: ['30 m', '45 m', '15 m', '10 m'], ok: 0 },
    { q: 'แนวการเคลื่อนที่ของโพรเจกไทล์มีรูปเป็น', a: ['พาราโบลา', 'วงกลม', 'เส้นตรง', 'ไฮเพอร์โบลา'], ok: 0 },
    { q: 'ยิงลูกบอลขึ้นทำมุม 60° ด้วย 20 m/s (g = 10 m/s²) ความเร็วที่จุดสูงสุดเท่าใด', a: ['10 m/s', '0 m/s', '17.3 m/s', '20 m/s'], ok: 0, why: 'เหลือเฉพาะแนวระดับ u cos60° = 10 m/s' },
  ]) },
] };

// ---------------- 7.2 การเคลื่อนที่แบบวงกลม
const L2 = { title: 'การเคลื่อนที่แบบวงกลม', stages: [
  { name: 'แกว่งจุกยางเป็นวงกลม', e5: 'กิจกรรม 7.2', goal: 'แกว่งจุกยางเป็นวงกลมระดับ ปรับรัศมี มวล และคาบ ดูแรงสู่ศูนย์กลาง F = mv²/r = m(4π²r/T²) ความเร็วมีทิศตามแนวสัมผัส แรงและความเร่งชี้เข้าหาศูนย์กลาง กด "ปล่อยเชือก" เพื่อดูว่าวัตถุหลุดไปทางไหน',
    build: (c) => labStage(c, { view: [[0, 0.3, 0], 2.2, 0.9], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(ground(c, 0x30384f, 3)); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3), mat(0x94a3b8)); hub.position.y = 0.15; world.add(hub);
        const st = ball(c, 0xe23d5a, 0.06); world.add(st); const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1), mat(0xffffff)); world.add(rope);
        const aV = arrow(c, 0x22c55e, { text: 'v' }), aF = arrow(c, 0xffc83d, { text: 'F' }); world.add(aV, aF); const tr = trail(c, 200, 0x22c55e); world.add(tr);
        let r = 0.8, m = 0.05, T = 1, ang = 0, free = null, cnt = 0; const out = h('div', { class: 'card' });
        const upd = () => { const v = 2 * Math.PI * r / T, F = m * v * v / r; out.replaceChildren(h('div', {}, `v = 2πr/T = ${f(v, 2)} m/s · ω = 2π/T = ${f(2 * Math.PI / T, 2)} rad/s · f = 1/T = ${f(1 / T, 2)} Hz`), h('b', {}, `F = mv²/r = ${f(F, 2)} N`), h('div', { class: 'mut' }, `ความเร่งสู่ศูนย์กลาง a = v²/r = ${f(v * v / r, 1)} m/s²`)); cnt++; if (cnt > 3) ran(); };
        panel.append(slider(c, 'รัศมี r', { min: 0.4, max: 1.2, step: 0.2, val: r, unit: 'm', dec: 1 }, (v) => { r = v; upd(); }), slider(c, 'มวลจุกยาง m', { min: 0.05, max: 0.2, step: 0.05, val: m, unit: 'kg', dec: 2 }, (v) => { m = v; upd(); }), slider(c, 'คาบ T (เวลาต่อรอบ)', { min: 0.5, max: 2, step: 0.25, val: T, unit: 's', dec: 2 }, (v) => { T = v; upd(); }),
          h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { if (!free) { free = { p: st.position.clone(), v: V(c, -Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(2 * Math.PI * r / T * 0.6), t: 0 }; tr.userData.reset(); Sound.whoosh(); ran(); } } }, '✂️ ปล่อยเชือก'), h('button', { class: 'btn', onclick: () => { free = null; } }, '↺ แกว่งใหม่')), out);
        upd();
        return { update(dt) { if (free) { free.t += dt; st.position.addScaledVector(free.v, dt); tr.userData.push(st.position); rope.visible = aF.visible = false; aV.userData.set(st.position.clone(), free.v.clone().normalize().multiplyScalar(0.3)); if (free.t > 2) free = null; return; }
          rope.visible = aF.visible = true; ang += 2 * Math.PI / T * dt; const p = V(c, r * Math.cos(ang), 0.3, r * Math.sin(ang)); st.position.copy(p);
          const mid = p.clone().add(V(c, 0, 0.3, 0)).multiplyScalar(0.5); rope.position.copy(mid); rope.scale.y = r; rope.lookAt(0, 0.3, 0); rope.rotateX(Math.PI / 2);
          const k = clamp(Math.log10(1 + 2 * Math.PI * r / T) * 0.4, 0.15, 0.6); aV.userData.set(p, V(c, -Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(k)); const Fv = m * (2 * Math.PI / T) ** 2 * r; aF.userData.set(p, V(c, -Math.cos(ang), 0, -Math.sin(ang)).multiplyScalar(clamp(Fv * 0.15, 0.1, 0.6))); } };
      },
      quiz: [
        { q: 'ขณะวัตถุเคลื่อนที่เป็นวงกลมด้วยอัตราเร็วคงตัว ข้อใดถูก', a: ['มีความเร่งเข้าสู่ศูนย์กลาง เพราะทิศความเร็วเปลี่ยนตลอด', 'ไม่มีความเร่ง', 'มีความเร่งตามแนวสัมผัส', 'ความเร็วคงตัว'], ok: 0 },
        { q: 'เมื่อเชือกขาด วัตถุจะเคลื่อนที่ไปในทิศใด', a: ['ตามแนวเส้นสัมผัสวงกลม ณ จุดนั้น', 'พุ่งออกจากศูนย์กลางในแนวรัศมี', 'เข้าหาศูนย์กลาง', 'วนเป็นวงกลมต่อ'], ok: 0 },
        { q: 'จุกยาง 0.1 kg หมุนรัศมี 0.5 m ด้วยอัตราเร็ว 2 m/s ต้องใช้แรงสู่ศูนย์กลางเท่าใด', a: ['0.8 N', '0.4 N', '0.2 N', '1.6 N'], ok: 0 },
        { q: 'ถ้าลดคาบลงครึ่งหนึ่ง (r คงเดิม) แรงสู่ศูนย์กลางจะเป็นกี่เท่า', a: ['4 เท่า', '2 เท่า', 'ครึ่งหนึ่ง', 'เท่าเดิม'], ok: 0 },
      ] }) },
  { name: 'ดริฟต์โค้งให้รอด', e5: 'เกม', goal: 'เกมแข่งรถ! แรงเสียดทานสถิตระหว่างยางกับถนนทำหน้าที่เป็นแรงสู่ศูนย์กลาง μmg ≥ mv²/r → v สูงสุด = √(μgr) ขับให้เร็วที่สุดโดยไม่ไถลหลุดโค้ง',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0, 0], 3.2, 1.1); world.add(ground(c, 0x166534, 4));
      const R = [[50, 0.8, 'ถนนแห้ง'], [50, 0.4, 'ถนนเปียก'], [80, 0.6, 'ทางด่วน'], [30, 0.2, 'ถนนลื่นมีน้ำแข็ง']]; let i = 0, tries = 0, pts = 0, v = 15, run = null;
      const trk = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 64), mat(0x334155, { side: THREE.DoubleSide })); trk.rotation.x = -Math.PI / 2; trk.position.y = 0.002; world.add(trk);
      const cr = car(c, 0xff3d6e, 0.6); world.add(cr); const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= R.length) return finish(pts >= 10 ? 3 : pts >= 6 ? 2 : 1, `ได้ ${pts}/12 คะแนน`); tries = 0; const [r, mu, nm] = R[i]; trk.material.color.set(mu < 0.3 ? 0xbfdbfe : mu < 0.5 ? 0x475569 : 0x334155);
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `โค้ง ${i + 1}/${R.length}`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `${nm}: รัศมีโค้ง ${r} m · μs = ${mu}`, 'ตั้งความเร็วให้ใกล้ค่าสูงสุดที่ยังไม่ไถล (ภายใน 2 m/s)'),
          slider(c, 'ความเร็วเข้าโค้ง', { min: 5, max: 30, step: 0.5, val: v, unit: 'm/s', dec: 1 }, (val) => v = val), h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; const vmax = Math.sqrt(mu * g * r); run = { t: 0, ang: -Math.PI / 2, rr: 1.02, vmax, v, slip: v > vmax }; Sound.tone(120, 0.6, 'sawtooth', 0.06, 0, 1.6); } }, '🏁 ขับ!')); };
      show();
      return { update(dt) { if (!run) { cr.position.set(0, 0, 1.02); cr.rotation.y = 0; return; } run.t += dt; run.ang += dt * 1.6; if (run.slip && run.t > 0.6) run.rr += dt * 1.2;
        cr.position.set(Math.cos(run.ang) * run.rr, 0, -Math.sin(run.ang) * run.rr); cr.rotation.y = run.ang + (run.slip && run.t > 0.6 ? 0.6 : 0);
        if (run.t > 2.4) { const r = run; run = null; if (r.slip) { Sound.bad(); toast(`ไถลหลุดโค้ง! v สูงสุด = √(μgr) = ${f(r.vmax, 1)} m/s`, 2600); } else if (r.vmax - r.v <= 2) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`เข้าโค้งเยี่ยม! (v สูงสุด ${f(r.vmax, 1)} m/s)`, 2400); i++; setTimeout(show, 1300); } else { Sound.tap(); toast(`ปลอดภัยแต่ช้าไป ลองเร็วขึ้นอีก`, 2000); } } } };
    } },
  { name: 'ปล่อยดาวเทียมขึ้นวงโคจร', e5: 'ขั้นขยายความรู้', goal: 'แรงโน้มถ่วงทำหน้าที่เป็นแรงสู่ศูนย์กลาง GMm/r² = mv²/r → v = √(GM/r) ปรับความเร็วปล่อยดาวเทียมที่ความสูงต่าง ๆ ให้โคจรเป็นวงกลม ช้าไปตกโลก เร็วไปหลุดวงรี/หลุดออก',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0, 0], 3.4, 1.2); world.add(particles(c, 600, 14)); const sys = new THREE.Group(); world.add(sys);
      const earth = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), mat(0x2563eb, { emissive: 0x0b3a8a, emissiveIntensity: 0.4 })); sys.add(earth); const land = new THREE.Mesh(new THREE.SphereGeometry(0.505, 16, 10), mat(0x16a34a, { wireframe: true })); sys.add(land);
      const sat = new THREE.Group(); const sb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), mat(0xe5e7eb, { metalness: 0.7 })); sat.add(sb); const pn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.005, 0.06), mat(0x1d4ed8, { metalness: 0.5 })); sat.add(pn); sys.add(sat); const tr = trail(c, 400, 0x22d3ee); sys.add(tr);
      const GM = 3.986e14, RE = 6.37e6; const HS = [[400, 'สถานีอวกาศนานาชาติ (ISS)'], [2000, 'ดาวเทียมสำรวจ'], [35800, 'ดาวเทียมค้างฟ้า (คาบ 24 ชั่วโมง)']];
      let i = 0, tries = 0, pts = 0, vk = 7, run = null; const ui = h('div'); body.replaceChildren(ui); const S = 0.5 / RE;
      const show = () => { if (i >= HS.length) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; tr.userData.reset(); const [hk, nm] = HS[i]; const r = RE + hk * 1e3; const vc = Math.sqrt(GM / r);
        const sc = Math.min(1, 1.6 / (r * S)); sys.scale.setScalar(sc); sat.position.set(r * S, 0, 0);
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ภารกิจ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `${nm}: สูง ${hk.toLocaleString()} km`, `r = รัศมีโลก 6,370 km + ความสูง · ตั้งความเร็วให้โคจรเป็นวงกลม (ภายใน 0.2 km/s)`),
          slider(c, 'ความเร็วปล่อย', { min: 2, max: 10, step: 0.1, val: vk, unit: 'km/s', dec: 1 }, (v) => vk = v), h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; tr.userData.reset(); run = { p: V(c, r, 0, 0), v: V(c, 0, 0, -vk * 1e3), t: 0, vc, r, sp: 0 }; Sound.whoosh(); } }, '🚀 ปล่อย!')); };
      show();
      return { update(dt) { earth.rotation.y += dt * 0.2; land.rotation.y = earth.rotation.y; if (!run) return; const T0 = 2 * Math.PI * run.r / run.vc; const step = T0 / 6 * dt / 20;
        for (let k = 0; k < 20; k++) { const d = run.p.length(); const a = run.p.clone().multiplyScalar(-GM / d ** 3); run.v.addScaledVector(a, step); run.p.addScaledVector(run.v, step); }
        run.t += dt; sat.position.copy(run.p).multiplyScalar(S); sat.lookAt(0, 0, 0); run.sp += dt; if (run.sp > 0.03) { run.sp = 0; tr.userData.push(sat.position); }
        const d = run.p.length(), done = d < RE || d > 3 * run.r || run.t > 6;
        if (done) { const rr = run; run = null; const err = Math.abs(vk * 1e3 - rr.vc); if (d < RE) { Sound.bad(); toast(`ช้าไป ตกกลับสู่โลก! ต้องใช้ v = √(GM/r) = ${f(rr.vc / 1e3, 2)} km/s`, 2800); } else if (err <= 200) { Sound.win(); c.confetti(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`เข้าวงโคจรแล้ว! v = ${f(rr.vc / 1e3, 2)} km/s คาบ ${f(2 * Math.PI * rr.r / rr.vc / 3600, 1)} ชั่วโมง`, 3000); i++; setTimeout(show, 1800); } else { Sound.bad(); toast(vk * 1e3 > rr.vc ? 'เร็วไป วงโคจรเป็นวงรีหรือหลุดออก' : 'ช้าไป วงโคจรเป็นวงรีต่ำลง', 2400); } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการเคลื่อนที่แบบวงกลม', build: (c) => boss(c, [
    { q: 'วัตถุเคลื่อนที่เป็นวงกลมรัศมี 2 m ครบ 5 รอบใน 10 s คาบและความถี่เท่าใด', a: ['T = 2 s, f = 0.5 Hz', 'T = 0.5 s, f = 2 Hz', 'T = 5 s, f = 0.2 Hz', 'T = 10 s, f = 0.1 Hz'], ok: 0 },
    { q: 'รถเลี้ยวโค้งบนถนนราบ แรงใดทำหน้าที่เป็นแรงสู่ศูนย์กลาง', a: ['แรงเสียดทานระหว่างยางกับถนน', 'น้ำหนักของรถ', 'แรงปฏิกิริยาตั้งฉาก', 'แรงหนีศูนย์กลาง'], ok: 0 },
    { q: 'ดาวเทียมโคจรรอบโลกเป็นวงกลมได้เพราะแรงใดเป็นแรงสู่ศูนย์กลาง', a: ['แรงโน้มถ่วงระหว่างโลกกับดาวเทียม', 'แรงขับของเครื่องยนต์', 'แรงต้านอากาศ', 'ไม่มีแรงกระทำ'], ok: 0 },
    { q: 'ดาวเทียมค้างฟ้ามีคาบการโคจรเท่าใด', a: ['ประมาณ 24 ชั่วโมง เท่ากับคาบการหมุนรอบตัวเองของโลก', '1 ชั่วโมง', '12 ชั่วโมง', '1 เดือน'], ok: 0 },
    { q: 'รถวิ่ง 10 m/s เลี้ยวโค้งรัศมี 20 m ความเร่งสู่ศูนย์กลางเท่าใด', a: ['5 m/s²', '2 m/s²', '200 m/s²', '0.5 m/s²'], ok: 0 },
    { q: 'ดาวเทียมที่โคจรสูงกว่าจะมีอัตราเร็วในวงโคจรอย่างไร', a: ['น้อยกว่า (v = √(GM/r))', 'มากกว่า', 'เท่ากัน', 'เป็นศูนย์'], ok: 0 },
  ]) },
] };

export const LESSONS = [L1, L2];
