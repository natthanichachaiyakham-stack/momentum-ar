// หน่วยที่ 6 โมเมนตัมและการชน — 6 บทเรียนตามแผนที่ 1–6
import { Sound } from './app.js';
import { anim, arrow, graph, slider, seg, card, mission, road, car, block, ball, ground, spring, particles, tasks, starsByTries, boss, labStage, f, clamp } from './kit.js';
const V = (c, x, y, z) => new c.THREE.Vector3(x, y, z);

// รถทดลองบนราง พร้อมลูกศรโมเมนตัม
function cart(c, color, w = 0.2) { const g = block(c, color, w, 0.1, 0.14); g.userData.p = arrow(c, color, { thick: 0.018 }); return g; }

// ---------------- 6.1 โมเมนตัม
const OB = { truck: ['🚛 รถบรรทุก', 8000, 10], car: ['🚗 รถเก๋ง', 1200, 20], ball: ['⚽ ลูกฟุตบอล', 0.45, 25], bullet: ['🔫 กระสุนปืน', 0.01, 400], man: ['🏃 นักวิ่ง', 60, 8] };
const L1 = { title: 'โมเมนตัม', stages: [
  { name: 'โมเมนตัมของสิ่งรอบตัว', e5: 'ขั้นสำรวจและค้นหา', goal: 'โมเมนตัม p = mv เป็นเวกเตอร์ทิศเดียวกับความเร็ว หน่วย kg·m/s เลือกวัตถุแล้วปรับมวลและความเร็ว',
    build: (c) => labStage(c, { view: [[0, 0.3, 0], 2.4, 0.6], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, label, ran }) {
        world.add(road(c, { from: -10, to: 10, step: 5, scale: 0.1, width: 0.5 })); const cr = car(c, 0x2f7bff, 1); world.add(cr); const ap = arrow(c, 0xffc83d, { thick: 0.03, text: 'p' }); world.add(ap);
        let k = 'car', m = OB.car[1], v = OB.car[2], x = 0; let tag = null; const out = h('div', { class: 'card' }); let sm, sv;
        const upd = () => { const p = m * v; ap.userData.set(V(c, 0, 0.35, 0), V(c, Math.sign(v) * Math.min(1.2, Math.log10(Math.abs(p) + 1) * 0.25), 0, 0)); if (tag) world.remove(tag); tag = label(OB[k][0], { size: 0.12 }); tag.position.set(0, 0.55, 0); world.add(tag);
          out.replaceChildren(h('b', {}, `p = mv = ${m} × ${v} = ${f(m * v, m < 1 ? 2 : 0)} kg·m/s`), h('div', { class: 'mut' }, v < 0 ? 'ความเร็วติดลบ → โมเมนตัมทิศลบ' : v === 0 ? 'หยุดนิ่ง → โมเมนตัมเป็นศูนย์' : 'ลูกศรยาวตามขนาดโมเมนตัม (มาตราส่วนลอการิทึม)')); };
        const pick = (key) => { k = key; m = OB[key][1]; v = OB[key][2]; sm.set(m); sv.set(v); upd(); ran(); };
        sm = slider(c, 'มวล m', { min: 0.01, max: 8000, step: 0.01, val: m, unit: 'kg', dec: 2 }, (val) => { m = val; upd(); });
        sv = slider(c, 'ความเร็ว v', { min: -400, max: 400, step: 1, val: v, unit: 'm/s' }, (val) => { v = val; upd(); ran(); });
        panel.append(seg(c, Object.entries(OB).slice(0, 3).map(([kk, o]) => [kk, o[0]]), k, pick), seg(c, Object.entries(OB).slice(3).map(([kk, o]) => [kk, o[0]]), '', pick), sm, sv, out); upd();
        return { update(dt) { x += Math.sign(v) * dt * 0.4; if (Math.abs(x) > 1) x = -Math.sign(v) * 1; cr.position.x = x; cr.rotation.y = v < 0 ? Math.PI : 0; } };
      },
      quiz: [
        { q: 'วัตถุมวล 4 kg เคลื่อนที่ด้วยความเร็ว 5 m/s มีโมเมนตัมเท่าใด', a: ['20 kg·m/s', '1.25 kg·m/s', '9 kg·m/s', '50 kg·m/s'], ok: 0 },
        { q: 'ข้อใดกล่าวถึงโมเมนตัมไม่ถูกต้อง', a: ['วัตถุมวลมากย่อมมีโมเมนตัมมากกว่าวัตถุมวลน้อยเสมอ', 'เป็นปริมาณเวกเตอร์', 'ทิศเดียวกับความเร็ว', 'วัตถุหยุดนิ่งมีโมเมนตัมเป็นศูนย์'], ok: 0, why: 'ต้องดูทั้งมวลและความเร็ว เช่น กระสุนเร็วอาจมีโมเมนตัมมากกว่าก้อนหินที่ช้า' },
        { q: 'กระสุน 0.01 kg ความเร็ว 400 m/s เทียบกับลูกฟุตบอล 0.45 kg ความเร็ว 25 m/s ข้อใดถูก', a: ['ลูกฟุตบอลมีโมเมนตัมมากกว่าเล็กน้อย (11.25 กับ 4)', 'กระสุนมีโมเมนตัมมากกว่า', 'เท่ากัน', 'กระสุนมีโมเมนตัมเป็นศูนย์'], ok: 0 },
      ] }) },
  { name: 'ใครหยุดยากกว่า', e5: 'เกม', goal: 'เกมเทียบโมเมนตัม! วัตถุที่มีโมเมนตัมมากกว่าจะหยุดได้ยากกว่า (ใช้แรงเท่ากันต้องใช้เวลานานกว่า) เลือกฝั่งที่มีโมเมนตัมมากกว่า',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, shuffle, toast } = c;
      frame([0, 0.4, 0], 2.6, 0.5); world.add(ground(c, 0x30384f, 3)); const A = anim();
      const R = shuffle([[['รถเข็นของ 20 kg', 20, 2], ['ลูกโบว์ลิ่ง 6 kg', 6, 5]], [['ช้าง 3000 kg เดิน', 3000, 1], ['รถจักรยานยนต์ 150 kg', 150, 15]], [['ลูกเทนนิส 0.06 kg', 0.06, 50], ['ลูกบาส 0.6 kg', 0.6, 4]], [['นักวิ่ง 60 kg', 60, 8], ['จักรยาน+คน 80 kg', 80, 5]], [['ลูกเห็บ 0.02 kg', 0.02, 30], ['ลูกปิงปอง 0.0027 kg', 0.0027, 20]]]);
      let i = 0, ok = 0; const ui = h('div'); body.replaceChildren(ui); const gs = [];
      const show = () => { gs.forEach((g) => world.remove(g)); gs.length = 0; if (i >= 5) return finish(ok >= 5 ? 3 : ok >= 3 ? 2 : 1, `ตอบถูก ${ok}/5`);
        const pair = R[i]; pair.forEach(([n, m, v], k) => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(0.08 + Math.cbrt(m) * 0.02, 20, 12), mat(k ? 0xe23d5a : 0x3b82f6)); s.position.y = 0.2; g.add(s); const l = label(n, { size: 0.1 }); l.position.y = 0.6; g.add(l); g.position.set(k ? 0.7 : -0.7, 0, 0); world.add(g); gs.push(g); });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `คู่ที่ ${i + 1}/5`), h('span', { class: 'chip' }, `ถูก ${ok}`)), mission(c, 'อันไหนมีโมเมนตัมมากกว่า?', pair.map(([n, m, v]) => `${n} ความเร็ว ${v} m/s`).join(' · ')),
          h('div', { class: 'grid2' }, ...pair.map(([n, m, v], k) => h('button', { class: 'btn', style: 'min-height:60px', onclick: () => { const p0 = pair[0][1] * pair[0][2], p1 = pair[1][1] * pair[1][2]; const right = (k === 0) === (p0 > p1); if (right) { ok++; Sound.ok(); c.addXP(2); } else Sound.bad(); toast(`p = ${f(p0, p0 < 1 ? 3 : 1)} กับ ${f(p1, p1 < 1 ? 3 : 1)} kg·m/s`, 2400); A.add(0.4, (q) => gs[p0 > p1 ? 0 : 1].scale.setScalar(1 + Math.sin(q * Math.PI) * 0.4)); i++; setTimeout(show, 1600); } }, n)))); };
      show(); return { update(dt) { A.update(dt); } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนโมเมนตัม', build: (c) => boss(c, [
    { q: 'หน่วยของโมเมนตัมคือ', a: ['kg·m/s', 'N/s', 'kg·m/s²', 'J'], ok: 0 },
    { q: 'โมเมนตัมเป็นปริมาณประเภทใด', a: ['เวกเตอร์ ทิศเดียวกับความเร็ว', 'สเกลาร์', 'เวกเตอร์ ทิศตรงข้ามความเร็ว', 'ไม่มีหน่วย'], ok: 0 },
    { q: 'รถ 1,000 kg วิ่ง 72 km/h มีโมเมนตัมเท่าใด', a: ['20,000 kg·m/s', '72,000 kg·m/s', '2,000 kg·m/s', '7,200 kg·m/s'], ok: 0, why: '72 km/h = 20 m/s' },
    { q: 'ลูกบอล 0.5 kg วิ่ง +6 m/s ชนกำแพงแล้วสะท้อนกลับ −6 m/s โมเมนตัมเปลี่ยนไปเท่าใด', a: ['−6 kg·m/s', '0', '+6 kg·m/s', '−3 kg·m/s'], ok: 0, why: 'Δp = 0.5(−6) − 0.5(6) = −6 kg·m/s' },
    { q: 'วัตถุสองก้อนโมเมนตัมเท่ากัน ก้อนที่มวลน้อยกว่าจะ', a: ['มีความเร็วมากกว่า', 'มีความเร็วน้อยกว่า', 'มีความเร็วเท่ากัน', 'หยุดนิ่ง'], ok: 0 },
  ]) },
] };

