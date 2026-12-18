// หน่วยที่ 3 แรงและกฎการเคลื่อนที่ — 8 บทเรียนตามแผนที่ 1–8
import { Sound } from './app.js';
import { anim, arrow, graph, slider, seg, card, mission, road, car, block, ball, ground, spring, particles, tasks, starsByTries, boss, labStage, f, clamp, G } from './kit.js';
const V = (c, x, y, z) => new c.THREE.Vector3(x, y, z);

// ---------------- 3.1 แรง
const FB = [
  { n: 'กล่องวางนิ่งบนโต๊ะ', f: ['W', 'N'], why: 'มีแรงโน้มถ่วง (น้ำหนัก) และแรงแนวฉากจากโต๊ะ' },
  { n: 'โคมไฟแขวนด้วยเชือก', f: ['W', 'T'], why: 'มีน้ำหนักและแรงดึงในเส้นเชือก' },
  { n: 'ดันกล่องให้เลื่อนไปบนพื้นฝืด', f: ['W', 'N', 'F', 'f'], why: 'น้ำหนัก แรงแนวฉาก แรงดัน และแรงเสียดทานต้านการเคลื่อนที่' },
  { n: 'ลูกบอลลอยกลางอากาศหลังถูกโยน (ไม่คิดแรงต้านอากาศ)', f: ['W'], why: 'หลังหลุดจากมือแล้วไม่มีแรงจากมือ มีเพียงน้ำหนัก' },
];
const FN = { W: ['น้ำหนัก (W)', 0xef4444], N: ['แรงแนวฉาก (N)', 0x22c55e], T: ['แรงดึงเชือก (T)', 0xf59e0b], F: ['แรงดัน (F)', 0x3b82f6], f: ['แรงเสียดทาน (f)', 0xa855f7] };
const L1 = { title: 'แรง', stages: [
  { name: 'แผนภาพแรง', e5: 'ขั้นสำรวจและค้นหา', goal: 'เขียนแผนภาพของแรงที่กระทำต่อวัตถุอิสระ (free body diagram) เลือกแรงทุกแรงที่กระทำต่อวัตถุสีส้มให้ครบและไม่เกิน',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, toast } = c;
      frame([0, 0.5, 0], 2.4, 0.6); const A = anim();
      let i = 0, miss = 0, scene = null; const ui = h('div'); body.replaceChildren(ui);
      const arrows = {};
      const build = (k) => {
        if (scene) world.remove(scene); scene = new THREE.Group(); world.add(scene); Object.keys(arrows).forEach((x) => delete arrows[x]);
        const obj = k === 3 ? ball(c, 0xff7a1a, 0.12) : block(c, 0xff7a1a, 0.35, 0.3, 0.3);
        if (k === 0 || k === 2) { const t = c.table(1.8, 1); scene.add(t); obj.position.set(0, 0, 0); }
        if (k === 1) { const ceil = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.4), mat(0x64748b)); ceil.position.y = 1.5; scene.add(ceil); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), mat(0xffffff)); r.position.y = 1.05; scene.add(r); obj.position.y = 0.3; }
        if (k === 3) obj.position.y = 0.8;
        if (k === 2) { const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), mat(0xffd0a8)); hand.position.set(-0.26, 0.15, 0); scene.add(hand); }
        scene.add(obj); scene.userData.obj = obj;
        const ctr = obj.position.clone().add(V(c, 0, k === 3 ? 0 : 0.15, 0));
        const dirs = { W: V(c, 0, -0.5, 0), N: V(c, 0, 0.5, 0), T: V(c, 0, 0.6, 0), F: V(c, 0.5, 0, 0), f: V(c, -0.35, 0, 0) };
        for (const key of Object.keys(FN)) { const a = arrow(c, FN[key][1], { text: key }); const from = key === 'f' ? obj.position.clone().add(V(c, 0, 0.01, 0.16)) : ctr; a.userData.set(from, dirs[key]); a.visible = false; scene.add(a); arrows[key] = a; }
      };
      const show = () => {
        if (i >= FB.length) return finish(miss === 0 ? 3 : miss <= 2 ? 2 : 1, `ตอบพลาด ${miss} ครั้ง`);
        const sc = FB[i]; build(i); const pick = new Set();
        const btns = Object.keys(FN).map((k) => h('button', { class: 'tag', style: 'width:100%', onclick: (e) => { pick.has(k) ? pick.delete(k) : pick.add(k); e.currentTarget.classList.toggle('pick'); arrows[k].visible = pick.has(k); Sound.tap(); } }, FN[k][0]));
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `สถานการณ์ ${i + 1}/4`), h('span', { class: 'chip' }, `พลาด ${miss}`)),
          mission(c, sc.n, 'แตะเลือกแรงทั้งหมดที่กระทำต่อวัตถุสีส้ม แล้วกดตรวจ'), h('div', { class: 'grid2' }, ...btns),
          h('button', { class: 'btn pri big', style: 'margin-top:8px', onclick: () => { const ok = sc.f.length === pick.size && sc.f.every((x) => pick.has(x));
            if (ok) { Sound.ok(); c.addXP(2); toast('ถูกต้อง! ' + sc.why, 2800); i++; setTimeout(show, 1500); } else { Sound.bad(); miss++; toast('ยังไม่ครบหรือเกิน ลองคิดว่ามีอะไรสัมผัสวัตถุบ้าง', 2400); } } }, 'ตรวจ'));
      };
      show(); return { update(dt) { A.update(dt); } };
    } },
  { name: 'ชักเย่อ', e5: 'ขั้นอธิบาย', goal: 'แรงเป็นปริมาณเวกเตอร์ มีทั้งขนาดและทิศ ปรับแรงของสองทีมแล้วดูแรงลัพธ์และทิศที่เชือกเคลื่อนที่',
    build: (c) => labStage(c, { view: [[0, 0.3, 0], 2.4, 0.7], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, label, ran }) {
        world.add(ground(c, 0x3f7a4a, 2));
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2, 8), mat(0xd6b98c)); rope.rotation.z = Math.PI / 2; rope.position.y = 0.3; world.add(rope);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.08), mat(0xe23d5a)); flag.position.set(0, 0.22, 0); world.add(flag);
        const tL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.25, 4, 8), mat(0x3b82f6)); tL.position.set(-1, 0.25, 0); world.add(tL);
        const tR = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.25, 4, 8), mat(0xf59e0b)); tR.position.set(1, 0.25, 0); world.add(tR);
        const aL = arrow(c, 0x3b82f6), aR = arrow(c, 0xf59e0b), aS = arrow(c, 0xffffff, { thick: 0.04 }); world.add(aL, aR, aS);
        let FL = 300, FR = 300, x = 0; const out = h('div', { class: 'card' });
        const upd = () => { aL.userData.set(V(c, -0.05, 0.55, 0), V(c, -FL / 600, 0, 0)); aR.userData.set(V(c, 0.05, 0.55, 0), V(c, FR / 600, 0, 0)); aS.userData.set(V(c, 0, 0.8, 0), V(c, (FR - FL) / 600, 0, 0));
          const R = FR - FL; out.replaceChildren(h('b', {}, `แรงลัพธ์ = ${FR} − ${FL} = ${R} N `), R === 0 ? '(สมดุล เชือกไม่เคลื่อนที่)' : R > 0 ? '→ ทางขวา' : '← ทางซ้าย'); };
        upd();
        panel.append(slider(c, '🔵 ทีมซ้าย ดึง', { min: 100, max: 600, step: 50, val: FL, unit: 'N' }, (v) => { FL = v; upd(); ran(); }), slider(c, '🟠 ทีมขวา ดึง', { min: 100, max: 600, step: 50, val: FR, unit: 'N' }, (v) => { FR = v; upd(); ran(); }), out);
        return { update(dt) { x = clamp(x + (FR - FL) / 3000 * dt, -0.5, 0.5); flag.position.x = x; rope.position.x = x; tL.position.x = -1 + x; tR.position.x = 1 + x; } };
      },
      quiz: [
        { q: 'ข้อใดกล่าวเกี่ยวกับแรงได้ถูกต้องที่สุด', a: ['เป็นปริมาณเวกเตอร์ เพราะมีขนาดและทิศทาง', 'เป็นปริมาณสเกลาร์ เพราะมีแต่ขนาด', 'เป็นปริมาณเวกเตอร์ เพราะมีแต่ขนาด', 'เป็นปริมาณสเกลาร์ เพราะมีแต่ทิศ'], ok: 0 },
        { q: 'ทีมซ้ายดึง 450 N ทีมขวาดึง 300 N แรงลัพธ์เป็นเท่าใด', a: ['150 N ทางซ้าย', '150 N ทางขวา', '750 N ทางซ้าย', '0 N'], ok: 0 },
        { q: 'หน่วยของแรงในระบบ SI คือ', a: ['นิวตัน (N)', 'กิโลกรัม (kg)', 'จูล (J)', 'วัตต์ (W)'], ok: 0 },
        { q: 'ถ้าแรงลัพธ์เป็นศูนย์ เชือกที่หยุดนิ่งอยู่จะเป็นอย่างไร', a: ['หยุดนิ่งต่อไป', 'เคลื่อนที่ไปทางขวา', 'เคลื่อนที่ไปทางซ้าย', 'ขาดทันที'], ok: 0 },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนเรื่องแรง', build: (c) => boss(c, [
    { q: 'แรงคืออะไร', a: ['ปริมาณเวกเตอร์ที่ทำให้วัตถุเปลี่ยนสภาพการเคลื่อนที่หรือเปลี่ยนรูปร่าง', 'ปริมาณที่มีแต่ขนาด', 'สภาพการเคลื่อนที่ของวัตถุ', 'พลังงานที่สะสมในวัตถุ'], ok: 0 },
    { q: 'แรงแนวฉาก (normal force) มีทิศอย่างไร', a: ['ตั้งฉากกับผิวสัมผัสเสมอ', 'ขนานกับผิวสัมผัส', 'ลงตามแนวดิ่งเสมอ', 'ทิศเดียวกับการเคลื่อนที่'], ok: 0 },
    { q: 'ลูกบอลที่ถูกโยนขึ้นและหลุดจากมือแล้ว มีแรงใดกระทำ (ไม่คิดแรงต้านอากาศ)', a: ['น้ำหนักเพียงแรงเดียว', 'แรงจากมือและน้ำหนัก', 'แรงจากมือเท่านั้น', 'ไม่มีแรงใด'], ok: 0 },
    { q: 'แผนภาพของแรงที่กระทำต่อวัตถุอิสระ ควรแสดงอะไร', a: ['แรงทุกแรงที่กระทำต่อวัตถุนั้นเพียงชิ้นเดียว', 'แรงที่วัตถุกระทำต่อสิ่งอื่น', 'ความเร็วของวัตถุ', 'เส้นทางการเคลื่อนที่'], ok: 0 },
    { q: 'ถ้ายกกล่องจนกล่องเพิ่งจะลอยจากพื้น แรงแนวฉากจากพื้นเป็นเท่าใด', a: ['ศูนย์', 'เท่ากับน้ำหนัก', 'มากกว่าน้ำหนัก', 'สองเท่าของน้ำหนัก'], ok: 0 },
  ]) },
] };