// ---------------- 6.2 แรงและการเปลี่ยนโมเมนตัม
const L2 = { title: 'แรงและการเปลี่ยนโมเมนตัม', stages: [
  { name: 'แรงเปลี่ยนโมเมนตัม', e5: 'ขั้นสำรวจและค้นหา', goal: 'แรงลัพธ์ = อัตราการเปลี่ยนโมเมนตัม ΣF = Δp/Δt ออกแรงดันรถเป็นเวลาต่าง ๆ แล้วดูกราฟโมเมนตัมกับเวลา ความชันคือแรง',
    build: (c) => labStage(c, { view: [[0.6, 0.1, 0], 2.4, 0.7], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ world, panel, h, ran }) {
        world.add(road(c, { from: 0, to: 30, step: 5, scale: 0.08, width: 0.4 })); const cr = car(c, 0x2f7bff, 0.9); world.add(cr); const aF = arrow(c, 0xffc83d, { text: 'F' }); world.add(aF);
        let F = 200, T = 3, t = -1, x = 0; const m = 100; const gr = graph(c, { xmax: 5, ymax: 1600, yl: 'p (kg·m/s)', hgt: 160 }); const out = h('div', { class: 'card' });
        panel.append(slider(c, 'แรงดัน F', { min: 100, max: 400, step: 100, val: F, unit: 'N' }, (v) => F = v), slider(c, 'เวลาที่ออกแรง Δt', { min: 1, max: 4, step: 1, val: T, unit: 's' }, (v) => T = v), h('p', { class: 'mut' }, 'รถมวล 100 kg เริ่มจากหยุดนิ่ง'),
          h('button', { class: 'btn pri big', onclick: () => { t = 0; x = 0; gr.clear(); } }, '▶ ดัน!'), gr.el, out);
        return { update(dt) { if (t < 0) return; t = Math.min(5, t + dt); const p = F * Math.min(t, T); x += p / m * dt; cr.position.x = Math.min(2.4, x * 0.08); aF.visible = t < T; aF.userData.set(V(c, cr.position.x - 0.35, 0.1, 0), V(c, 0.25, 0, 0)); gr.add(0, t, p);
          if (t >= 5) { t = -1; ran(); out.replaceChildren(h('b', {}, `Δp = FΔt = ${F} × ${T} = ${F * T} kg·m/s`), h('div', {}, `ความเร็วสุดท้าย = Δp/m = ${F * T / m} m/s`)); } } };
      },
      quiz: [
        { q: 'แรงลัพธ์ 50 N กระทำต่อวัตถุนาน 4 s โมเมนตัมเปลี่ยนไปเท่าใด', a: ['200 kg·m/s', '12.5 kg·m/s', '54 kg·m/s', '46 kg·m/s'], ok: 0 },
        { q: 'ความชันของกราฟโมเมนตัมกับเวลาคือ', a: ['แรงลัพธ์', 'ความเร่ง', 'การดล', 'พลังงาน'], ok: 0 },
        { q: 'ถ้าทราบแรงลัพธ์และเวลาที่แรงกระทำ จะคำนวณหาค่าใดได้', a: ['โมเมนตัมที่เปลี่ยนไปของวัตถุ', 'พลังงานจลน์ที่เปลี่ยนไป', 'ระยะทาง', 'มวลของวัตถุ'], ok: 0 },
        { q: 'ก้อนหิน 2 kg ความเร็ว 6 m/s ต้องใช้แรงเฉลี่ยเท่าใดจึงหยุดได้ใน 0.005 s', a: ['2,400 N', '1,200 N', '60 N', '24 N'], ok: 0 },
      ] }) },
  { name: 'ส่งพัคให้ได้ความเร็ว', e5: 'เกม', goal: 'เกมฮอกกี้! ไม้ฮอกกี้ออกแรงคงตัวกับพัค 0.2 kg เลือกเวลาที่ออกแรงให้พัคพุ่งด้วยความเร็วตามโจทย์ Δt = mΔv/F',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0.6, 0.1, 0], 2.4, 0.8); const ice = new THREE.Mesh(new THREE.BoxGeometry(3, 0.02, 1.2), mat(0xdbeafe, { roughness: 0.1 })); world.add(ice);
      const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 20), mat(0x111827)); puck.position.y = 0.02; world.add(puck);
      const R = [[20, 10], [30, 5], [15, 20]]; let i = 0, tries = 0, pts = 0, run = null, dtv = 0.1; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; puck.position.x = -1.2; const [v, F] = R[i];
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ช็อตที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ต้องการ ${v} m/s · ไม้ตีด้วยแรง ${F} N`, 'เลือกเวลาที่ไม้สัมผัสพัค'), slider(c, 'เวลาที่ออกแรง Δt', { min: 0.01, max: 0.5, step: 0.01, val: dtv, unit: 's', dec: 2 }, (val) => dtv = val),
          h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; const vv = F * dtv / 0.2; run = { v: vv, need: v, t: 0 }; Sound.thud(0.2); } }, '🏒 ตี!')); };
      show();
      return { update(dt) { if (!run) return; run.t += dt; puck.position.x = Math.min(1.4, -1.2 + run.v * run.t * 0.08);
        if (run.t > 1.5) { const r = run; run = null; if (Math.abs(r.v - r.need) <= 0.5) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`v = FΔt/m = ${f(r.v, 1)} m/s ตรงเป้า!`, 2400); i++; setTimeout(show, 1400); } else { Sound.bad(); toast(`ได้ ${f(r.v, 1)} m/s ${r.v > r.need ? 'เร็วไป → ลด Δt' : 'ช้าไป → เพิ่ม Δt'}`, 2200); } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนแรงและการเปลี่ยนโมเมนตัม', build: (c) => boss(c, [
    { q: 'กฎข้อที่ 2 ของนิวตันในรูปโมเมนตัมเขียนได้ว่า', a: ['ΣF = Δp/Δt', 'ΣF = pΔt', 'ΣF = p/m', 'ΣF = Δp·Δt'], ok: 0 },
    { q: 'รถยนต์ถูกเร่งจากหยุดนิ่ง โมเมนตัมของโลกจะเปลี่ยนอย่างไร', a: ['เปลี่ยนไปเท่ากับโมเมนตัมของรถแต่ทิศตรงข้าม', 'ไม่เปลี่ยน', 'เปลี่ยนมากกว่า', 'เปลี่ยนน้อยกว่าเสมอ'], ok: 0 },
    { q: 'ลูกบอล 0.2 kg วิ่ง 5 m/s ชนกำแพงสะท้อนกลับ 5 m/s ถ้าแรงจากกำแพง 40 N ลูกบอลกระทบกำแพงนานเท่าใด', a: ['0.05 s', '0.025 s', '0.5 s', '0.25 s'], ok: 0, why: 'Δp = 0.2 × 10 = 2 → Δt = 2/40 = 0.05 s' },
    { q: 'แรงคงตัว 10 N ดันวัตถุ 2 kg จากหยุดนิ่งนาน 3 s ความเร็วสุดท้ายเท่าใด', a: ['15 m/s', '60 m/s', '6.7 m/s', '5 m/s'], ok: 0 },
    { q: 'ถ้าแรงลัพธ์เป็นศูนย์ โมเมนตัมของวัตถุจะ', a: ['คงตัว', 'เพิ่มขึ้น', 'ลดลง', 'เป็นศูนย์'], ok: 0 },
  ]) },
] };

// ---------------- 6.3 การดล
const L3 = { title: 'การดล', stages: [
  { name: 'กราฟแรงกับเวลา', e5: 'ขั้นสำรวจและค้นหา', goal: 'การดล J = FΔt = พื้นที่ใต้กราฟแรงกับเวลา = Δp ลูกบอลชนผนังแข็งกับผนังนุ่มด้วยความเร็วเท่ากัน การดลเท่ากัน แต่ผนังนุ่มยืดเวลา แรงดลจึงน้อยกว่า',
    build: (c) => labStage(c, { view: [[0, 0.3, 0], 2.0, 0.5], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.6), mat(0x64748b)); wall.position.set(0.8, 0.3, 0); world.add(wall); const b = ball(c, 0xff7a1a, 0.08); world.add(b);
        let w = 'hard', t = -1; const W = { hard: ['คอนกรีต', 0.01, 0x64748b], soft: ['ฟองน้ำ', 0.1, 0xfde68a] };
        const gr = graph(c, { xmax: 0.15, ymax: 700, xl: 't (s)', yl: 'F (N)', hgt: 170, series: [{ color: '#64748b' }, { color: '#f5b400' }] }); const out = h('div', { class: 'card' });
        const curve = (dt) => { const J = 0.5 * 8; const pts = []; for (let k = 0; k <= 40; k++) { const s = k / 40 * dt; pts.push([0.02 + s, J / dt * 1.57 * Math.sin(Math.PI * s / dt) * 0.637 * 1.57]); } return pts; };
        panel.append(seg(c, Object.entries(W).map(([k, v]) => [k, v[0]]), w, (k) => { w = k; wall.material.color.set(W[k][2]); }), h('button', { class: 'btn pri big', onclick: () => { t = 0; ran(); } }, '▶ ขว้างลูกบอล 0.5 kg ด้วย 4 m/s'), gr.el, out);
        return { update(dt) { if (t < 0) return; t += dt; const x = t < 0.5 ? -0.6 + t * 2.6 : 0.7 - (t - 0.5) * 2.6; b.position.set(Math.min(x, 0.7), 0.3, 0); b.scale.x = Math.abs(x - 0.7) < 0.03 ? (w === 'hard' ? 0.8 : 0.6) : 1;
          if (t > 1.0) { t = -1; const k = w === 'hard' ? 0 : 1, dtc = W[w][1]; gr.set(k, curve(dtc)); out.replaceChildren(h('div', {}, `Δp = m(v − u) = 0.5(−4 − 4) = −4 kg·m/s → การดล 4 N·s`), h('b', {}, `${W[w][0]}: เวลาชน ${dtc} s → แรงดลเฉลี่ย = 4/${dtc} = ${f(4 / dtc, 0)} N`)); } } };
      },
      quiz: [
        { q: 'พื้นที่ใต้กราฟแรงลัพธ์กับเวลาคือปริมาณใด', a: ['การดล (เท่ากับโมเมนตัมที่เปลี่ยนไป)', 'งาน', 'กำลัง', 'ความเร่ง'], ok: 0 },
        { q: 'ทำไมการเพิ่มเวลาการชนจึงลดแรงดล', a: ['การดลเท่าเดิม เมื่อ Δt มากขึ้น F = J/Δt จึงลดลง', 'โมเมนตัมหายไป', 'มวลลดลง', 'ความเร็วเพิ่มขึ้น'], ok: 0 },
        { q: 'หน่วยของการดลคือ', a: ['N·s', 'N/s', 'J', 'W'], ok: 0 },
        { q: 'ลูกบอล 300 g ตกจากสูง 20 m กระทบพื้นแล้วกระดอนสูง 10 m (g = 10 m/s²) การดลประมาณเท่าใด', a: ['10.2 N·s', '3 N·s', '6 N·s', '1.8 N·s'], ok: 0, why: 'ลง 20 m/s ขึ้น √200 ≈ 14.1 m/s → 0.3(20 + 14.1) ≈ 10.2 N·s' },
      ] }) },
  { name: 'ไข่ไม่แตก!', e5: 'เกม', goal: 'เกมกู้ไข่! ไข่ 0.06 kg ตกจากที่สูงลงบนวัสดุรองรับ เลือกความหนาวัสดุให้เวลาชนนานพอ แรงดลเฉลี่ยต้องไม่เกิน 5 N ไข่จึงไม่แตก F = mv/Δt (v = √(2gh))',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.6, 0], 2.2, 0.3); world.add(ground(c, 0x475569, 2));
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), mat(0xfde68a)); world.add(pad); const egg = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), mat(0xfff7e6)); egg.scale.y = 1.3; world.add(egg);
      const yolk = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), mat(0xfbbf24)); yolk.rotation.x = -Math.PI / 2; yolk.visible = false; world.add(yolk);
      const HS = [1, 2, 3]; let i = 0, tries = 0, pts = 0, th = 2, run = null; const ui = h('div'); body.replaceChildren(ui);
      const setPad = () => { pad.scale.y = th / 100; pad.position.y = th / 200; };
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; yolk.visible = false; egg.visible = true; egg.position.set(0, 1.4, 0); setPad();
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ความสูง ${HS[i]} m`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ปล่อยไข่จาก ${HS[i]} m`, 'ใช้วัสดุให้บางที่สุดที่ไข่ยังไม่แตก (เวลาชน ≈ ความหนา cm × 0.01 s)'),
          slider(c, 'ความหนาวัสดุรองรับ', { min: 1, max: 20, step: 1, val: th, unit: 'cm' }, (v) => { th = v; setPad(); }), h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; run = { t: 0, H: HS[i] }; } }, '🥚 ปล่อยไข่')); };
      show();
      return { update(dt) { if (!run) return; run.t += dt; const top = th / 100 + 0.08; egg.position.y = Math.max(top, 1.4 - 0.5 * 10 * (run.t * 0.6) ** 2 * 0.3);
        if (egg.position.y <= top && !run.done) { run.done = true; const v = Math.sqrt(2 * 10 * run.H), F = 0.06 * v / (th * 0.01), needTh = Math.ceil(0.06 * v / 5 / 0.01);
          if (F <= 5) { if (th > needTh + 1) { Sound.tap(); toast(`ไข่ไม่แตก (F = ${f(F, 1)} N) แต่ใช้วัสดุหนาเกิน ลองบางลง`, 2400); setTimeout(() => { run = null; egg.position.y = 1.4; }, 1200); } else { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`รอด! F = mv/Δt = ${f(F, 1)} N`, 2400); setTimeout(() => { run = null; i++; show(); }, 1400); } }
          else { Sound.bad(); egg.visible = false; yolk.visible = true; yolk.position.y = top - 0.07; toast(`แตก! F = ${f(F, 1)} N เกิน 5 N → เพิ่มความหนา`, 2400); setTimeout(() => { run = null; yolk.visible = false; egg.visible = true; egg.position.y = 1.4; }, 1500); } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการดลและแรงดล', build: (c) => boss(c, [
    { q: 'ถุงลมนิรภัยช่วยลดอันตรายได้เพราะ', a: ['ยืดเวลาการหยุด ทำให้แรงดลน้อยลง', 'ลดโมเมนตัมเริ่มต้น', 'เพิ่มมวลผู้โดยสาร', 'ลดการดล'], ok: 0 },
    { q: 'การดลมีทิศเดียวกับ', a: ['แรงลัพธ์ (และ Δp)', 'ความเร็วต้นเสมอ', 'ความเร็วปลายเสมอ', 'ไม่มีทิศ'], ok: 0 },
    { q: 'ทฤษฎีบทการดล–โมเมนตัมกล่าวว่า', a: ['การดลเท่ากับโมเมนตัมที่เปลี่ยนไป', 'การดลเท่ากับพลังงานจลน์', 'แรงเท่ากับโมเมนตัม', 'โมเมนตัมคงตัวเสมอ'], ok: 0 },
    { q: 'นักกีฬากระโดดสูงลงบนเบาะหนา ๆ เพราะ', a: ['เวลาชนนานขึ้น แรงกระทำต่อร่างกายน้อยลง', 'เบาะทำให้การดลเป็นศูนย์', 'เบาะเพิ่มความเร็ว', 'ลดน้ำหนักตัว'], ok: 0 },
    { q: 'ตีลูกกอล์ฟ 0.05 kg ให้วิ่ง 40 m/s ไม้สัมผัสลูก 0.002 s แรงดลเฉลี่ยเท่าใด', a: ['1,000 N', '2 N', '100 N', '4,000 N'], ok: 0 },
  ]) },
] };

// ---------------- 6.4 การอนุรักษ์โมเมนตัม
const L4 = { title: 'การอนุรักษ์โมเมนตัม', stages: [
  { name: 'นักสเก็ตผลักกัน', e5: 'ขั้นสำรวจและค้นหา', goal: 'เมื่อไม่มีแรงภายนอกกระทำต่อระบบ โมเมนตัมรวมคงตัว นักสเก็ตสองคนยืนนิ่งแล้วผลักกัน โมเมนตัมรวมยังเป็นศูนย์ m₁v₁ + m₂v₂ = 0',
    build: (c) => labStage(c, { view: [[0, 0.3, 0], 2.4, 0.6], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const ice = new THREE.Mesh(new THREE.CircleGeometry(2, 48), mat(0xe0f2fe, { roughness: 0.1 })); ice.rotation.x = -Math.PI / 2; world.add(ice);
        const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 4, 8), mat(0x3b82f6)), s2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 4, 8), mat(0xe23d5a)); world.add(s1, s2);
        const a1 = arrow(c, 0x3b82f6, { text: 'p₁' }), a2 = arrow(c, 0xe23d5a, { text: 'p₂' }); world.add(a1, a2);
        let m1 = 60, m2 = 40, t = -1; const J = 120; const out = h('div', { class: 'card' });
        const reset = () => { s1.position.set(-0.1, 0.23, 0); s2.position.set(0.1, 0.23, 0); a1.visible = a2.visible = false; };
        reset();
        panel.append(slider(c, 'มวลคนซ้าย', { min: 30, max: 90, step: 10, val: m1, unit: 'kg' }, (v) => { m1 = v; reset(); }), slider(c, 'มวลคนขวา', { min: 30, max: 90, step: 10, val: m2, unit: 'kg' }, (v) => { m2 = v; reset(); }),
          h('button', { class: 'btn pri big', onclick: () => { reset(); t = 0; ran(); Sound.whoosh(); out.replaceChildren(h('div', {}, `v₁ = −${J}/${m1} = −${f(J / m1, 2)} m/s · v₂ = +${J}/${m2} = +${f(J / m2, 2)} m/s`), h('b', {}, `โมเมนตัมรวม = ${m1}(−${f(J / m1, 2)}) + ${m2}(${f(J / m2, 2)}) = 0`)); } }, '🤜🤛 ผลัก!'), out);
        return { update(dt) { if (t < 0) return; t += dt; const v1 = -J / m1, v2 = J / m2; s1.position.x = Math.max(-1.8, -0.1 + v1 * t * 0.3); s2.position.x = Math.min(1.8, 0.1 + v2 * t * 0.3); a1.visible = a2.visible = true; a1.userData.set(s1.position.clone().add(V(c, 0, 0.3, 0)), V(c, -0.4, 0, 0)); a2.userData.set(s2.position.clone().add(V(c, 0, 0.3, 0)), V(c, 0.4, 0, 0)); if (t > 6) t = -1; } };
      },
      quiz: [
        { q: 'นักสเก็ต 60 kg และ 40 kg ยืนนิ่งแล้วผลักกัน ถ้าคน 60 kg เคลื่อนที่ 2 m/s คน 40 kg เคลื่อนที่เร็วเท่าใด', a: ['3 m/s', '2 m/s', '1.33 m/s', '4 m/s'], ok: 0 },
        { q: 'กฎการอนุรักษ์โมเมนตัมใช้ได้เมื่อใด', a: ['ไม่มีแรงภายนอกลัพธ์กระทำต่อระบบ', 'ไม่มีแรงภายใน', 'วัตถุหยุดนิ่งเท่านั้น', 'ทุกกรณี'], ok: 0 },
        { q: 'ปืน 4 kg ยิงกระสุน 20 g ด้วยความเร็ว 400 m/s ปืนสะท้อนถอยหลังเร็วเท่าใด', a: ['2 m/s', '1 m/s', '4 m/s', '0.5 m/s'], ok: 0 },
      ] }) },
  { name: 'นักบินอวกาศหลงทาง', e5: 'เกม', goal: 'เกมกู้ภัยอวกาศ! นักบินมวล 80 kg ลอยนิ่งห่างยาน ต้องขว้างเครื่องมือไปทางตรงข้ามเพื่อให้ตัวเองลอยกลับยานด้วยความเร็วตามกำหนด mᵤvᵤ = mₙvₙ',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.6, 0], 2.8, 0.2); world.add(particles(c, 600, 12));
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16), mat(0xcbd5e1, { metalness: 0.5 })); st.rotation.z = Math.PI / 2; st.position.set(-1.4, 0.6, 0); world.add(st);
      const astro = new THREE.Group(); const ab = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 4, 8), mat(0xffffff)); astro.add(ab); const vis = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), mat(0xf59e0b, { metalness: 0.8, roughness: 0.1 })); vis.position.set(-0.05, 0.12, 0); astro.add(vis); world.add(astro);
      const tool = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), mat(0x94a3b8, { metalness: 0.8 })); world.add(tool);
      const R = [[2, 0.5], [4, 0.4], [5, 0.25]]; let i = 0, tries = 0, pts = 0, vt = 10, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; astro.position.set(0.6, 0.6, 0); tool.position.set(0.7, 0.55, 0); const [mt, va] = R[i];
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ภารกิจ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `เครื่องมือ ${mt} kg · ต้องลอยกลับด้วย ${va} m/s`, 'เลือกความเร็วที่ขว้างเครื่องมือ (นักบิน 80 kg)'), slider(c, 'ความเร็วขว้าง', { min: 1, max: 30, step: 1, val: vt, unit: 'm/s' }, (v) => vt = v),
          h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; run = { va: mt * vt / 80, need: va, t: 0 }; Sound.whoosh(); } }, '🔧 ขว้าง!')); };
      show();
      return { update(dt) { astro.rotation.z = Math.sin(performance.now() / 900) * 0.1; if (!run) return; run.t += dt; astro.position.x = 0.6 - run.va * run.t * 0.6; tool.position.x = 0.7 + run.t * 0.8;
        if (run.t > 1.8) { const r = run; run = null; if (Math.abs(r.va - r.need) <= 0.03) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`กลับยานได้! v = mᵤvᵤ/80 = ${f(r.va, 2)} m/s`, 2400); i++; setTimeout(show, 1400); } else { Sound.bad(); toast(`ลอยกลับด้วย ${f(r.va, 2)} m/s ${r.va > r.need ? 'เร็วไป' : 'ช้าไป'}`, 2200); astro.position.x = 0.6; } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการอนุรักษ์โมเมนตัม', build: (c) => boss(c, [
    { q: 'กฎการอนุรักษ์โมเมนตัมกล่าวว่า', a: ['เมื่อไม่มีแรงภายนอกกระทำ โมเมนตัมรวมของระบบคงตัว', 'พลังงานจลน์คงตัวเสมอ', 'โมเมนตัมของแต่ละวัตถุคงตัว', 'แรงภายในทำให้โมเมนตัมรวมเปลี่ยน'], ok: 0 },
    { q: 'จรวดในอวกาศเคลื่อนที่ไปข้างหน้าได้เพราะ', a: ['พ่นแก๊สออกด้านหลัง โมเมนตัมรวมคงตัว จรวดจึงได้โมเมนตัมไปข้างหน้า', 'อากาศดันจรวด', 'แรงโน้มถ่วงดึง', 'ไม่มีเหตุผล'], ok: 0 },
    { q: 'ระบบมีโมเมนตัมรวม 10 kg·m/s ก่อนชน หลังชน (ไม่มีแรงภายนอก) โมเมนตัมรวมเท่าใด', a: ['10 kg·m/s', '0', '20 kg·m/s', 'ไม่ทราบ'], ok: 0 },
    { q: 'คนกระโดดจากเรือขึ้นฝั่ง เรือเคลื่อนที่ถอยหลังเพราะ', a: ['โมเมนตัมรวมของคนกับเรือต้องคงตัว', 'น้ำผลักเรือ', 'ลมพัด', 'เรือเบา'], ok: 0 },
    { q: 'ปืนใหญ่ 1,000 kg ยิงลูกกระสุน 10 kg ด้วย 200 m/s ปืนถอยหลังเร็วเท่าใด', a: ['2 m/s', '20 m/s', '0.2 m/s', '200 m/s'], ok: 0 },
  ]) },
] };

// ---------------- 6.5 การชนของวัตถุในหนึ่งมิติ
const L5 = { title: 'การชนของวัตถุในหนึ่งมิติ', stages: [
  { name: 'ห้องทดลองการชน', e5: 'กิจกรรม 6.1', goal: 'ให้รถ A ชนรถ B ที่หยุดนิ่ง เลือกแบบการชน: ยืดหยุ่น (พลังงานจลน์คงตัว) ไม่ยืดหยุ่น หรือชนแล้วติดกัน (เสียพลังงานจลน์มากที่สุด) โมเมนตัมรวมคงตัวทุกแบบ',
    build: (c) => labStage(c, { view: [[0, 0.2, 0], 2.4, 0.6], minRuns: 3, ready: 'ลองครบแล้ว → ตอบคำถาม',
      setup({ world, panel, h, ran }) {
        world.add(road(c, { from: -10, to: 10, step: 2, scale: 0.12, width: 0.35 })); const A = cart(c, 0x3b82f6), B = cart(c, 0xe23d5a); world.add(A, B, A.userData.p, B.userData.p);
        let mA = 2, mB = 1, u = 3, type = 'el', t = -1, xA, xB, vA, vB, hit; const out = h('div', { class: 'card' });
        const res = () => { if (type === 'stick') { const v = mA * u / (mA + mB); return [v, v]; } const e = type === 'el' ? 1 : 0.5; return [(mA - e * mB) * u / (mA + mB), (1 + e) * mA * u / (mA + mB)]; };
        const reset = () => { xA = -8; xB = 0; vA = u; vB = 0; hit = false; t = 0; };
        const place = () => { A.position.x = -0.96; B.position.x = 0; A.userData.p.visible = B.userData.p.visible = false; }; place();
        panel.append(seg(c, [['el', 'ยืดหยุ่น'], ['in', 'ไม่ยืดหยุ่น'], ['stick', 'ติดกันไป']], type, (k) => { type = k; place(); }), slider(c, 'มวลรถ A', { min: 1, max: 3, step: 1, val: mA, unit: 'kg' }, (v) => mA = v), slider(c, 'มวลรถ B (หยุดนิ่ง)', { min: 1, max: 3, step: 1, val: mB, unit: 'kg' }, (v) => mB = v),
          h('button', { class: 'btn pri big', onclick: () => { reset(); } }, '▶ ชน!'), out);
        return { update(dt) { if (t < 0) return; t += dt; xA += vA * dt; xB += vB * dt; if (!hit && xA + 1.7 >= xB) { hit = true; Sound.thud(0.3); [vA, vB] = res();
            const Ek0 = 0.5 * mA * u * u, Ek1 = 0.5 * mA * vA * vA + 0.5 * mB * vB * vB;
            out.replaceChildren(h('div', {}, `ก่อนชน: Σp = ${mA}×${u} = ${mA * u} kg·m/s · ΣEk = ${f(Ek0, 2)} J`), h('div', {}, `หลังชน: vA = ${f(vA, 2)} m/s, vB = ${f(vB, 2)} m/s`), h('b', {}, `Σp = ${f(mA * vA + mB * vB, 2)} kg·m/s · ΣEk = ${f(Ek1, 2)} J ${Ek1 >= Ek0 - 1e-6 ? '(คงตัว)' : `(หายไป ${f((1 - Ek1 / Ek0) * 100, 0)}%)`}`)); }
          A.position.x = xA * 0.12; B.position.x = xB * 0.12; A.userData.p.visible = Math.abs(vA) > 1e-6; B.userData.p.visible = Math.abs(vB) > 1e-6; A.userData.p.userData.set(A.position.clone().add(V(c, 0, 0.18, 0)), V(c, mA * vA * 0.05, 0, 0)); B.userData.p.userData.set(B.position.clone().add(V(c, 0, 0.18, 0)), V(c, mB * vB * 0.05, 0, 0));
          if (t > 6) { t = -1; ran(); } } };
      },
      quiz: [
        { q: 'รถ A 2 kg วิ่ง 3 m/s ชนรถ B 1 kg ที่หยุดนิ่ง แล้วติดกันไป ความเร็วหลังชนเท่าใด', a: ['2 m/s', '1.5 m/s', '3 m/s', '1 m/s'], ok: 0 },
        { q: 'จากข้อที่แล้ว พลังงานจลน์ของระบบหายไปเท่าใด', a: ['3 J', '0 J', '6 J', '9 J'], ok: 0, why: 'ก่อน 9 J หลัง ½(3)(2²) = 6 J หายไป 3 J' },
        { q: 'ลูกบอลมวลเท่ากัน A ชน B ที่หยุดนิ่งแบบยืดหยุ่นด้วย 4 m/s หลังชนเป็นอย่างไร', a: ['A หยุด B วิ่ง 4 m/s', 'ทั้งคู่วิ่ง 2 m/s', 'A สะท้อนกลับ 4 m/s', 'B หยุด A วิ่งต่อ'], ok: 0 },
        { q: 'การชนแบบยืดหยุ่นคือ', a: ['พลังงานจลน์รวมก่อนและหลังชนเท่ากัน', 'วัตถุติดกันหลังชน', 'โมเมนตัมไม่คงตัว', 'วัตถุบุบ'], ok: 0 },
      ] }) },
  { name: 'ทายผลบิลเลียด', e5: 'เกม', goal: 'เกมเซียนบิลเลียด! ลูกขาวชนลูกเป้าหมายในหนึ่งมิติ ทายผลก่อนดูการชนจริง',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, shuffle, toast } = c;
      frame([0, 0.2, 0], 2.2, 0.8); const tb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 1.2), mat(0x0f6b3a)); tb.position.y = -0.02; world.add(tb);
      const A = ball(c, 0xffffff, 0.06), B = ball(c, 0xe23d5a, 0.06); world.add(A, B);
      const R = shuffle([
        ['ลูกมวลเท่ากัน ชนแบบยืดหยุ่น (ลูกขาว 4 m/s)', 1, 1, 'el', ['ลูกขาวหยุด ลูกแดงวิ่ง 4 m/s', 'ทั้งคู่วิ่ง 2 m/s', 'ลูกขาวสะท้อนกลับ']],
        ['ลูกมวลเท่ากัน ชนแล้วติดกัน (ลูกขาว 4 m/s)', 1, 1, 'stick', ['ทั้งคู่วิ่งไปด้วยกัน 2 m/s', 'ลูกขาวหยุด ลูกแดงวิ่ง 4 m/s', 'ทั้งคู่หยุด']],
        ['ลูกขาวเบากว่ามาก ชนลูกหนักแบบยืดหยุ่น', 1, 10, 'el', ['ลูกขาวกระดอนกลับ ลูกหนักเคลื่อนที่ช้า ๆ', 'ลูกขาวหยุด', 'ทั้งคู่วิ่งเร็วเท่ากัน']],
        ['ลูกขาวหนักกว่ามาก ชนลูกเบาแบบยืดหยุ่น', 10, 1, 'el', ['ลูกขาววิ่งต่อเกือบเท่าเดิม ลูกเบาพุ่งเร็วเกือบ 2 เท่า', 'ลูกขาวหยุด', 'ลูกขาวกระดอนกลับ']],
      ]); let i = 0, ok = 0, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 4) return finish(ok >= 4 ? 3 : ok >= 3 ? 2 : 1, `ทายถูก ${ok}/4`); const [n, mA, mB, ty, opts] = R[i]; A.position.set(-1, 0.06, 0); B.position.set(0, 0.06, 0); A.scale.setScalar(Math.cbrt(mA) * 0.8); B.scale.setScalar(Math.cbrt(mB) * 0.8);
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ช็อต ${i + 1}/4`), h('span', { class: 'chip' }, `ถูก ${ok}`)), mission(c, 'ทายผลหลังชน', n), ...shuffle(opts.map((o, k) => [o, k])).map(([o, k]) => h('button', { class: 'opt', onclick: () => { if (run) return; if (k === 0) { ok++; Sound.ok(); c.addXP(2); } else Sound.bad(); toast(k === 0 ? 'ถูกต้อง! ดูการชนจริง' : `ผลจริง: ${opts[0]}`, 2400);
          let vA, vB; const u = 4; if (ty === 'stick') vA = vB = mA * u / (mA + mB); else { vA = (mA - mB) * u / (mA + mB); vB = 2 * mA * u / (mA + mB); } run = { u, vA, vB, t: 0, hit: false }; } }, o))); };
      show();
      return { update(dt) { if (!run) return; run.t += dt; const s = 0.12; if (!run.hit) { A.position.x += run.u * dt * s; if (A.position.x >= -0.12) { run.hit = true; Sound.tone(1500, 0.05, 'triangle', 0.2); } } else { A.position.x += run.vA * dt * s; B.position.x += run.vB * dt * s; }
        if (run.t > 3.2) { run = null; i++; setTimeout(show, 300); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการชน', build: (c) => boss(c, [
    { q: 'ข้อใดเป็นการชนแบบยืดหยุ่น', a: ['ลูกบิลเลียดชนกันโดยพลังงานจลน์รวมก่อนและหลังชนเท่ากัน', 'รถทดลองติดดินน้ำมันชนแล้วติดกัน', 'ลูกกระสุนฝังเข้าไปในไม้', 'รถยนต์ชนกันแล้วบุบ'], ok: 0 },
    { q: 'ในการชนทุกแบบ (ไม่มีแรงภายนอก) ปริมาณใดคงตัวเสมอ', a: ['โมเมนตัมรวม', 'พลังงานจลน์รวม', 'ความเร็วของแต่ละวัตถุ', 'พลังงานศักย์'], ok: 0 },
    { q: 'รถ 2 kg วิ่ง 3 m/s ชนรถ 1 kg ที่หยุดนิ่งแล้วติดกัน พลังงานจลน์ที่หายไปเท่าใด', a: ['3 J', '6 J', '9 J', '0 J'], ok: 0 },
    { q: 'การชนแบบไม่ยืดหยุ่น พลังงานจลน์ที่หายไปเปลี่ยนเป็นอะไร', a: ['ความร้อน เสียง และงานที่ทำให้วัตถุเปลี่ยนรูป', 'หายไปเฉย ๆ', 'โมเมนตัม', 'มวล'], ok: 0 },
    { q: 'ลูกบอล A และ B มวลเท่ากัน A วิ่ง 4 m/s ชน B ที่หยุดนิ่งแบบยืดหยุ่น หลังชน A และ B มีความเร็วเท่าใด', a: ['0 และ 4 m/s', '2 และ 2 m/s', '4 และ 0 m/s', '−2 และ 6 m/s'], ok: 0 },
  ]) },
] };