// ---------------- 3.2 การหาแรงลัพธ์ (1)
const forceTable = (c, world) => { const { THREE, mat } = c; const t = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.05, 64), mat(0xe5e7eb)); t.position.y = -0.03; world.add(t); for (let d = 0; d < 360; d += 30) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.005, 0.01), mat(0x334155)); const a = d * Math.PI / 180; m.position.set(Math.cos(a) * 1.02, 0.001, -Math.sin(a) * 1.02); m.rotation.y = a; world.add(m); const l = c.label(`${d}°`, { size: 0.07, bg: null, color: '#cbd5e1' }); l.position.set(Math.cos(a) * 1.18, 0.03, -Math.sin(a) * 1.18); world.add(l); } const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), mat(0xffc83d, { metalness: 0.6 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; world.add(ring); return ring; };
const vecDeg = (c, F, deg, s = 0.12) => V(c, Math.cos(deg * Math.PI / 180) * F * s, 0, -Math.sin(deg * Math.PI / 180) * F * s);
const L2 = { title: 'การหาแรงลัพธ์ (1)', stages: [
  { name: 'โต๊ะแรง', e5: 'กิจกรรม 3.1', goal: 'แรงสองแรงทำมุมกัน หาแรงลัพธ์ด้วยกฎสี่เหลี่ยมด้านขนาน R = √(F₁² + F₂² + 2F₁F₂cos θ) ปรับขนาดแรงและมุมแล้วสังเกตแรงลัพธ์',
    build: (c) => labStage(c, { view: [[0, 0, 0], 2.4, 2.2], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, ran }) {
        forceTable(c, world);
        const a1 = arrow(c, 0x3b82f6, { text: 'F₁' }), a2 = arrow(c, 0xf59e0b, { text: 'F₂' }), aR = arrow(c, 0x22c55e, { thick: 0.04, text: 'R' }); world.add(a1, a2, aR);
        const p1 = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.05, gapSize: 0.04 })), p2 = p1.clone(); world.add(p1, p2);
        let F1 = 3, F2 = 4, th = 90; const out = h('div', { class: 'card' });
        const upd = () => { const v1 = vecDeg(c, F1, 0), v2 = vecDeg(c, F2, th), R = v1.clone().add(v2); const o = V(c, 0, 0.06, 0);
          a1.userData.set(o, v1); a2.userData.set(o, v2); aR.userData.set(o, R);
          p1.geometry.setFromPoints([o.clone().add(v1), o.clone().add(R)]); p1.computeLineDistances(); p2.geometry.setFromPoints([o.clone().add(v2), o.clone().add(R)]); p2.computeLineDistances();
          const Rm = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(th * Math.PI / 180)), ang = Math.atan2(F2 * Math.sin(th * Math.PI / 180), F1 + F2 * Math.cos(th * Math.PI / 180)) * 180 / Math.PI;
          out.replaceChildren(h('b', {}, `R = ${f(Rm, 2)} N`), ` · ทำมุม ${f(ang, 1)}° กับ F₁`); };
        upd();
        panel.append(slider(c, 'F₁ (ทิศ 0°)', { min: 1, max: 6, step: 0.5, val: F1, unit: 'N', dec: 1 }, (v) => { F1 = v; upd(); ran(); }), slider(c, 'F₂', { min: 1, max: 6, step: 0.5, val: F2, unit: 'N', dec: 1 }, (v) => { F2 = v; upd(); ran(); }), slider(c, 'มุมระหว่างแรง θ', { min: 0, max: 180, step: 15, val: th, unit: '°' }, (v) => { th = v; upd(); ran(); }), out);
      },
      quiz: [
        { q: 'แรง 3 N และ 4 N ทำมุม 90° กัน แรงลัพธ์มีขนาดเท่าใด', a: ['5 N', '7 N', '1 N', '12 N'], ok: 0 },
        { q: 'แรง 3 N และ 4 N มีทิศเดียวกัน แรงลัพธ์เท่าใด', a: ['7 N', '5 N', '1 N', '12 N'], ok: 0 },
        { q: 'แรง 3 N และ 4 N มีทิศตรงข้ามกัน แรงลัพธ์เท่าใด', a: ['1 N ทิศเดียวกับแรง 4 N', '7 N', '5 N', '0 N'], ok: 0 },
        { q: 'เมื่อมุมระหว่างแรงสองแรงเพิ่มจาก 0° ถึง 180° แรงลัพธ์เป็นอย่างไร', a: ['ลดลงจากมากที่สุดไปน้อยที่สุด', 'เพิ่มขึ้นเรื่อย ๆ', 'คงที่', 'เท่ากับศูนย์ตลอด'], ok: 0 },
      ] }) },
  { name: 'ห่วงสมดุล', e5: 'เกม', goal: 'เกมช่างโต๊ะแรง! ตั้งแรงที่ 3 (ขนาดและทิศ) ให้ห่วงกลางโต๊ะอยู่นิ่ง แรงที่ 3 ต้องเท่ากับแรงลัพธ์ของสองแรงแรกแต่ทิศตรงข้าม',
    build(c) {
      const { world, body, finish, frame, h, toast } = c;
      frame([0, 0, 0], 2.4, 2.2); const ring = forceTable(c, world);
      const a1 = arrow(c, 0x3b82f6, { text: 'F₁' }), a2 = arrow(c, 0xf59e0b, { text: 'F₂' }), a3 = arrow(c, 0xe23d5a, { text: 'F₃' }); world.add(a1, a2, a3);
      const R = [[3, 0, 4, 90], [5, 0, 5, 120], [4, 30, 6, 150]];
      let i = 0, tries = 0, pts = 0, F3 = 3, d3 = 180, s1, s2; const ui = h('div'); body.replaceChildren(ui);
      const upd = () => { const [F1, d1, F2, d2] = R[i]; const o = V(c, 0, 0.06, 0); a1.userData.set(o, vecDeg(c, F1, d1)); a2.userData.set(o, vecDeg(c, F2, d2)); a3.userData.set(o, vecDeg(c, F3, d3)); };
      const show = () => {
        if (i >= R.length) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`);
        tries = 0; const [F1, d1, F2, d2] = R[i];
        s1 = slider(c, 'ขนาด F₃', { min: 0, max: 12, step: 0.1, val: F3, unit: 'N', dec: 1 }, (v) => { F3 = v; upd(); }); s2 = slider(c, 'ทิศ F₃', { min: 0, max: 359, step: 1, val: d3, unit: '°' }, (v) => { d3 = v; upd(); });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ด่าน ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
          mission(c, 'ทำให้ห่วงนิ่ง', `F₁ = ${F1} N ทิศ ${d1}° · F₂ = ${F2} N ทิศ ${d2}° (คลาดได้ ±0.2 N และ ±3°)`), s1, s2,
          h('button', { class: 'btn pri big', onclick: check }, '🔒 ปล่อยห่วง'));
        upd();
      };
      function check() { const [F1, d1, F2, d2] = R[i]; tries++; const r = vecDeg(c, F1, d1, 1).add(vecDeg(c, F2, d2, 1)); const Rm = r.length(), Rd = (Math.atan2(-r.z, r.x) * 180 / Math.PI + 360) % 360; const need = (Rd + 180) % 360;
        const dd = Math.abs(((d3 - need) + 540) % 360 - 180);
        if (Math.abs(F3 - Rm) <= 0.2 && dd <= 3) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`สมดุล! F₃ = ${f(Rm, 1)} N ทิศ ${f(need, 0)}°`, 2600); i++; setTimeout(show, 1400); }
        else { Sound.bad(); const net = r.add(vecDeg(c, F3, d3, 1)); ring.position.add(net.multiplyScalar(0.02)); setTimeout(() => ring.position.set(0, 0.04, 0), 700); toast(`ห่วงยังไหล! แรงลัพธ์เหลือ ${f(net.length() / 0.02, 1)} N`, 2200); } }
      show(); return {};
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการหาแรงลัพธ์', build: (c) => boss(c, [
    { q: 'การหาแรงลัพธ์ของแรงสองแรงที่ทำมุมกันใช้วิธีใด', a: ['รวมแบบเวกเตอร์ (สี่เหลี่ยมด้านขนานหรือหางต่อหัว)', 'บวกขนาดตรง ๆ เสมอ', 'ลบขนาดเสมอ', 'คูณขนาด'], ok: 0 },
    { q: 'แรง 6 N และ 8 N ตั้งฉากกัน แรงลัพธ์เท่าใด', a: ['10 N', '14 N', '2 N', '48 N'], ok: 0 },
    { q: 'แรง 5 N สองแรงทำมุม 120° แรงลัพธ์เท่าใด', a: ['5 N', '10 N', '0 N', '8.7 N'], ok: 0, why: '√(25 + 25 + 2·25·cos120°) = √25 = 5 N' },
    { q: 'แรงที่ทำให้ระบบสมดุล (equilibrant) มีลักษณะอย่างไร', a: ['ขนาดเท่าแรงลัพธ์ ทิศตรงข้าม', 'ขนาดเป็นสองเท่าของแรงลัพธ์', 'ทิศเดียวกับแรงลัพธ์', 'ตั้งฉากกับแรงลัพธ์'], ok: 0 },
    { q: 'แรงลัพธ์ของแรง 3 N และ 7 N มีค่าได้อยู่ในช่วงใด', a: ['4 N ถึง 10 N', '0 N ถึง 10 N', '3 N ถึง 7 N', '7 N ถึง 21 N'], ok: 0 },
  ]) },
] };

// ---------------- 3.3 การหาแรงลัพธ์ (2)
const L3 = { title: 'การหาแรงลัพธ์ (2)', stages: [
  { name: 'แตกแรงเป็นองค์ประกอบ', e5: 'ขั้นสำรวจและค้นหา', goal: 'แรง F ที่ทำมุม θ กับแนวราบ แตกเป็นองค์ประกอบ Fx = F cos θ และ Fy = F sin θ แล้วรวมแรงหลายแรงด้วยการรวมองค์ประกอบ',
    build: (c) => labStage(c, { view: [[0.4, 0.4, 0], 2.4, 0.3], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, ran }) {
        const gx = new THREE.GridHelper(3, 12, 0x6677cc, 0x2a3570); gx.rotation.x = Math.PI / 2; gx.position.set(0.5, 0.6, -0.2); world.add(gx);
        const aF = arrow(c, 0xffc83d, { thick: 0.035, text: 'F' }), ax = arrow(c, 0xef4444, { text: 'Fx' }), ay = arrow(c, 0x22c55e, { text: 'Fy' }); world.add(aF, ax, ay);
        let F = 10, th = 30; const out = h('div', { class: 'card' }); const o = V(c, 0, 0.1, 0), s = 0.1;
        const upd = () => { const r = th * Math.PI / 180, fx = F * Math.cos(r), fy = F * Math.sin(r); aF.userData.set(o, V(c, fx * s, fy * s, 0)); ax.userData.set(o, V(c, fx * s, 0, 0)); ay.userData.set(o, V(c, 0, fy * s, 0));
          out.replaceChildren(h('div', {}, `Fx = F cos θ = ${F} × cos ${th}° = ${f(fx, 2)} N`), h('div', {}, `Fy = F sin θ = ${F} × sin ${th}° = ${f(fy, 2)} N`)); };
        upd();
        panel.append(slider(c, 'ขนาดแรง F', { min: 2, max: 14, step: 1, val: F, unit: 'N' }, (v) => { F = v; upd(); ran(); }), slider(c, 'มุมกับแนวราบ θ', { min: 0, max: 90, step: 5, val: th, unit: '°' }, (v) => { th = v; upd(); ran(); }), out);
      },
      quiz: [
        { q: 'แรง 10 N ทำมุม 60° กับแนวราบ องค์ประกอบในแนวราบเท่าใด', a: ['5 N', '8.7 N', '10 N', '0 N'], ok: 0, why: '10 cos 60° = 5 N' },
        { q: 'แรง 10 N ทำมุม 60° กับแนวราบ องค์ประกอบในแนวดิ่งเท่าใด', a: ['8.7 N', '5 N', '10 N', '6 N'], ok: 0 },
        { q: 'แรง 20 N ทำมุม 37° กับแนวราบ (cos 37° = 0.8, sin 37° = 0.6) มีองค์ประกอบเท่าใด', a: ['Fx = 16 N, Fy = 12 N', 'Fx = 12 N, Fy = 16 N', 'Fx = 20 N, Fy = 0', 'Fx = 10 N, Fy = 10 N'], ok: 0 },
        { q: 'แรง 6 N ทางขวา, 2 N ทางซ้าย และ 3 N ขึ้นด้านบน แรงลัพธ์เท่าใด', a: ['5 N', '11 N', '7 N', '1 N'], ok: 0, why: 'แนวราบ 6 − 2 = 4 N แนวดิ่ง 3 N → √(4² + 3²) = 5 N' },
      ] }) },
  { name: 'ลากเลื่อนหิมะ', e5: 'เกม', goal: 'เกมลากเลื่อน! ดึงเชือกด้วยแรง 50 N เลือกมุมเชือกให้แรงในแนวราบเท่ากับค่าที่ภารกิจต้องการพอดี เลื่อนจึงพุ่งเข้าเส้นชัย',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0.6, 0.2, 0], 2.6, 0.9); world.add(ground(c, 0xe5eef9, 4)); world.add(particles(c, 400, 6, 0xffffff, 0.02));
      const sled = block(c, 0x92400e, 0.4, 0.1, 0.25); world.add(sled);
      const rope = arrow(c, 0xffc83d, { thick: 0.012, text: '50 N' }); world.add(rope); const fx = arrow(c, 0xef4444, { text: 'Fx' }); world.add(fx);
      const need = [40, 25, 45].map((x) => x); let i = 0, tries = 0, pts = 0, th = 45, go = 0;
      const ui = h('div'); body.replaceChildren(ui);
      const upd = () => { const r = th * Math.PI / 180; rope.userData.set(V(c, sled.position.x + 0.2, 0.08, 0), V(c, Math.cos(r) * 0.6, Math.sin(r) * 0.6, 0)); fx.userData.set(V(c, sled.position.x + 0.2, 0.06, 0.12), V(c, Math.cos(r) * 0.6, 0, 0)); };
      const show = () => {
        if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`);
        tries = 0; sled.position.x = 0; upd();
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ด่าน ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `Fx = ${need[i]} N`, 'เลือกมุมเชือก (คลาดได้ ±1 N)'),
          slider(c, 'มุมเชือกกับพื้น θ', { min: 0, max: 85, step: 1, val: th, unit: '°' }, (v) => { th = v; upd(); }),
          h('button', { class: 'btn pri big', onclick: () => { tries++; const Fx = 50 * Math.cos(th * Math.PI / 180);
            if (Math.abs(Fx - need[i]) <= 1) { Sound.ok(); go = 1; const p = starsByTries(tries); pts += p; c.addXP(p); toast(`Fx = 50 cos ${th}° = ${f(Fx, 1)} N พอดี!`, 2600); setTimeout(() => { go = 0; i++; show(); }, 1600); }
            else { Sound.bad(); toast(`Fx = ${f(Fx, 1)} N ${Fx > need[i] ? 'มากไป → เพิ่มมุม' : 'น้อยไป → ลดมุม'}`, 2200); } } }, '🛷 ลาก!'));
      };
      show(); return { update(dt) { if (go) { sled.position.x += dt * 0.8; upd(); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนองค์ประกอบของแรง', build: (c) => boss(c, [
    { q: 'องค์ประกอบของแรงในแนวแกน x ของแรง F ที่ทำมุม θ กับแกน x คือ', a: ['F cos θ', 'F sin θ', 'F tan θ', 'F/θ'], ok: 0 },
    { q: 'ดึงกล่องด้วยแรง 100 N ทำมุม 30° กับพื้น แรงที่ช่วยดึงกล่องในแนวราบเท่าใด', a: ['86.6 N', '50 N', '100 N', '115 N'], ok: 0 },
    { q: 'ดึงเชือกทำมุม 90° กับพื้น แรงในแนวราบเป็นเท่าใด', a: ['ศูนย์', 'เท่ากับแรงดึง', 'ครึ่งหนึ่งของแรงดึง', 'สองเท่า'], ok: 0 },
    { q: 'แรง 8 N ไปทางตะวันออกและ 6 N ไปทางเหนือ แรงลัพธ์เท่าใด', a: ['10 N', '14 N', '2 N', '48 N'], ok: 0 },
    { q: 'การแตกแรงเป็นองค์ประกอบมีประโยชน์อย่างไร', a: ['รวมแรงหลายแรงได้ง่ายโดยรวมทีละแกน', 'ทำให้แรงหายไป', 'เปลี่ยนแรงเป็นสเกลาร์', 'ไม่มีประโยชน์'], ok: 0 },
  ]) },
] };