// ---------------- 6.6 การดีดตัวแยกจากกันของวัตถุ
const L6 = { title: 'การดีดตัวแยกจากกันของวัตถุ', stages: [
  { name: 'รถสปริงดีดตัว', e5: 'กิจกรรม 6.2', goal: 'รถสองคันหยุดนิ่งมีสปริงอัดอยู่ตรงกลาง เมื่อปล่อย รถแยกออกจากกันในทิศตรงข้าม m₁v₁ = m₂v₂ รถที่เบากว่าวิ่งเร็วกว่า ถ้าวางกำแพงให้ชนพร้อมกัน ระยะทางจะเป็นอัตราส่วนกลับกับมวล',
    build: (c) => labStage(c, { view: [[0, 0.2, 0], 2.4, 0.6], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(road(c, { from: -10, to: 10, step: 2, scale: 0.12, width: 0.35 })); const A = cart(c, 0x3b82f6), B = cart(c, 0xe23d5a); world.add(A, B, A.userData.p, B.userData.p);
        const sp = spring(c, 0xffc83d, 6, 0.03); sp.rotation.z = -Math.PI / 2; world.add(sp);
        let m1 = 2, m2 = 1, t = -1; const J = 6; const out = h('div', { class: 'card' });
        const reset = () => { A.position.x = -0.12; B.position.x = 0.12; sp.position.set(-0.02, 0.06, 0); sp.userData.len(0.04); sp.visible = true; A.userData.p.visible = B.userData.p.visible = false; };
        reset();
        panel.append(slider(c, 'มวลรถซ้าย m₁', { min: 1, max: 4, step: 1, val: m1, unit: 'kg' }, (v) => { m1 = v; reset(); }), slider(c, 'มวลรถขวา m₂', { min: 1, max: 4, step: 1, val: m2, unit: 'kg' }, (v) => { m2 = v; reset(); }),
          h('button', { class: 'btn pri big', onclick: () => { reset(); t = 0; Sound.tone(300, 0.15, 'square', 0.1, 0, 3); ran(); out.replaceChildren(h('div', {}, `v₁ = −${J}/${m1} = −${f(J / m1, 2)} m/s · v₂ = +${J}/${m2} = +${f(J / m2, 2)} m/s`), h('b', {}, `ก่อนแยก Σp = 0 · หลังแยก Σp = ${m1}(−${f(J / m1, 2)}) + ${m2}(${f(J / m2, 2)}) = 0`), h('div', { class: 'mut' }, `อัตราส่วนระยะทางในเวลาเท่ากัน s₁ : s₂ = m₂ : m₁ = ${m2} : ${m1}`)); } }, '💥 ปล่อยสปริง'), out);
        return { update(dt) { if (t < 0) return; t += dt; sp.visible = false; const v1 = -J / m1, v2 = J / m2; A.position.x = Math.max(-1.2, -0.12 + v1 * t * 0.12); B.position.x = Math.min(1.2, 0.12 + v2 * t * 0.12);
          A.userData.p.visible = B.userData.p.visible = true; A.userData.p.userData.set(A.position.clone().add(V(c, 0, 0.18, 0)), V(c, -J * 0.05, 0, 0)); B.userData.p.userData.set(B.position.clone().add(V(c, 0, 0.18, 0)), V(c, J * 0.05, 0, 0)); if (t > 5) t = -1; } };
      },
      quiz: [
        { q: 'รถ 2 kg และ 1 kg ดีดตัวแยกจากกัน ถ้ารถ 2 kg วิ่ง 3 m/s รถ 1 kg วิ่งเร็วเท่าใด', a: ['6 m/s', '3 m/s', '1.5 m/s', '2 m/s'], ok: 0 },
        { q: 'ก่อนดีดตัว รถทั้งสองหยุดนิ่ง หลังดีดตัวโมเมนตัมรวมเป็นเท่าใด', a: ['ศูนย์', 'มากกว่าศูนย์', 'น้อยกว่าศูนย์', 'ไม่ทราบ'], ok: 0 },
        { q: 'พลังงานจลน์ของรถทั้งสองหลังดีดตัวมาจากที่ใด', a: ['พลังงานศักย์ยืดหยุ่นในสปริง', 'โมเมนตัม', 'แรงโน้มถ่วง', 'ไม่มีพลังงานจลน์'], ok: 0 },
      ] }) },
  { name: 'ปืนใหญ่ถอยหลัง', e5: 'เกม', goal: 'เกมป้อมปืน! เลือกมวลลูกกระสุนให้ปืนใหญ่ (500 kg) ถอยหลังไม่เกินที่รางกันชนรับได้ แต่ลูกกระสุนต้องมีโมเมนตัมมากพอทำลายเป้า m_g v_g = m_b v_b',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.3, 0], 2.6, 0.6); world.add(ground(c, 0x3f7a4a, 3));
      const gun = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.6, 16), mat(0x334155, { metalness: 0.6 })); br.rotation.z = -Math.PI / 2; br.position.set(0.2, 0.2, 0); gun.add(br); const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16), mat(0x78350f)); wh.rotation.x = Math.PI / 2; wh.position.set(0, 0.12, 0.12); gun.add(wh); const wh2 = wh.clone(); wh2.position.z = -0.12; gun.add(wh2); world.add(gun);
      const sh = ball(c, 0x111827, 0.04); world.add(sh); const tgt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.5), mat(0xd6b98c)); tgt.position.set(1.6, 0.25, 0); world.add(tgt);
      const R = [[2, 400], [1.5, 300], [3, 900]]; let i = 0, tries = 0, pts = 0, mb = 5, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; gun.position.x = -0.6; sh.position.set(-0.1, 0.2, 0); tgt.rotation.z = 0; const [vmax, pneed] = R[i];
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `นัดที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `กระสุนออกด้วย 200 m/s`, `ปืนถอยได้ไม่เกิน ${vmax} m/s · ต้องการโมเมนตัมกระสุนอย่างน้อย ${pneed} kg·m/s`),
          slider(c, 'มวลกระสุน', { min: 1, max: 10, step: 0.5, val: mb, unit: 'kg', dec: 1 }, (v) => mb = v), h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; run = { t: 0, vg: mb * 200 / 500, p: mb * 200, vmax, pneed }; Sound.thud(0.6); Sound.noise(0.4, 0.3, 300, 0.5); } }, '💥 ยิง!')); };
      show();
      return { update(dt) { if (!run) return; run.t += dt; sh.position.x = -0.1 + run.t * 3; gun.position.x = -0.6 - Math.min(0.5, run.vg * run.t * 0.15); if (sh.position.x > 1.55 && run.p >= run.pneed) tgt.rotation.z = Math.min(1.4, tgt.rotation.z + dt * 4);
        if (run.t > 1.2) { const r = run; run = null; const ok = r.vg <= r.vmax + 1e-9 && r.p >= r.pneed; if (ok) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`สำเร็จ! ปืนถอย ${f(r.vg, 2)} m/s · p กระสุน ${f(r.p, 0)} kg·m/s`, 2600); i++; setTimeout(show, 1400); } else { Sound.bad(); toast(r.vg > r.vmax ? `ปืนถอยแรงเกิน (${f(r.vg, 2)} m/s) → ลดมวลกระสุน` : `กระสุนเบาไป (p = ${f(r.p, 0)}) → เพิ่มมวล`, 2400); gun.position.x = -0.6; sh.position.x = -0.1; } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการดีดตัวแยกและทั้งหน่วยโมเมนตัม', build: (c) => boss(c, [
    { q: 'วัตถุสองก้อนดีดตัวแยกจากกันจากหยุดนิ่ง อัตราส่วนความเร็ว v₁ : v₂ เท่ากับ', a: ['m₂ : m₁', 'm₁ : m₂', '1 : 1', 'm₁² : m₂²'], ok: 0 },
    { q: 'ลูกปืน 4 g ความเร็ว 1,000 m/s ทะลุแท่งไม้ 800 g ที่แขวนไว้ ออกมาด้วย 400 m/s แท่งไม้มีความเร็วเท่าใด', a: ['3 m/s', '5 m/s', '2 m/s', '1.5 m/s'], ok: 0, why: '0.004(1000 − 400) = 0.8 v → v = 3 m/s' },
    { q: 'จากข้อที่แล้ว แท่งไม้แกว่งขึ้นสูงเท่าใด (g = 10 m/s²)', a: ['0.45 m', '0.30 m', '0.90 m', '0.15 m'], ok: 0, why: 'h = v²/2g = 9/20 = 0.45 m' },
    { q: 'การดีดตัวแยกจากกัน พลังงานจลน์รวมเป็นอย่างไร', a: ['เพิ่มขึ้น เพราะได้พลังงานจากแหล่งภายใน เช่น สปริงหรือการระเบิด', 'คงตัว', 'ลดลง', 'เป็นศูนย์'], ok: 0 },
    { q: 'นักสเกตสองคนมวล 60 และ 40 kg ผลักกันจากหยุดนิ่ง คน 60 kg เคลื่อนที่ 2 m/s คน 40 kg เคลื่อนที่เท่าใด', a: ['3 m/s', '2 m/s', '1.33 m/s', '4 m/s'], ok: 0 },
  ]) },
] };

export const LESSONS = [L1, L2, L3, L4, L5, L6];