// ---------------- 3.4 มวล แรง และกฎการเคลื่อนที่ (1)
const L4 = { title: 'มวล แรง และกฎการเคลื่อนที่ (1)', stages: [
  { name: 'กฎความเฉื่อย', e5: 'ขั้นสร้างความสนใจ', goal: 'กฎข้อที่ 1 ของนิวตัน: วัตถุรักษาสภาพหยุดนิ่งหรือเคลื่อนที่ด้วยความเร็วคงตัว จนกว่าจะมีแรงลัพธ์ที่ไม่เป็นศูนย์มากระทำ ลองกระตุกผ้าปูโต๊ะ และไถลพัคบนพื้นต่าง ๆ',
    build: (c) => labStage(c, { view: [[0.4, 0.3, 0], 2.6, 0.8], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(c.table(2.6, 1.2));
        const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.01, 0.8), mat(0xe23d5a)); cloth.position.set(-0.5, 0.005, 0); world.add(cloth);
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.18, 16), new THREE.MeshPhysicalMaterial({ color: 0xbfe3ff, transmission: 0.6, roughness: 0.1 })); glass.position.set(-0.5, 0.1, 0); world.add(glass);
        const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), mat(0x111827)); puck.position.set(0.2, 0.02, 0.3); world.add(puck);
        const surf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.004, 0.25), mat(0xbfe9ff)); surf.position.set(0.7, 0.002, 0.3); world.add(surf);
        let mode = null, t = 0, fast = true, mu = 0, pv = 0; const out = h('div', { class: 'card' }, 'เลือกการทดลอง');
        const S = { ice: [0, 'น้ำแข็งลื่นมาก (แทบไม่มีแรงเสียดทาน)', 0xbfe9ff], wood: [1.5, 'พื้นไม้', 0xc8a26b], carpet: [4, 'พรม', 0x7c3aed] };
        let sk = 'ice';
        panel.append(h('h3', {}, '🧺 กระตุกผ้าปูโต๊ะ'), h('div', { class: 'grid2' }, h('button', { class: 'btn', onclick: () => { mode = 'cloth'; fast = true; t = 0; cloth.position.x = -0.5; glass.position.set(-0.5, 0.1, 0); glass.rotation.z = 0; ran(); } }, '⚡ กระตุกเร็ว'), h('button', { class: 'btn', onclick: () => { mode = 'cloth'; fast = false; t = 0; cloth.position.x = -0.5; glass.position.set(-0.5, 0.1, 0); ran(); } }, '🐢 ดึงช้า ๆ')),
          h('h3', {}, '🏒 ไถลพัค'), seg(c, Object.entries(S).map(([k, v]) => [k, v[1].split(' ')[0]]), sk, (k) => { sk = k; surf.material.color.set(S[k][2]); }), h('button', { class: 'btn pri', style: 'width:100%', onclick: () => { mode = 'puck'; pv = 1.2; mu = S[sk][0]; puck.position.x = 0.2; ran(); } }, '🏒 ผลักพัคแล้วปล่อย'), out);
        return { update(dt) {
          if (mode === 'cloth') { t += dt; const v = fast ? 6 : 0.5; cloth.position.x = -0.5 - Math.min(1.2, t * v); if (!fast) glass.position.x = cloth.position.x; if (fast) { out.textContent = 'แก้วแทบไม่ขยับ! แรงเสียดทานกระทำสั้นมาก แก้วจึงรักษาสภาพหยุดนิ่ง (ความเฉื่อย)'; } else out.textContent = 'ดึงช้า ๆ แรงเสียดทานกระทำนานพอ แก้วเคลื่อนที่ตามผ้า'; if (t * v > 1.2) mode = null; }
          if (mode === 'puck') { pv = Math.max(0, pv - mu * 0.12 * dt); puck.position.x += pv * dt * 0.5; if (puck.position.x > 1.2) puck.position.x = 0.2; out.textContent = mu === 0 ? 'บนน้ำแข็ง พัคเคลื่อนที่ด้วยความเร็วเกือบคงตัวไปเรื่อย ๆ เพราะแรงลัพธ์แทบเป็นศูนย์' : `พัคช้าลงแล้วหยุด เพราะแรงเสียดทานเป็นแรงลัพธ์ที่ต้านการเคลื่อนที่ (ความเร็ว ${f(pv, 2)})`; if (pv === 0) mode = null; }
        } };
      },
      quiz: [
        { q: 'กฎข้อที่ 1 ของนิวตันกล่าวว่าอย่างไร', a: ['วัตถุรักษาสภาพหยุดนิ่งหรือเคลื่อนที่ด้วยความเร็วคงตัว นอกจากมีแรงลัพธ์ที่ไม่เป็นศูนย์มากระทำ', 'แรงทำให้เกิดความเร็วคงตัว', 'แรงกิริยาเท่ากับแรงปฏิกิริยา', 'ความเร่งแปรผกผันกับแรง'], ok: 0 },
        { q: 'ทำไมกระตุกผ้าเร็ว ๆ แล้วแก้วอยู่ที่เดิม', a: ['แก้วมีความเฉื่อย และแรงเสียดทานกระทำในเวลาสั้นมาก', 'แก้วไม่มีมวล', 'ผ้าไม่มีแรงเสียดทาน', 'แรงโน้มถ่วงหายไป'], ok: 0 },
        { q: 'ผู้โดยสารเอนไปข้างหน้าเมื่อรถเบรกกะทันหัน เพราะอะไร', a: ['ร่างกายมีความเฉื่อย พยายามเคลื่อนที่ต่อไปด้วยความเร็วเดิม', 'มีแรงผลักไปข้างหน้า', 'รถมีความเร่งไปข้างหน้า', 'แรงโน้มถ่วงเพิ่มขึ้น'], ok: 0 },
        { q: 'วัตถุที่มีมวลมากจะมีความเฉื่อยอย่างไร', a: ['มาก เปลี่ยนสภาพการเคลื่อนที่ได้ยาก', 'น้อย', 'ไม่มีความเฉื่อย', 'ขึ้นกับความเร็วเท่านั้น'], ok: 0 },
      ] }) },
  { name: 'ห้องทดลอง F = ma', e5: 'กิจกรรม 3.2', goal: 'ดึงรถทดลองด้วยแรงคงตัว (จำนวนยางยืด) วัดความเร่ง เปลี่ยนแรงและมวล แล้วหาความสัมพันธ์ ΣF = ma',
    build: (c) => labStage(c, { view: [[0.8, 0.1, 0], 2.6, 0.8], minRuns: 4, ready: 'ได้ข้อมูล 4 ชุดแล้ว → วิเคราะห์',
      setup({ world, panel, h, ran }) {
        const S = 0.5; world.add(road(c, { from: 0, to: 3, step: 0.5, scale: S, width: 0.35 }));
        const cr = car(c, 0x2f7bff, 0.9); world.add(cr); const aF = arrow(c, 0xffc83d, { text: 'F' }); world.add(aF);
        let F = 1, m = 1, t = -1; const rows = []; const tb = h('div');
        const gr = graph(c, { xmax: 4, ymax: 4, xl: 'F (N)', yl: 'a (m/s²)', hgt: 160, series: [{ color: '#60a5fa' }, { color: '#f472b6' }, { color: '#22c55e' }] });
        const draw = () => { tb.replaceChildren(h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'F (N)'), h('th', {}, 'm (kg)'), h('th', {}, 'a (m/s²)'), h('th', {}, 'F/a')), ...rows.map((r) => h('tr', {}, h('td', {}, r.F), h('td', {}, r.m), h('td', {}, f(r.a, 2)), h('td', {}, f(r.F / r.a, 2))))));
          [1, 2, 3].forEach((mm, k) => gr.set(k, rows.filter((r) => r.m === mm).map((r) => [r.F, r.a]).sort((a, b) => a[0] - b[0]))); };
        panel.append(slider(c, 'แรงดึง F (ยางยืด)', { min: 1, max: 4, step: 1, val: 1, unit: 'N' }, (v) => F = v), slider(c, 'มวลรถ m', { min: 1, max: 3, step: 1, val: 1, unit: 'kg' }, (v) => m = v),
          h('button', { class: 'btn pri big', onclick: () => { t = 0; cr.position.x = 0; Sound.whoosh(); } }, '▶ ปล่อยรถ'), tb, gr.el, h('p', { class: 'mut' }, 'สีฟ้า m = 1 kg · สีชมพู m = 2 kg · สีเขียว m = 3 kg'));
        return { update(dt) { if (t < 0) return; t += dt; const a = F / m, x = 0.5 * a * t * t; cr.position.x = x * S; aF.userData.set(V(c, cr.position.x + 0.17, 0.12, 0), V(c, F * 0.12, 0, 0));
          if (x >= 3) { const meas = a * (1 + (Math.random() - 0.5) * 0.04); if (!rows.find((r) => r.F === F && r.m === m)) rows.push({ F, m, a: meas }); t = -1; draw(); ran(); } } };
      },
      quiz: [
        { q: 'เมื่อมวลคงตัว ถ้าเพิ่มแรงเป็น 2 เท่า ความเร่งเป็นอย่างไร', a: ['เพิ่มเป็น 2 เท่า', 'ลดลงครึ่งหนึ่ง', 'เท่าเดิม', 'เพิ่มเป็น 4 เท่า'], ok: 0 },
        { q: 'เมื่อแรงคงตัว ถ้าเพิ่มมวลเป็น 2 เท่า ความเร่งเป็นอย่างไร', a: ['ลดลงครึ่งหนึ่ง', 'เพิ่มเป็น 2 เท่า', 'เท่าเดิม', 'เป็นศูนย์'], ok: 0 },
        { q: 'ความชันของกราฟ a กับ F (มวลคงตัว) เท่ากับข้อใด', a: ['1/m', 'm', 'F', 'g'], ok: 0 },
        { q: 'แรงลัพธ์ 12 N กระทำต่อวัตถุมวล 3 kg ความเร่งเท่าใด', a: ['4 m/s²', '36 m/s²', '0.25 m/s²', '15 m/s²'], ok: 0 },
        { q: 'แรง 1 นิวตัน หมายถึงข้อใด', a: ['แรงที่ทำให้มวล 1 kg มีความเร่ง 1 m/s²', 'น้ำหนักของมวล 1 kg', 'แรงที่ยกของได้ 1 เมตร', 'แรงที่ทำให้มวล 1 g เคลื่อนที่'], ok: 0 },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนกฎข้อ 1 และ 2', build: (c) => boss(c, [
    { q: 'แรงลัพธ์ที่กระทำให้วัตถุเคลื่อนที่มีขนาดมากหรือน้อยขึ้นอยู่กับสิ่งใด', a: ['มวลของวัตถุกับความเร่งของวัตถุ', 'น้ำหนักกับความเร็ว', 'ปริมาตร', 'ความหนาแน่นกับความเร็ว'], ok: 0 },
    { q: 'ทิศของความเร่งเป็นอย่างไรเมื่อเทียบกับแรงลัพธ์', a: ['ทิศเดียวกับแรงลัพธ์', 'ตรงข้ามแรงลัพธ์', 'ตั้งฉากกับแรงลัพธ์', 'ทิศเดียวกับความเร็วเสมอ'], ok: 0 },
    { q: 'รถมวล 1,000 kg เร่ง 2 m/s² ต้องมีแรงลัพธ์เท่าใด', a: ['2,000 N', '500 N', '1,002 N', '20,000 N'], ok: 0 },
    { q: 'ยานอวกาศในห้วงอวกาศที่ไม่มีแรงใดกระทำ ดับเครื่องยนต์แล้วจะเป็นอย่างไร', a: ['เคลื่อนที่ด้วยความเร็วคงตัวต่อไป', 'หยุดทันที', 'ช้าลงจนหยุด', 'ตกลงสู่โลก'], ok: 0 },
    { q: 'วัตถุเคลื่อนที่ด้วยความเร็วคงตัว แรงลัพธ์ที่กระทำเป็นเท่าใด', a: ['ศูนย์', 'มีค่าคงตัวไม่เป็นศูนย์', 'เท่ากับน้ำหนัก', 'เพิ่มขึ้นตลอด'], ok: 0 },
  ]) },
] };

// ---------------- 3.5 มวล แรง และกฎการเคลื่อนที่ (2)
const LIFT = [['rest', 'หยุดนิ่ง', 0], ['up', 'เริ่มขึ้น เร่ง 2 m/s² ขึ้น', 2], ['cv', 'ขึ้นด้วยความเร็วคงตัว', 0], ['down', 'เริ่มลง เร่ง 2 m/s² ลง', -2], ['stopup', 'ขึ้นแล้วชะลอจะหยุด (ความเร่ง 2 m/s² ลง)', -2]];
const L5 = { title: 'มวล แรง และกฎการเคลื่อนที่ (2)', stages: [
  { name: 'ตาชั่งในลิฟต์', e5: 'เกม', goal: 'เกมทายตาชั่ง! คนมวล 50 kg ยืนบนตาชั่งในลิฟต์ ตาชั่งอ่านค่าแรงแนวฉาก N = m(g + a) โดยให้ทิศขึ้นเป็นบวก (g = 10 m/s²) ทายก่อนกดลิฟต์',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, toast, shuffle } = c;
      frame([0, 0.9, 0], 2.6, 0.2); const A = anim();
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 1), mat(0x1e293b, { transparent: true, opacity: 0.3 })); shaft.position.y = 1.2; world.add(shaft);
      const cab = new THREE.Group(); const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.7), mat(0x94a3b8, { transparent: true, opacity: 0.35 })); box.position.y = 0.45; cab.add(box);
      const sc = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.3), mat(0xf8fafc)); sc.position.y = 0.03; cab.add(sc); const man = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), mat(0xff7a1a)); man.position.y = 0.32; cab.add(man); world.add(cab);
      let disp = label('ตาชั่ง ? N', { size: 0.12 }); disp.position.set(0, 0.95, 0.4); cab.add(disp);
      const list = shuffle(LIFT).slice(0, 4); let i = 0, pts = 0, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => {
        if (i >= list.length) return finish(pts >= 4 ? 3 : pts >= 3 ? 2 : 1, `ทายถูก ${pts}/4`);
        const [, n, a] = list[i]; const right = 50 * (10 + a);
        const opts = shuffle([right, 500, 600, 400, 0].filter((v, k, arr) => arr.indexOf(v) === k)).slice(0, 3); if (!opts.includes(right)) opts[0] = right;
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `รอบ ${i + 1}/4`), h('span', { class: 'chip' }, `ถูก ${pts}`)), mission(c, 'ลิฟต์กำลัง: ' + n, 'ตาชั่งจะอ่านค่าเท่าใด?'),
          ...shuffle(opts).map((o) => h('button', { class: 'opt', onclick: () => { if (run) return; const ok = o === right; if (ok) { pts++; c.addXP(2); Sound.ok(); } else Sound.bad(); run = { a, t: 0 }; cab.remove(disp); disp = label(`ตาชั่ง ${right} N`, { size: 0.12 }); disp.position.set(0, 0.95, 0.4); cab.add(disp);
            toast(`${ok ? 'ถูก!' : 'ยังไม่ถูก'} N = m(g + a) = 50(10 ${a >= 0 ? '+' : '−'} ${Math.abs(a)}) = ${right} N`, 3000); setTimeout(() => { i++; show(); }, 2600); } }, `${o} N`)));
      };
      show();
      return { update(dt) { A.update(dt); if (run) { run.t += dt; cab.position.y = clamp(cab.position.y + (run.a >= 0 ? 1 : -1) * dt * 0.25, 0, 1.4); man.scale.y = 1 - run.a * 0.03; if (run.t > 2) run = null; } } };
    } },
  { name: 'แรงคู่กิริยา–ปฏิกิริยา', e5: 'ขั้นอธิบาย', goal: 'กฎข้อที่ 3 ของนิวตัน: เมื่อวัตถุหนึ่งออกแรงกระทำต่ออีกวัตถุ วัตถุนั้นจะออกแรงตอบโต้ขนาดเท่ากัน ทิศตรงข้าม กระทำต่อวัตถุคนละก้อน จับคู่แรงกิริยากับแรงปฏิกิริยา',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, runMatch, starsFromMiss } = c;
      frame([0, 0.8, 0], 2.6, 0.3);
      const rk = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 16), mat(0xe5e7eb)); b.position.y = 0.3; rk.add(b); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 16), mat(0xe23d5a)); nose.position.y = 0.71; rk.add(nose); world.add(rk);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 12), new THREE.MeshBasicMaterial({ color: 0xff9a1a, transparent: true, opacity: 0.85 })); flame.rotation.x = Math.PI; flame.position.y = -0.17; rk.add(flame);
      const up = arrow(c, 0x22c55e, { text: 'แก๊สดันจรวด' }), dn = arrow(c, 0xef4444, { text: 'จรวดดันแก๊ส' }); world.add(up, dn);
      runMatch(body, [['เท้าดันพื้นไปข้างหลัง', 'พื้นดันเท้าไปข้างหน้า'], ['จรวดดันแก๊สลงด้านล่าง', 'แก๊สดันจรวดขึ้นด้านบน'], ['โลกดึงหนังสือลง (น้ำหนัก)', 'หนังสือดึงโลกขึ้น'], ['ค้อนออกแรงตอกตะปู', 'ตะปูออกแรงดันค้อน'], ['มือดันกำแพง', 'กำแพงดันมือ']], {
        prompt: 'แตะแรงกิริยาทางซ้าย แล้วแตะแรงปฏิกิริยาคู่ของมัน',
        onEnd: (miss) => { const q = h('div'); body.replaceChildren(q); c.runQuiz(q, [
          { q: 'ข้อใดกล่าวถึงแรงคู่กิริยา–ปฏิกิริยาไม่ถูกต้อง', a: ['แรงคู่นี้ขนาดเท่ากันทิศตรงข้าม จึงหักล้างกันทำให้วัตถุสมดุล', 'เกิดพร้อมกัน', 'ขนาดเท่ากัน', 'กระทำต่อวัตถุคนละก้อน'], ok: 0, why: 'แรงคู่นี้กระทำต่อวัตถุคนละก้อน จึงหักล้างกันไม่ได้' },
          { q: 'วางหนังสือบนโต๊ะ แรงปฏิกิริยาของน้ำหนักหนังสือ (โลกดึงหนังสือ) คือ', a: ['หนังสือดึงโลก', 'โต๊ะดันหนังสือขึ้น', 'หนังสือกดโต๊ะ', 'ไม่มี'], ok: 0 },
          { q: 'น้ำหนักของมวล 60 kg บนดวงจันทร์ (g = 1.6 m/s²) เท่าใด', a: ['96 N', '600 N', '60 N', '37.5 N'], ok: 0 },
        ], { onEnd: (s, n) => finish(Math.min(starsFromMiss(miss, 0, 2), s === n ? 3 : s >= 2 ? 2 : 1), `จับคู่พลาด ${miss} ครั้ง · ตอบถูก ${s}/${n}`) }); } });
      return { update(dt, t) { rk.position.y = (t * 0.25) % 1.4; flame.scale.y = 1 + Math.sin(t * 30) * 0.2; up.userData.set(V(c, 0.35, rk.position.y + 0.3, 0), V(c, 0, 0.4, 0)); dn.userData.set(V(c, -0.35, rk.position.y - 0.05, 0), V(c, 0, -0.4, 0)); } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนกฎข้อ 3 และน้ำหนัก', build: (c) => boss(c, [
    { q: 'ยืนบนตาชั่งในลิฟต์ที่กำลังเคลื่อนที่ลงด้วยความเร่ง a ค่าที่ตาชั่งอ่านได้คือ', a: ['N = m(g − a)', 'N = m(g + a)', 'N = mg', 'N = ma'], ok: 0 },
    { q: 'ดึงมวล m ขึ้นในแนวดิ่งด้วยความเร่ง a แรงดึงเชือกเท่าใด', a: ['T = m(g + a)', 'T = m(g − a)', 'T = mg', 'T = ma'], ok: 0 },
    { q: 'มวลกับน้ำหนักต่างกันอย่างไร', a: ['มวลมีค่าคงที่ทุกที่ น้ำหนักขึ้นกับความเร่งโน้มถ่วง', 'เหมือนกันทุกประการ', 'น้ำหนักคงที่ มวลเปลี่ยน', 'มวลมีหน่วยนิวตัน'], ok: 0 },
    { q: 'คนพายเรือดันน้ำไปข้างหลัง เรือจึงเคลื่อนที่ไปข้างหน้า เป็นไปตามกฎข้อใด', a: ['กฎข้อที่ 3', 'กฎข้อที่ 1', 'กฎความโน้มถ่วง', 'กฎข้อที่ 2 เท่านั้น'], ok: 0 },
    { q: 'ลิฟต์ตกอย่างอิสระ (a = g ลง) ตาชั่งอ่านค่าเท่าใด', a: ['ศูนย์ (ไร้น้ำหนักปรากฏ)', 'mg', '2mg', 'mg/2'], ok: 0 },
  ]) },
] };

// ---------------- 3.6 แรงเสียดทาน
const SURF = { wood: ['ไม้บนไม้', 0.5, 0.3, 0xc8a26b], rubber: ['ยางบนคอนกรีต', 0.9, 0.7, 0x6b7280], ice: ['เหล็กบนน้ำแข็ง', 0.1, 0.05, 0xbfe9ff] };
const L6 = { title: 'แรงเสียดทาน', stages: [
  { name: 'ดึงด้วยเครื่องชั่งสปริง', e5: 'กิจกรรม 3.3', goal: 'ค่อย ๆ เพิ่มแรงดึงกล่อง แรงเสียดทานสถิตเพิ่มตามจนถึงค่าสูงสุด μsN แล้วกล่องเริ่มไถล แรงเสียดทานลดลงเป็นแรงเสียดทานจลน์ μkN',
    build: (c) => labStage(c, { view: [[0.3, 0.2, 0], 2.2, 0.7], minRuns: 2, ready: 'ทดลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const fl = new THREE.Mesh(new THREE.BoxGeometry(3, 0.04, 0.8), mat(SURF.wood[3])); fl.position.y = -0.02; world.add(fl);
        const bx = block(c, 0xe2a04a, 0.3, 0.2, 0.25); world.add(bx); const sp = spring(c, 0xcbd5e1, 10, 0.03); sp.rotation.z = -Math.PI / 2; world.add(sp);
        const aF = arrow(c, 0x3b82f6, { text: 'F' }), af = arrow(c, 0xa855f7, { text: 'f' }); world.add(aF, af);
        let s = 'wood', m = 2, F = 0, x = 0, v = 0, moving = false, run = false;
        const gr = graph(c, { xmax: 20, ymax: 20, xl: 'F ดึง (N)', yl: 'f (N)', hgt: 160, series: [{ color: '#a855f7' }] });
        const out = h('div', { class: 'card' });
        panel.append(seg(c, Object.entries(SURF).map(([k, v]) => [k, v[0]]), s, (k) => { s = k; fl.material.color.set(SURF[k][3]); }), slider(c, 'มวลกล่อง m', { min: 1, max: 4, step: 1, val: 2, unit: 'kg' }, (val) => m = val),
          h('button', { class: 'btn pri big', onclick: () => { F = 0; x = 0; v = 0; moving = false; run = true; gr.clear(); } }, '▶ ค่อย ๆ ดึง'), gr.el, out);
        return { update(dt) { if (!run) return; const [, ms, mk] = SURF[s]; const N = m * 10; F = Math.min(20, F + dt * 4);
          let fr; if (!moving) { if (F > ms * N) { moving = true; Sound.tap(); } fr = Math.min(F, ms * N); } else { fr = mk * N; v += (F - fr) / m * dt; x += v * dt; }
          if (moving && F >= 20) { run = false; ran(); out.replaceChildren(h('div', {}, `N = mg = ${N} N`), h('div', {}, `fs สูงสุด = ${f(ms * N, 1)} N → μs = ${ms}`), h('div', {}, `fk = ${f(mk * N, 1)} N → μk = ${mk}`)); }
          if (!moving && F >= 20) { run = false; ran(); out.textContent = `แรงดึง 20 N ยังไม่พอให้กล่องเคลื่อนที่ (fs สูงสุด = ${f(ms * N, 1)} N)`; }
          gr.add(0, F, fr); const bxX = Math.min(x, 1.4) * 0.7; bx.position.x = bxX; sp.position.set(bxX + 0.15, 0.1, 0); sp.userData.len(0.3 + F * 0.01);
          aF.userData.set(V(c, bxX + 0.15, 0.15, 0.15), V(c, F * 0.02, 0, 0)); af.userData.set(V(c, bxX - 0.15, 0.02, 0.15), V(c, -fr * 0.02, 0, 0)); } };
      },
      quiz: [
        { q: 'แรงเสียดทานสถิตสูงสุดเทียบกับแรงเสียดทานจลน์เป็นอย่างไร (ผิวคู่เดียวกัน)', a: ['แรงเสียดทานสถิตสูงสุดมากกว่า', 'แรงเสียดทานจลน์มากกว่า', 'เท่ากันเสมอ', 'ไม่เกี่ยวข้องกัน'], ok: 0 },
        { q: 'กล่องมวล 2 kg บนพื้น μs = 0.5 ต้องดึงด้วยแรงอย่างน้อยเท่าใดกล่องจึงเริ่มเคลื่อนที่ (g = 10 m/s²)', a: ['10 N', '20 N', '5 N', '1 N'], ok: 0, why: 'fs,max = μsN = 0.5 × 20 = 10 N' },
        { q: 'ข้อใดไม่ถูกต้อง', a: ['แรงเสียดทานมีทิศเดียวกับการเคลื่อนที่เสมอ', 'แรงเสียดทานเป็นปริมาณเวกเตอร์', 'พื้นถนนเปียกมีแรงเสียดทานน้อยกว่าถนนแห้ง', 'แรงเสียดทานเกิดเมื่อผิววัตถุสัมผัสกัน'], ok: 0 },
        { q: 'สัมประสิทธิ์ความเสียดทานขึ้นกับสิ่งใดเป็นหลัก', a: ['ชนิดของผิวสัมผัสคู่นั้น', 'พื้นที่ผิวสัมผัส', 'ความเร็ว', 'สีของวัตถุ'], ok: 0 },
        { q: 'ถ้าเพิ่มมวลกล่องเป็น 2 เท่า แรงเสียดทานจลน์เป็นอย่างไร', a: ['เพิ่มเป็น 2 เท่า เพราะแรงแนวฉากเพิ่ม', 'เท่าเดิม', 'ลดลงครึ่งหนึ่ง', 'เป็นศูนย์'], ok: 0 },
      ] }) },
  { name: 'เข็นตู้เย็นให้นิ่ง', e5: 'เกม', goal: 'เกมพนักงานขนของ! เข็นตู้เย็นให้เคลื่อนที่ด้วยความเร็วคงตัว แรงเข็นต้องเท่ากับแรงเสียดทานจลน์พอดี F = μk·mg (g = 10 m/s²)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0.5, 0.3, 0], 2.4, 0.7); const fl = new THREE.Mesh(new THREE.BoxGeometry(4, 0.04, 1), mat(0xc8a26b)); fl.position.y = -0.02; world.add(fl);
      const fr = block(c, 0xf1f5f9, 0.3, 0.6, 0.3); world.add(fr); let vl = c.label('v = 1.0 m/s', { size: 0.1 }), lastTxt = ''; vl.position.set(0, 0.8, 0); fr.add(vl);
      const R = [[60, 0.4], [80, 0.25], [50, 0.6]]; let i = 0, tries = 0, pts = 0, run = null, sl; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); const [m, mk] = R[i]; tries = 0; fr.position.x = 0;
        sl = slider(c, 'แรงเข็น F', { min: 50, max: 400, step: 10, val: 100, unit: 'N' });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ตู้ที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ตู้เย็น ${m} kg · μk = ${mk}`, 'ตู้กำลังไถลด้วย 1 m/s ตั้งแรงเข็นให้ตู้ไม่เร่งและไม่ช้าลง'), sl, h('button', { class: 'btn pri big', onclick: () => { tries++; run = { F: sl.get(), m, mk, v: 1, t: 0 }; } }, '💪 เข็น!')); };
      show();
      return { update(dt) { if (!run) return; const a = (run.F - run.mk * run.m * 10) / run.m; run.v = Math.max(0, run.v + a * dt); run.t += dt; fr.position.x = Math.min(1.6, fr.position.x + run.v * dt * 0.3);
        const txt = `v = ${f(run.v, 1)} m/s`; if (txt !== lastTxt) { lastTxt = txt; fr.remove(vl); vl.material.map.dispose(); vl.material.dispose(); vl = c.label(txt, { size: 0.1 }); vl.position.set(0, 0.8, 0); fr.add(vl); }
        if (run.t > 2) { const r = run; run = null; const need = r.mk * r.m * 10;
          if (Math.abs(r.F - need) <= 5) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`ความเร็วคงตัว! F = μk·mg = ${r.mk} × ${r.m} × 10 = ${need} N`, 3000); i++; setTimeout(show, 1500); }
          else { Sound.bad(); toast(r.F > need ? 'ตู้เร่งขึ้น → ลดแรง' : 'ตู้ช้าลง → เพิ่มแรง', 2200); fr.position.x = 0; } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนแรงเสียดทาน', build: (c) => boss(c, [
    { q: 'ข้อใดไม่เกี่ยวข้องกับแรงเสียดทานระหว่างล้อกับถนน', a: ['พื้นที่หน้ายาง', 'น้ำหนักของรถ', 'ลักษณะพื้นผิวถนน', 'ลักษณะดอกยาง'], ok: 0 },
    { q: 'แรงเสียดทานจลน์คำนวณได้จากสมการใด', a: ['fk = μkN', 'fk = ma', 'fk = mg/μ', 'fk = μk/N'], ok: 0 },
    { q: 'กล่องวางนิ่งบนพื้นราบ ไม่มีแรงอื่นดึง แรงเสียดทานสถิตเท่าใด', a: ['ศูนย์', 'μsN', 'mg', 'μkN'], ok: 0 },
    { q: 'วิธีใดช่วยลดแรงเสียดทาน', a: ['ใส่น้ำมันหล่อลื่นหรือใช้ลูกปืน', 'เพิ่มน้ำหนัก', 'ทำผิวให้ขรุขระ', 'ใช้ยางดอกลึก'], ok: 0 },
    { q: 'ดึงกล่อง 5 kg ด้วยแรง 30 N บนพื้น μk = 0.4 ความเร่งเท่าใด (g = 10 m/s²)', a: ['2 m/s²', '6 m/s²', '4 m/s²', '0'], ok: 0, why: 'fk = 0.4 × 50 = 20 N → a = (30 − 20)/5 = 2 m/s²' },
  ]) },
] };

// ---------------- 3.7 แรงดึงดูดระหว่างมวล
const PLAN = [['🌕 ดวงจันทร์', 1.6, 0x9ca3af], ['🔴 ดาวอังคาร', 3.7, 0xc2410c], ['🌍 โลก', 9.8, 0x2563eb], ['🪐 ดาวพฤหัสบดี', 24.8, 0xd6a35c]];
const L7 = { title: 'แรงดึงดูดระหว่างมวล', stages: [
  { name: 'กฎแรงดึงดูดระหว่างมวล', e5: 'ขั้นสำรวจและค้นหา', goal: 'F = Gm₁m₂/r² ปรับมวลและระยะห่างของดาวสองดวง สังเกตว่าแรงเปลี่ยนอย่างไร (G = 6.67 × 10⁻¹¹ N·m²/kg²)',
    build: (c) => labStage(c, { view: [[0, 0.6, 0], 3.2, 0.3], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(particles(c, 500, 12));
        const p1 = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat(0x2563eb, { emissive: 0x0a1a44 })), p2 = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat(0xd6a35c, { emissive: 0x332200 })); world.add(p1, p2);
        const a1 = arrow(c, 0xffc83d, { text: 'F' }), a2 = arrow(c, 0xffc83d, { text: 'F' }); world.add(a1, a2);
        let m1 = 2, m2 = 2, r = 2; const out = h('div', { class: 'card' });
        const upd = () => { p1.scale.setScalar(0.1 + m1 * 0.05); p2.scale.setScalar(0.1 + m2 * 0.05); p1.position.set(-r * 0.35, 0.6, 0); p2.position.set(r * 0.35, 0.6, 0); const F = m1 * m2 / (r * r); const L = Math.min(0.8, F * 0.15);
          a1.userData.set(p1.position.clone().add(V(c, 0.1 + m1 * 0.05, 0, 0)), V(c, L, 0, 0)); a2.userData.set(p2.position.clone().add(V(c, -0.1 - m2 * 0.05, 0, 0)), V(c, -L, 0, 0));
          out.replaceChildren(h('b', {}, `F ∝ m₁m₂/r² = ${m1}×${m2}/${r}² = ${f(F, 2)} หน่วย`), h('div', { class: 'mut' }, 'แรงที่ดาวทั้งสองกระทำต่อกันมีขนาดเท่ากันเสมอ (คู่กิริยา–ปฏิกิริยา)')); };
        upd();
        panel.append(slider(c, 'มวล m₁ (เท่า)', { min: 1, max: 6, step: 1, val: m1 }, (v) => { m1 = v; upd(); ran(); }), slider(c, 'มวล m₂ (เท่า)', { min: 1, max: 6, step: 1, val: m2 }, (v) => { m2 = v; upd(); ran(); }), slider(c, 'ระยะห่าง r (เท่า)', { min: 1, max: 4, step: 1, val: r }, (v) => { r = v; upd(); ran(); }), out);
        return { update(dt) { p1.rotation.y += dt; p2.rotation.y -= dt * 0.7; } };
      },
      quiz: [
        { q: 'ถ้าระยะห่างระหว่างมวลเพิ่มเป็น 2 เท่า แรงดึงดูดเป็นอย่างไร', a: ['ลดลงเหลือ 1/4 เท่า', 'ลดลงครึ่งหนึ่ง', 'เพิ่มเป็น 2 เท่า', 'เท่าเดิม'], ok: 0 },
        { q: 'ถ้ามวลทั้งสองเพิ่มเป็น 2 เท่า (ระยะเท่าเดิม) แรงเป็นอย่างไร', a: ['เพิ่มเป็น 4 เท่า', 'เพิ่มเป็น 2 เท่า', 'เท่าเดิม', 'ลดลง 1/4'], ok: 0 },
        { q: 'หน่วยของค่าคงตัวโน้มถ่วงสากล G คือ', a: ['N·m²/kg²', 'm/s²', 'N/kg', 'kg·m/s'], ok: 0 },
        { q: 'โลกดึงดวงจันทร์ด้วยแรง F ดวงจันทร์ดึงโลกด้วยแรงเท่าใด', a: ['F เท่ากัน', 'น้อยกว่า F มาก', 'มากกว่า F', 'ศูนย์'], ok: 0 },
      ] }) },
  { name: 'ชั่งน้ำหนักข้ามดาว', e5: 'เกม', goal: 'เกมนักบินอวกาศ! มวลของเรา 60 kg เท่ากันทุกดาว แต่น้ำหนัก W = mg ต่างกันตามสนามโน้มถ่วง จับคู่ดาวกับค่าที่ตาชั่งอ่านได้',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, runMatch, starsFromMiss } = c;
      frame([0, 0.6, 0], 3.2, 0.4); world.add(particles(c, 400, 10));
      const ps = PLAN.map(([, g, col], i) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.15 + Math.sqrt(g) * 0.06, 28, 14), mat(col, { emissive: col, emissiveIntensity: 0.15 })); p.position.set(-1.2 + i * 0.8, 0.6, 0); world.add(p); const l = c.label(PLAN[i][0], { size: 0.1 }); l.position.set(p.position.x, 1.05, 0); world.add(l); return p; });
      runMatch(body, PLAN.map(([n, g]) => [n, `${f(60 * g, 0)} N`]), { prompt: 'มวล 60 kg ไปยืนบนตาชั่งที่ดาวต่าง ๆ (W = mg) แตะดาวทางซ้าย แล้วแตะน้ำหนักทางขวา',
        onEnd: (miss) => { const q = h('div'); body.replaceChildren(q); c.runQuiz(q, [
          { q: 'ค่า g ที่ผิวดาวขึ้นกับอะไร (g = GM/R²)', a: ['มวลและรัศมีของดาว', 'มวลของนักบินอวกาศ', 'ความเร็วของนักบิน', 'อุณหภูมิของดาว'], ok: 0 },
          { q: 'มวลของนักบินบนดาวอังคารเท่าใด', a: ['60 kg เท่าเดิม', '22 kg', '222 kg', '0 kg'], ok: 0 },
        ], { onEnd: (s, n) => finish(Math.min(starsFromMiss(miss, 0, 1), s === n ? 3 : 2), `จับคู่พลาด ${miss} ครั้ง · น้ำหนักขึ้นกับ g ของดาว แต่มวลคงที่`) }); } });
      return { update(dt) { ps.forEach((p, i) => p.rotation.y += dt * (0.3 + i * 0.1)); } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนแรงดึงดูดระหว่างมวล', build: (c) => boss(c, [
    { q: 'กฎแรงดึงดูดระหว่างมวลของนิวตันกล่าวว่า', a: ['แรงแปรผันตรงกับผลคูณของมวล และแปรผกผันกับกำลังสองของระยะห่าง', 'แรงแปรผันตรงกับระยะห่าง', 'แรงไม่ขึ้นกับมวล', 'แรงแปรผกผันกับมวล'], ok: 0 },
    { q: 'วัตถุมีน้ำหนักเพราะอะไร', a: ['สนามโน้มถ่วงของโลกดึงดูดมวลของวัตถุ', 'วัตถุมีความเร็ว', 'อากาศกดวัตถุ', 'วัตถุมีปริมาตร'], ok: 0 },
    { q: 'ถ้าขึ้นไปสูงจากผิวโลกเท่ากับรัศมีโลก (ระยะจากศูนย์กลางเป็น 2 เท่า) น้ำหนักเป็นเท่าใด', a: ['1/4 ของน้ำหนักที่ผิวโลก', '1/2', 'เท่าเดิม', '2 เท่า'], ok: 0 },
    { q: 'ค่า G มีค่าประมาณเท่าใด', a: ['6.67 × 10⁻¹¹ N·m²/kg²', '9.8 m/s²', '6.67 × 10¹¹', '3.0 × 10⁸'], ok: 0 },
    { q: 'คนสองคนยืนใกล้กัน ทำไมไม่รู้สึกแรงดึงดูดระหว่างกัน', a: ['มวลน้อยมาก แรงจึงน้อยมากเมื่อเทียบกับแรงอื่น', 'ไม่มีแรงดึงดูดระหว่างคน', 'อากาศกั้นไว้', 'แรงนี้มีเฉพาะดาว'], ok: 0 },
  ]) },
] };

// ---------------- 3.8 การประยุกต์ใช้กฎการเคลื่อนที่
const L8 = { title: 'การประยุกต์ใช้กฎการเคลื่อนที่', stages: [
  { name: 'พื้นเอียง', e5: 'ขั้นขยายความรู้', goal: 'กล่องบนพื้นเอียงมุม θ: น้ำหนักแตกเป็น mg sin θ (ตามพื้นเอียง) และ mg cos θ (ตั้งฉาก) ความเร่ง a = g(sin θ − μk cos θ) เมื่อกล่องไถล',
    build: (c) => labStage(c, { view: [[0, 0.4, 0], 2.4, 0.6], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const ramp = new THREE.Group(); world.add(ramp); const pl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.6), mat(0xc8a26b)); ramp.add(pl);
        const bx = block(c, 0xe2a04a, 0.22, 0.16, 0.2); ramp.add(bx);
        const aW = arrow(c, 0xef4444, { text: 'mg' }), aP = arrow(c, 0xf59e0b, { text: 'mg sinθ' }), aN = arrow(c, 0x22c55e, { text: 'N' }); world.add(aW, aP, aN);
        let th = 30, mu = 0.2, s = 0, v = 0, run = false; const out = h('div', { class: 'card' });
        const upd = () => { const r = th * Math.PI / 180; ramp.rotation.z = r; ramp.position.set(0, Math.sin(r) * 0.9 + 0.02, 0); bx.position.set(0.75 - s * 0.5, 0.02, 0); const wp = bx.getWorldPosition(V(c, 0, 0, 0)).add(V(c, 0, 0.08, 0.12));
          aW.userData.set(wp, V(c, 0, -0.45, 0)); aP.userData.set(wp, V(c, -Math.cos(r), -Math.sin(r), 0).multiplyScalar(0.45 * Math.sin(r))); aN.userData.set(wp, V(c, -Math.sin(r), Math.cos(r), 0).multiplyScalar(0.45 * Math.cos(r)));
          const a = 10 * (Math.sin(r) - mu * Math.cos(r)), stat = Math.tan(r) <= mu;
          out.replaceChildren(h('div', {}, `tan θ = ${f(Math.tan(r), 2)} ${stat ? '≤' : '>'} μ = ${mu}`), h('b', {}, stat ? 'กล่องอยู่นิ่ง (แรงเสียดทานต้านไว้ได้)' : `กล่องไถลลงด้วย a = g(sin θ − μ cos θ) = ${f(a, 2)} m/s²`)); };
        upd();
        panel.append(slider(c, 'มุมเอียง θ', { min: 5, max: 60, step: 5, val: th, unit: '°' }, (val) => { th = val; s = 0; v = 0; upd(); ran(); }), slider(c, 'สัมประสิทธิ์ μ', { min: 0, max: 0.8, step: 0.1, val: mu, dec: 1 }, (val) => { mu = val; s = 0; v = 0; upd(); ran(); }),
          h('button', { class: 'btn pri big', onclick: () => { s = 0; v = 0; run = true; } }, '▶ ปล่อยกล่อง'), out);
        return { update(dt) { if (!run) return; const r = th * Math.PI / 180, a = 10 * (Math.sin(r) - mu * Math.cos(r)); if (Math.tan(r) <= mu) { run = false; return; } v += a * dt; s += v * dt * 0.5; if (s > 2.6) { s = 2.6; run = false; } upd(); } };
      },
      quiz: [
        { q: 'กล่องมวล 2 kg บนพื้นเอียง 30° ลื่น (ไม่มีแรงเสียดทาน) ความเร่งตามพื้นเอียงเท่าใด (g = 10 m/s²)', a: ['5 m/s²', '10 m/s²', '8.7 m/s²', '2 m/s²'], ok: 0, why: 'a = g sin 30° = 5 m/s² ไม่ขึ้นกับมวล' },
        { q: 'แรงแนวฉากบนพื้นเอียงมุม θ มีขนาดเท่าใด', a: ['mg cos θ', 'mg sin θ', 'mg', 'mg tan θ'], ok: 0 },
        { q: 'กล่องจะอยู่นิ่งบนพื้นเอียงได้เมื่อใด', a: ['tan θ ≤ μs', 'tan θ > μs', 'sin θ = 1', 'เสมอ'], ok: 0 },
        { q: 'เพิ่มมุมเอียง ความเร่งของกล่องที่ไถลเป็นอย่างไร', a: ['เพิ่มขึ้น', 'ลดลง', 'คงที่', 'เป็นศูนย์'], ok: 0 },
      ] }) },
  { name: 'มวลผูกเชือกผ่านรอก', e5: 'ขั้นขยายความรู้', goal: 'กล่อง m₁ บนโต๊ะลื่นผูกเชือกผ่านรอกกับก้อน m₂ ที่ห้อยอยู่ ทั้งระบบมีความเร่ง a = m₂g/(m₁ + m₂) และแรงดึงเชือก T = m₁a',
    build: (c) => labStage(c, { view: [[0.3, 0.3, 0], 2.4, 0.5], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const tb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.6), mat(0xd9c4a0)); tb.position.set(0, 0.6, 0); world.add(tb);
        const pul = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 24), mat(0x94a3b8)); pul.position.set(0.82, 0.69, 0); world.add(pul);
        const b1 = block(c, 0x2f7bff, 0.25, 0.18, 0.2); world.add(b1); const b2 = block(c, 0xe23d5a, 0.14, 0.14, 0.14); world.add(b2);
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.008, 0.008), mat(0xffffff)), r2 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 1, 0.008), mat(0xffffff)); world.add(r1, r2);
        let m1 = 3, m2 = 1, x = 0, v = 0, run = false; const out = h('div', { class: 'card' });
        const upd = () => { b1.position.set(-0.5 + x, 0.63, 0); b2.position.set(0.88, 0.45 - x, 0); r1.scale.x = 0.82 - (b1.position.x + 0.125); r1.position.set((b1.position.x + 0.125 + 0.82) / 2, 0.72, 0); r2.scale.y = Math.max(0.01, 0.69 - (b2.position.y + 0.14)); r2.position.set(0.88, (0.69 + b2.position.y + 0.14) / 2, 0);
          const a = m2 * 10 / (m1 + m2); out.replaceChildren(h('div', {}, `a = m₂g/(m₁+m₂) = ${m2}×10/${m1 + m2} = ${f(a, 2)} m/s²`), h('div', {}, `T = m₁a = ${f(m1 * a, 2)} N (น้อยกว่าน้ำหนัก m₂ = ${m2 * 10} N)`)); };
        upd();
        panel.append(slider(c, 'มวลบนโต๊ะ m₁', { min: 1, max: 5, step: 1, val: m1, unit: 'kg' }, (val) => { m1 = val; x = 0; v = 0; upd(); ran(); }), slider(c, 'มวลที่ห้อย m₂', { min: 1, max: 5, step: 1, val: m2, unit: 'kg' }, (val) => { m2 = val; x = 0; v = 0; upd(); ran(); }),
          h('button', { class: 'btn pri big', onclick: () => { x = 0; v = 0; run = true; } }, '▶ ปล่อย'), out);
        return { update(dt) { if (!run) return; v += m2 * 10 / (m1 + m2) * dt * 0.15; x += v * dt; if (x > 0.9) { x = 0.9; run = false; } upd(); } };
      },
      quiz: [
        { q: 'm₁ = 3 kg บนโต๊ะลื่น ผูกกับ m₂ = 1 kg ที่ห้อยอยู่ ความเร่งของระบบเท่าใด (g = 10 m/s²)', a: ['2.5 m/s²', '10 m/s²', '3.3 m/s²', '1 m/s²'], ok: 0 },
        { q: 'จากข้อที่แล้ว แรงดึงเชือกเท่าใด', a: ['7.5 N', '10 N', '2.5 N', '30 N'], ok: 0, why: 'T = m₁a = 3 × 2.5 = 7.5 N' },
        { q: 'ทำไมแรงดึงเชือกน้อยกว่าน้ำหนักของก้อนที่ห้อย', a: ['เพราะก้อนที่ห้อยกำลังเคลื่อนที่ลงด้วยความเร่ง แรงลัพธ์บนก้อนนั้นจึงไม่เป็นศูนย์', 'เชือกยืด', 'รอกดูดแรง', 'ไม่มีเหตุผล'], ok: 0 },
        { q: 'คน 2 คนชักคะเย่อ ต่างคนออกแรง F เท่ากันที่ปลายเชือก แรงดึงในเชือกเท่าใด', a: ['F', '2F', '0', 'F/2'], ok: 0 },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการประยุกต์ใช้กฎการเคลื่อนที่ทั้งหน่วย', build: (c) => boss(c, [
    { q: 'ขั้นตอนแรกในการแก้โจทย์กฎการเคลื่อนที่ควรทำอะไร', a: ['เขียนแผนภาพของแรงที่กระทำต่อวัตถุอิสระ', 'แทนค่าในสูตรทันที', 'หาความเร็วก่อน', 'เดาคำตอบ'], ok: 0 },
    { q: 'กล่อง 4 kg ถูกดึงด้วยแรง 20 N บนพื้นลื่น ความเร่งเท่าใด', a: ['5 m/s²', '80 m/s²', '0.2 m/s²', '24 m/s²'], ok: 0 },
    { q: 'ลิฟต์มวลรวม 500 kg เคลื่อนที่ขึ้นด้วยความเร่ง 1 m/s² แรงดึงสายลิฟต์เท่าใด (g = 10 m/s²)', a: ['5,500 N', '5,000 N', '4,500 N', '500 N'], ok: 0 },
    { q: 'กล่องไถลลงพื้นเอียงด้วยความเร็วคงตัว แรงลัพธ์บนกล่องเป็นเท่าใด', a: ['ศูนย์', 'mg sin θ', 'mg', 'μmg'], ok: 0 },
    { q: 'รถเบรกจนล้อล็อกไถลไป แรงที่ทำให้รถหยุดคือ', a: ['แรงเสียดทานจลน์ระหว่างยางกับถนน', 'แรงโน้มถ่วง', 'แรงแนวฉาก', 'แรงต้านอากาศเท่านั้น'], ok: 0 },
  ]) },
] };

export const LESSONS = [L1, L2, L3, L4, L5, L6, L7, L8];
