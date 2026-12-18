// หน่วยที่ 2 การเคลื่อนที่แนวตรง — 8 บทเรียนตามแผนที่ 1–8
import { Sound } from './app.js';
import { anim, arrow, graph, slider, seg, card, mission, road, car, ball, ground, particles, tasks, starsByTries, boss, labStage, f, clamp, G } from './kit.js';

// ---------------- 2.1 ตำแหน่ง
const PLACES = [['🏠 บ้าน', 0], ['🏪 ร้านค้า', -3], ['🌳 ต้นไม้', -7], ['🐶 สุนัข', 3], ['🏫 โรงเรียน', 8]];
const L1 = { title: 'ตำแหน่ง', stages: [
  { name: 'จุดอ้างอิง', e5: 'ขั้นสร้างความสนใจ–สำรวจ', goal: 'ตำแหน่งต้องบอกเทียบกับจุดอ้างอิง เลือกจุดอ้างอิงแล้วดูว่าตำแหน่งของทุกอย่างเปลี่ยนไปอย่างไร (ทิศขวาเป็นบวก)',
    build: (c) => labStage(c, { view: [[0, 0.2, 0], 2.6, 1.2], minRuns: 2, ready: 'ลองเปลี่ยนจุดอ้างอิงแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, label, mat, ran }) {
        const S = 0.15; let grp = null; const ref = { v: 0 };
        const icons = PLACES.map(([t, x]) => { const l = label(t, { size: 0.14 }); l.position.set(x * S, 0.32, 0); world.add(l); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.25, 6), mat(0xffffff)); p.position.set(x * S, 0.12, 0); world.add(p); return l; });
        const draw = () => { if (grp) world.remove(grp); grp = road(c, { from: -10, to: 10, step: 1, scale: S, width: 0.35 }); grp.position.x = 0; world.add(grp);
          // ย้ายตัวเลขบนถนนให้ 0 อยู่ที่จุดอ้างอิง
          grp.children.filter((o) => o.isSprite).forEach((s) => { const x = Math.round(s.position.x / S); const nl = label(`${x - ref.v}`, { size: 0.08, bg: null, color: x === ref.v ? '#ffc83d' : '#fff' }); nl.position.copy(s.position); grp.remove(s); grp.add(nl); }); };
        draw();
        const tb = h('div');
        const show = () => tb.replaceChildren(h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'สิ่งของ'), h('th', {}, 'ตำแหน่ง (m)')), ...PLACES.map(([t, x]) => h('tr', {}, h('td', {}, t), h('td', {}, `${x - ref.v > 0 ? '+' : ''}${x - ref.v}`)))));
        show();
        panel.append(mission(c, 'เปลี่ยนจุดอ้างอิง', 'แตะเลือกจุดอ้างอิง สังเกตว่าตัวเลขตำแหน่งเปลี่ยน แต่สิ่งของไม่ได้ย้ายที่'),
          seg(c, PLACES.slice(0, 3).map(([t, x]) => [x, t]), 0, (v) => { ref.v = v; draw(); show(); ran(); }), tb);
      },
      quiz: [
        { q: 'ถ้าใช้บ้านเป็นจุดอ้างอิง (ทิศขวาเป็นบวก) โรงเรียนอยู่ที่ตำแหน่งใด', a: ['+8 m', '−8 m', '+5 m', '0 m'], ok: 0 },
        { q: 'ถ้าใช้ร้านค้าเป็นจุดอ้างอิง โรงเรียนอยู่ที่ตำแหน่งใด', a: ['+11 m', '+8 m', '+5 m', '−11 m'], ok: 0, why: 'โรงเรียนอยู่ทางขวาของร้านค้า 8 − (−3) = 11 m' },
        { q: 'ถ้าใช้โรงเรียนเป็นจุดอ้างอิง ต้นไม้อยู่ที่ตำแหน่งใด', a: ['−15 m', '+15 m', '−7 m', '+1 m'], ok: 0, why: '−7 − 8 = −15 m (อยู่ทางซ้าย)' },
        { q: 'เครื่องหมายลบของตำแหน่งบอกอะไร', a: ['อยู่ทางทิศตรงข้ามกับทิศที่กำหนดให้เป็นบวก', 'ระยะทางติดลบ', 'วัตถุหยุดนิ่ง', 'วัดผิด'], ok: 0 },
        { q: 'การบอกตำแหน่งต้องบอกอะไรบ้าง', a: ['จุดอ้างอิง ระยะห่าง และทิศทาง', 'ความเร็วอย่างเดียว', 'เวลาอย่างเดียว', 'มวลของวัตถุ'], ok: 0 },
      ] }) },
  { name: 'แตะให้ตรงตำแหน่ง', e5: 'เกม', goal: 'เกมแม่นยำ! แตะบนถนนให้ตรงตำแหน่งที่โจทย์บอก เทียบกับจุดอ้างอิงที่กำหนด 6 รอบ',
    build(c) {
      const { THREE, world, body, finish, frame, label, mat, h, onTap, toast } = c;
      frame([0, 0.2, 0], 2.6, 1.6); const S = 0.15, A = anim();
      const rd = road(c, { from: -10, to: 10, step: 1, scale: S, width: 0.35 }); world.add(rd);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(20 * S + 0.3, 0.05, 0.6), new THREE.MeshBasicMaterial({ visible: false })); world.add(hit);
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 12), mat(0xffc83d, { emissive: 0x996600 })); pin.rotation.x = Math.PI; pin.visible = false; world.add(pin);
      const refs = [['🏠 บ้าน', 0], ['🏪 ร้านค้า', -3], ['🏫 โรงเรียน', 8]];
      refs.forEach(([t, x]) => { const l = label(t, { size: 0.12 }); l.position.set(x * S, 0.3, 0); world.add(l); });
      let round = 0, pts = 0, goal; const ui = h('div'); body.replaceChildren(ui);
      const next = () => {
        if (round >= 6) return finish(pts >= 15 ? 3 : pts >= 9 ? 2 : 1, `ได้ ${pts}/18 คะแนน`);
        const r = refs[Math.floor(Math.random() * 3)]; let x; do { x = Math.round(Math.random() * 20 - 10); } while (x === r[1]);
        goal = { abs: x, rel: x - r[1], r };
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `รอบ ${round + 1}/6`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
          h('div', { class: 'card pop', style: 'font-size:20px;font-weight:800;text-align:center' }, `แตะที่ x = ${goal.rel > 0 ? '+' : ''}${goal.rel} m`, h('div', { class: 'mut' }, `เมื่อใช้ ${r[0]} เป็นจุดอ้างอิง (ขวาเป็นบวก)`)));
      };
      onTap([hit], (o, ht) => {
        if (round >= 6) return;
        const x = Math.round(world.worldToLocal(ht.point.clone()).x / S); pin.visible = true; pin.position.set(x * S, 0.12, 0); A.add(0.3, (k) => pin.position.y = 0.4 - k * 0.28);
        const d = Math.abs(x - goal.abs), p = d === 0 ? 3 : d === 1 ? 1 : 0; pts += p; round++;
        if (p === 3) { Sound.ok(); c.addXP(3); toast('ตรงเป๊ะ! +3'); } else if (p) { Sound.tap(); toast(`เกือบ! ห่าง 1 m (+1)`); } else { Sound.bad(); toast(`ยังไม่ใช่ ตำแหน่งที่ถูกอยู่ที่ขีด ${goal.abs} จากบ้าน`, 2400); }
        setTimeout(next, 900);
      });
      next();
      return { update(dt) { A.update(dt); } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนเรื่องตำแหน่ง', build: (c) => boss(c, [
    { q: 'ตำแหน่ง (position) คืออะไร', a: ['ที่อยู่ของวัตถุเทียบกับจุดอ้างอิง บอกทั้งระยะและทิศ', 'ระยะทางที่เดินได้ทั้งหมด', 'ความเร็วของวัตถุ', 'เวลาที่ใช้เคลื่อนที่'], ok: 0 },
    { q: 'รถอยู่ที่ x = −4 m หมายความว่าอย่างไร (ขวาเป็นบวก)', a: ['อยู่ห่างจุดอ้างอิง 4 m ไปทางซ้าย', 'อยู่ห่างจุดอ้างอิง 4 m ไปทางขวา', 'รถถอยหลัง 4 m/s', 'รถหยุดนิ่ง'], ok: 0 },
    { q: 'เมื่อเปลี่ยนจุดอ้างอิง สิ่งใดเปลี่ยนไป', a: ['ค่าตัวเลขของตำแหน่ง', 'ที่อยู่จริงของวัตถุ', 'ขนาดของวัตถุ', 'มวลของวัตถุ'], ok: 0 },
    { q: 'A อยู่ที่ x = +2 m และ B อยู่ที่ x = −5 m ทั้งสองห่างกันกี่เมตร', a: ['7 m', '3 m', '−3 m', '10 m'], ok: 0 },
    { q: 'ปริมาณใดใช้บอกตำแหน่งในการเคลื่อนที่แนวตรง', a: ['พิกัด x บนแกนที่มีจุดอ้างอิงและทิศบวก', 'อุณหภูมิ', 'มวล', 'ความหนาแน่น'], ok: 0 },
  ]) },
] };

// ---------------- 2.2 การกระจัดและระยะทาง
const L2 = { title: 'การกระจัดและระยะทาง', stages: [
  { name: 'หุ่นยนต์ส่งของ', e5: 'ขั้นสำรวจและค้นหา', goal: 'บังคับหุ่นยนต์ไปส่งของ เส้นทางที่เดินจริงคือ "ระยะทาง" ส่วนลูกศรจากจุดเริ่มถึงจุดสุดท้ายคือ "การกระจัด"',
    build(c) {
      const { THREE, world, body, finish, frame, label, mat, h, toast } = c;
      frame([0.4, 0, -0.3], 2.8, 2.2); const S = 0.18, A = anim();
      const grid = new THREE.GridHelper(10 * S, 10, 0x6677cc, 0x334488); grid.position.set(0.4 * 0 + 2 * S, 0.001, -2 * S); world.add(grid);
      const bot = new THREE.Group(); const bd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), mat(0x22c55e)); bd.position.y = 0.08; bot.add(bd); const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.02), mat(0x111111, { emissive: 0x00ffaa })); eye.position.set(0, 0.11, 0.075); bot.add(eye); world.add(bot);
      const start = new THREE.Vector3(0, 0, 0);
      const startL = label('เริ่ม', { size: 0.1 }); startL.position.set(0, 0.25, 0.1); world.add(startL);
      const TG = [4, 3]; const tgt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 24), mat(0xffc83d, { emissive: 0x996600 })); tgt.position.set(TG[0] * S, 0.01, -TG[1] * S); world.add(tgt);
      const tl = label('📦 ส่งของ', { size: 0.12 }); tl.position.set(TG[0] * S, 0.3, -TG[1] * S); world.add(tl);
      const disp = arrow(c, 0xff7a1a, { thick: 0.018 }); world.add(disp);
      const trail = []; let pos = [0, 0], dist = 0;
      const info = h('div', { class: 'card' });
      const upd = () => { const v = new THREE.Vector3(pos[0] * S, 0.03, -pos[1] * S); disp.userData.set(new THREE.Vector3(0, 0.03, 0), v.clone().setY(0)); const m = Math.hypot(...pos);
        info.replaceChildren(h('div', {}, `🛣️ ระยะทาง (เดินจริง) = ${dist} m`), h('div', {}, `➡️ ขนาดการกระจัด = ${f(m, 1)} m · ทิศ ${pos[0] || pos[1] ? f(Math.atan2(pos[1], pos[0]) * 180 / Math.PI, 0) + '° จากทิศตะวันออก' : '–'}`)); };
      const move = (dx, dy) => { if (A.busy) return; const from = bot.position.clone(); pos = [pos[0] + dx, pos[1] + dy]; dist++; const to = new THREE.Vector3(pos[0] * S, 0, -pos[1] * S);
        const dot = new THREE.Mesh(new THREE.BoxGeometry(dx ? S : 0.02, 0.01, dy ? S : 0.02), mat(0x60a5fa, { emissive: 0x1e3a8a })); dot.position.copy(from.clone().add(to).multiplyScalar(0.5)).setY(0.006); world.add(dot); trail.push(dot);
        bot.rotation.y = Math.atan2(dx, -dy) + Math.PI; Sound.tap(); A.add(0.22, (k) => bot.position.lerpVectors(from, to, k), () => { upd(); if (pos[0] === TG[0] && pos[1] === TG[1]) done(); }); };
      const done = () => { Sound.win(); c.confetti(60); toast('ส่งของสำเร็จ!');
        tasks(c, ui, [
          { q: `เส้นทางของเธอมีระยะทางเท่าใด`, a: [`${dist} m`, '5 m', `${dist + 2} m`, '0 m'].filter((v, i, a) => a.indexOf(v) === i), ok: 0 },
          { q: 'การกระจัดของหุ่นยนต์มีขนาดเท่าใด (ไปทางตะวันออก 4 m และทางเหนือ 3 m)', a: ['5 m', '7 m', '1 m', '12 m'], ok: 0, why: '√(4² + 3²) = 5 m ไม่ขึ้นกับเส้นทางที่เดิน' },
          { q: 'ถ้าเดินเส้นทางอื่นแต่จบที่จุดเดิม สิ่งใดไม่เปลี่ยน', a: ['การกระจัด', 'ระยะทาง', 'เวลาที่ใช้', 'จำนวนก้าว'], ok: 0 },
          { q: 'ข้อใดถูกต้อง', a: ['ระยะทางเป็นสเกลาร์ การกระจัดเป็นเวกเตอร์', 'ระยะทางเป็นเวกเตอร์ การกระจัดเป็นสเกลาร์', 'ทั้งสองเป็นสเกลาร์', 'ทั้งสองเป็นเวกเตอร์'], ok: 0 },
        ], dist === 7 ? 'เดินทางสั้นที่สุด (7 m)!' : `เดิน ${dist} m (เส้นทางสั้นสุดคือ 7 m)`); };
      const ui = h('div');
      const pad = h('div', { style: 'display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin:8px 0' },
        h('span'), h('button', { class: 'btn', onclick: () => move(0, 1) }, '⬆️'), h('span'), h('button', { class: 'btn', onclick: () => move(-1, 0) }, '⬅️'), h('button', { class: 'btn', onclick: () => { pos = [0, 0]; dist = 0; bot.position.set(0, 0, 0); trail.forEach((t) => world.remove(t)); trail.length = 0; upd(); } }, '↺'), h('button', { class: 'btn', onclick: () => move(1, 0) }, '➡️'), h('span'), h('button', { class: 'btn', onclick: () => move(0, -1) }, '⬇️'), h('span'));
      ui.append(mission(c, 'ส่งพัสดุ', 'ไปที่จุดสีทอง (ตะวันออก 4 m เหนือ 3 m) ช่องละ 1 m · ↺ = เริ่มใหม่'), pad, info);
      body.replaceChildren(ui); upd();
      return { update(dt) { A.update(dt); tgt.rotation.y += dt; } };
    } },
  { name: 'วิ่งรอบสนาม', e5: 'ขั้นอธิบาย', goal: 'วิ่งรอบสนามวงกลมรัศมี 7 m ระยะทางเพิ่มขึ้นตลอด แต่การกระจัดเพิ่มแล้วลดจนเป็นศูนย์เมื่อครบรอบ',
    build: (c) => labStage(c, { view: [[0, 0, 0], 2.4, 2.0], minRuns: 1,
      setup({ THREE, world, panel, h, mat, label, A, ran }) {
        const R = 7, S = 0.1;
        const track = new THREE.Mesh(new THREE.TorusGeometry(R * S, 0.04, 8, 80), mat(0xe23d5a)); track.rotation.x = Math.PI / 2; world.add(track);
        world.add(ground(c, 0x2a6b3a, 1.2));
        const man = ball(c, 0xffc83d, 0.05); world.add(man);
        const st = label('เริ่ม', { size: 0.1 }); st.position.set(R * S, 0.2, 0); world.add(st);
        const ar = arrow(c, 0x60a5fa, { thick: 0.015 }); world.add(ar);
        const info = h('div', { class: 'card' }); let lap = 0;
        const set = (L) => { lap = L; const a = L * Math.PI * 2; const p = new THREE.Vector3(Math.cos(a) * R * S, 0.05, -Math.sin(a) * R * S); man.position.copy(p); ar.userData.set(new THREE.Vector3(R * S, 0.05, 0), p.clone().sub(new THREE.Vector3(R * S, 0.05, 0)));
          const d = 2 * Math.PI * R * L, s = 2 * R * Math.abs(Math.sin(Math.PI * L));
          info.replaceChildren(h('div', {}, `จำนวนรอบ = ${f(L, 2)} รอบ`), h('div', {}, `🛣️ ระยะทาง = ${f(d, 1)} m`), h('div', {}, `➡️ ขนาดการกระจัด = ${f(s, 1)} m`)); };
        set(0);
        const sl = slider(c, 'วิ่งไปกี่รอบ', { min: 0, max: 3, step: 0.25, val: 0, unit: 'รอบ', dec: 2 }, (v) => { set(v); ran(); });
        panel.append(mission(c, 'ลองหลายค่า', 'ลอง 0.5 รอบ, 1 รอบ และ 3 รอบ เทียบระยะทางกับการกระจัด'), sl, info);
      },
      quiz: [
        { q: 'วิ่งครึ่งรอบสนามรัศมี 7 m ขนาดการกระจัดเท่าใด', a: ['14 m', '22 m', '7 m', '0 m'], ok: 0, why: 'ครึ่งรอบจบฝั่งตรงข้าม การกระจัด = เส้นผ่านศูนย์กลาง = 2 × 7 = 14 m' },
        { q: 'วิ่งครึ่งรอบสนามรัศมี 7 m ได้ระยะทางประมาณเท่าใด', a: ['22 m', '14 m', '44 m', '7 m'], ok: 0, why: 'πr = 3.14 × 7 ≈ 22 m' },
        { q: 'วิ่งครบ 3 รอบพอดี การกระจัดเท่าใด', a: ['0 m', '132 m', '42 m', '21 m'], ok: 0, why: 'กลับมาจุดเดิม การกระจัดเป็นศูนย์' },
        { q: 'ขนาดของการกระจัดมากกว่าระยะทางได้หรือไม่', a: ['ไม่ได้ อย่างมากก็เท่ากันเมื่อเคลื่อนที่แนวตรงทิศเดียว', 'ได้เสมอ', 'ได้เมื่อวิ่งเร็ว', 'ได้เมื่อวิ่งเป็นวงกลม'], ok: 0 },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการกระจัดและระยะทาง', build: (c) => boss(c, [
    { q: 'การกระจัด (displacement) คือข้อใด', a: ['เวกเตอร์จากตำแหน่งเริ่มต้นถึงตำแหน่งสุดท้าย', 'ความยาวเส้นทางที่เคลื่อนที่จริง', 'ความเร็วเฉลี่ย', 'เวลาที่ใช้'], ok: 0 },
    { q: 'เดินไปทางตะวันออก 6 m แล้วย้อนกลับทางตะวันตก 2 m ระยะทางและการกระจัดเป็นเท่าใด', a: ['ระยะทาง 8 m การกระจัด 4 m ทางตะวันออก', 'ระยะทาง 4 m การกระจัด 8 m', 'ระยะทาง 8 m การกระจัด 8 m', 'ระยะทาง 4 m การกระจัด 4 m ทางตะวันตก'], ok: 0 },
    { q: 'วัตถุเคลื่อนที่จาก x = 3 m ไป x = −2 m การกระจัดเท่าใด', a: ['−5 m', '+5 m', '+1 m', '−1 m'], ok: 0, why: 'Δx = x₂ − x₁ = −2 − 3 = −5 m' },
    { q: 'เดินไปเหนือ 6 m แล้วไปตะวันออก 8 m ขนาดการกระจัดเท่าใด', a: ['10 m', '14 m', '2 m', '48 m'], ok: 0 },
    { q: 'กรณีใดระยะทางเท่ากับขนาดการกระจัด', a: ['เคลื่อนที่แนวตรงทิศเดียวไม่ย้อนกลับ', 'เคลื่อนที่เป็นวงกลม', 'เดินไปแล้วย้อนกลับ', 'ทุกกรณี'], ok: 0 },
  ]) },
] };

// ---------------- 2.3 อัตราเร็วและความเร็ว
const L3 = { title: 'อัตราเร็วและความเร็ว', stages: [
  { name: 'ไปแล้วย้อนกลับ', e5: 'ขั้นสำรวจและค้นหา', goal: 'รถวิ่งไปทางขวา 30 m ใน 10 s แล้วถอยกลับ 10 m ใน 5 s เทียบอัตราเร็วเฉลี่ย (ระยะทาง/เวลา) กับความเร็วเฉลี่ย (การกระจัด/เวลา)',
    build: (c) => labStage(c, { view: [[1.0, 0, 0], 2.8, 1.1], minRuns: 1,
      setup({ world, panel, h, A, ran }) {
        const S = 0.08; world.add(road(c, { from: -2, to: 32, step: 5, scale: S }));
        const cr = car(c, 0xff7a1a, 0.8); world.add(cr);
        const clock = h('div', { style: 'font-size:22px;font-weight:800;text-align:center' }, 't = 0.0 s · x = 0 m');
        let t = 0, run = false;
        const xAt = (t) => t <= 10 ? 3 * t : t <= 15 ? 30 - 2 * (t - 10) : 20;
        const btn = h('button', { class: 'btn pri big', onclick: () => { t = 0; run = true; Sound.whoosh(); } }, '▶ เริ่ม');
        panel.append(mission(c, 'สังเกตการเดินทาง', 'กดเริ่ม แล้วดูตำแหน่งและเวลา'), clock, btn);
        return { update(dt) { if (!run) return; t = Math.min(15, t + dt * 2); const x = xAt(t); cr.position.x = x * S; cr.rotation.y = t > 10 ? Math.PI : 0; clock.textContent = `t = ${f(t, 1)} s · x = ${f(x, 1)} m`; if (t >= 15) { run = false; ran(); } } };
      },
      quiz: [
        { q: 'ระยะทางทั้งหมดที่รถเคลื่อนที่ได้เท่าใด', a: ['40 m', '20 m', '30 m', '10 m'], ok: 0 },
        { q: 'อัตราเร็วเฉลี่ยของรถตลอด 15 s เท่าใด', a: ['2.7 m/s', '1.3 m/s', '3.0 m/s', '2.0 m/s'], ok: 0, why: '40 m ÷ 15 s ≈ 2.7 m/s' },
        { q: 'ความเร็วเฉลี่ยของรถตลอด 15 s เท่าใด', a: ['1.3 m/s ไปทางขวา', '2.7 m/s ไปทางขวา', '1.3 m/s ไปทางซ้าย', '0 m/s'], ok: 0, why: 'การกระจัด 20 m ทางขวา ÷ 15 s ≈ 1.3 m/s' },
        { q: 'ช่วง 10–15 s ความเร็วของรถเป็นเท่าใด', a: ['−2 m/s', '+2 m/s', '−10 m/s', '0 m/s'], ok: 0, why: 'Δx = −10 m ใน 5 s' },
      ] }) },
  { name: 'ทิกเกอร์ไทเมอร์', e5: 'กิจกรรม 2.1', goal: 'เครื่องเคาะสัญญาณเวลา (50 Hz) เจาะจุดบนแถบกระดาษทุก 0.02 s ใช้ระยะระหว่างจุดหาขนาดความเร็วเฉลี่ยและขนาดความเร็วขณะหนึ่ง',
    build: (c) => labStage(c, { view: [[0.6, 0.1, 0], 1.8, 0.9], minRuns: 1, ready: 'ได้แถบกระดาษแล้ว → วิเคราะห์',
      setup({ THREE, world, panel, h, mat, A, ran }) {
        const tape = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.005, 0.12), mat(0xf5f1e6)); tape.position.set(0.9, 0.02, 0); world.add(tape);
        const tm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.2), mat(0x3b82f6)); tm.position.set(-0.3, 0.08, 0); world.add(tm);
        const cartM = car(c, 0xe23d5a, 0.7); world.add(cartM);
        const dots = []; const NS = 'http://www.w3.org/2000/svg';
                const X = (i) => 1000 * (i * 0.02) ** 2; // ระยะ (มม.) a = 2 m/s²
        const svgBox = h('div', { style: 'overflow-x:auto' });
        const drawTape = () => { const W = 620, el = (n, a) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
          const s = el('svg', { viewBox: `0 0 ${W} 90`, width: W, height: 90 }); s.append(el('rect', { x: 0, y: 10, width: W, height: 44, fill: '#f5f1e6' }));
          for (let mm = 0; mm <= 160; mm++) { const x = 20 + mm * 3.6; s.append(el('line', { x1: x, x2: x, y1: 54, y2: 54 + (mm % 10 === 0 ? 14 : mm % 5 === 0 ? 9 : 5), stroke: '#333' })); if (mm % 10 === 0) { const t = el('text', { x, y: 84, 'text-anchor': 'middle', 'font-size': 11, fill: '#ddd' }); t.textContent = mm / 10; s.append(t); } }
          for (let i = 0; i <= 12; i++) { const x = 20 + X(i) * 3.6; s.append(el('circle', { cx: x, cy: 32, r: 3.2, fill: '#111' })); const t = el('text', { x, y: 24, 'text-anchor': 'middle', 'font-size': 10, fill: '#444' }); t.textContent = i; s.append(t); }
          const u = el('text', { x: W - 4, y: 84, 'text-anchor': 'end', 'font-size': 11, fill: '#ddd' }); u.textContent = 'cm'; s.append(u);
          svgBox.replaceChildren(s); };
        let t = -1;
        panel.append(mission(c, 'ดึงแถบกระดาษ', 'กดปล่อยรถ รถลากแถบกระดาษผ่านเครื่องเคาะ (รถเร่งขึ้นเรื่อย ๆ)'), h('button', { class: 'btn pri big', onclick: () => { t = 0; dots.forEach((d) => world.remove(d)); dots.length = 0; Sound.tone(800, 0.03); } }, '▶ ปล่อยรถ'), svgBox,
          h('p', { class: 'mut' }, 'ตัวเลขบนแถบคือลำดับจุด (จุด 0 = จุดแรก) ไม้บรรทัดหน่วย cm'));
        return { update(dt) { if (t < 0) return; t += dt * 0.25; const i = Math.floor(t / 0.02); cartM.position.x = -0.1 + 25 * t * t; while (dots.length <= Math.min(i, 12)) { const n = dots.length; const d = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), mat(0x111111)); d.position.set(-0.25 + 25 * (n * 0.02) ** 2, 0.026, 0); world.add(d); dots.push(d); Sound.tone(1600, 0.015, 'square', 0.04); }
          if (t >= 0.26) { t = -1; drawTape(); ran(); } } };
      },
      quiz: [
        { q: 'เครื่องเคาะสัญญาณเวลาความถี่ 50 Hz จุดที่อยู่ติดกันห่างกันกี่วินาที', a: ['0.02 s', '0.05 s', '0.5 s', '50 s'], ok: 0, why: 'คาบ = 1/f = 1/50 = 0.02 s' },
        { q: 'จากแถบกระดาษ จุด 0 ถึงจุด 10 ห่างกัน 4.0 cm ใช้เวลาเท่าใด', a: ['0.20 s', '0.10 s', '0.02 s', '10 s'], ok: 0, why: '10 ช่วง × 0.02 s = 0.20 s' },
        { q: 'ขนาดความเร็วเฉลี่ยช่วงจุด 0 ถึงจุด 10 เท่าใด', a: ['20 cm/s', '40 cm/s', '2 cm/s', '0.4 cm/s'], ok: 0, why: '4.0 cm ÷ 0.20 s = 20 cm/s = 0.20 m/s' },
        { q: 'จุด 4 อยู่ที่ 0.64 cm จุด 6 อยู่ที่ 1.44 cm ขนาดความเร็วขณะที่จุด 5 ประมาณเท่าใด', a: ['20 cm/s', '40 cm/s', '10 cm/s', '80 cm/s'], ok: 0, why: 'ใช้ความเร็วเฉลี่ยช่วงสั้น ๆ คร่อมจุดนั้น (1.44 − 0.64) ÷ 0.04 = 20 cm/s' },
        { q: 'จุดบนแถบห่างกันมากขึ้นเรื่อย ๆ แสดงว่าอะไร', a: ['วัตถุเคลื่อนที่เร็วขึ้น', 'วัตถุช้าลง', 'วัตถุหยุดนิ่ง', 'เครื่องเคาะเสีย'], ok: 0 },
      ] }) },
  { name: 'คุมความเร็ว', e5: 'เกม', goal: 'เกมคนขับ! กดค้างปุ่มเหยียบคันเร่งเพื่อรักษามาตรความเร็วให้อยู่ในแถบสีเขียว 60–80 km/h ให้นานที่สุดใน 15 วินาที (ความเร็วขณะหนึ่ง = ค่าบนมาตรวัด)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat } = c;
      frame([0, 0.2, 0], 2.2, 0.9);
      const cr = car(c, 0x2f7bff, 1.4); world.add(cr);
      const lines = []; for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.04), mat(0xffffff)); l.position.set(-3 + i * 0.5, 0.005, 0.3); world.add(l); lines.push(l); }
      world.add(ground(c, 0x30384f, 5));
      let v = 0, gas = false, t = 0, inBand = 0, run = false, dist = 0;
      const meter = h('div', { style: 'font-size:40px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums' }, '0 km/h');
      const bar = h('div', { style: 'position:relative;height:18px;border-radius:9px;background:#ffffff18;overflow:hidden' }, h('i', { style: 'position:absolute;left:50%;width:16.7%;height:100%;background:#22c55e66' }), h('b', { style: 'position:absolute;top:0;bottom:0;width:4px;background:#ffc83d;left:0' }));
      const info = h('div', { class: 'mut', style: 'text-align:center' }, 'เวลา 15.0 s · อยู่ในแถบ 0.0 s');
      const pedal = h('button', { class: 'btn pri big', style: 'min-height:80px;font-size:22px;user-select:none;-webkit-user-select:none;touch-action:none' }, '🦶 กดค้างเพื่อเร่ง');
      pedal.addEventListener('pointerdown', (e) => { e.preventDefault(); gas = true; if (!run && t === 0) run = true; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => pedal.addEventListener(ev, () => gas = false));
      body.replaceChildren(mission(c, 'ขับรักษาความเร็ว', 'ปล่อยคันเร่ง รถจะช้าลงเพราะแรงต้าน'), meter, bar, info, pedal);
      return { update(dt) {
        if (!run) return; t += dt; v += (gas ? 18 : -10) * dt; v = clamp(v, 0, 120); dist += v / 3.6 * dt;
        if (v >= 60 && v <= 80) inBand += dt;
        lines.forEach((l) => { l.position.x -= v / 3.6 * dt * 0.1; if (l.position.x < -3.5) l.position.x += 7; });
        cr.children.forEach((m, i) => { if (i > 1) m.rotation.y += v * dt * 0.1; });
        meter.textContent = `${Math.round(v)} km/h`; meter.style.color = v >= 60 && v <= 80 ? '#22c55e' : '#fff'; bar.lastChild.style.left = `${v / 120 * 100}%`;
        info.textContent = `เวลา ${f(Math.max(0, 15 - t), 1)} s · อยู่ในแถบ ${f(inBand, 1)} s`;
        if (t >= 15) { run = false; gas = false; const r = inBand / 15; finish(r > 0.6 ? 3 : r > 0.35 ? 2 : 1, `อยู่ในแถบ ${f(inBand, 1)} s จาก 15 s · ระยะทาง ${f(dist, 0)} m · อัตราเร็วเฉลี่ย ${f(dist / 15 * 3.6, 0)} km/h`); }
      } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนอัตราเร็วและความเร็ว', build: (c) => boss(c, [
    { q: 'การคำนวณความเร็วเฉลี่ยต้องใช้ข้อมูลใด', a: ['การกระจัดทั้งหมดและเวลาทั้งหมด', 'ระยะทางทั้งหมดและเวลาทั้งหมด', 'ระยะทางและความเร่ง', 'มวลและเวลา'], ok: 0 },
    { q: 'ปริมาณใดเป็นสเกลาร์', a: ['อัตราเร็ว', 'ความเร็ว', 'การกระจัด', 'ความเร่ง'], ok: 0 },
    { q: 'มาตรวัดความเร็วในรถยนต์แสดงปริมาณใด', a: ['อัตราเร็วขณะหนึ่ง', 'อัตราเร็วเฉลี่ย', 'ความเร็วเฉลี่ย', 'การกระจัด'], ok: 0 },
    { q: '72 km/h เท่ากับกี่เมตรต่อวินาที', a: ['20 m/s', '72 m/s', '7.2 m/s', '36 m/s'], ok: 0, why: '72 × 1000 ÷ 3600 = 20 m/s' },
    { q: 'รถวิ่งรอบสนามครบ 1 รอบพอดีใน 50 s ความเร็วเฉลี่ยเป็นเท่าใด', a: ['0', 'มากกว่า 0 แต่ไม่ทราบค่า', 'เท่ากับอัตราเร็วเฉลี่ย', 'ติดลบ'], ok: 0, why: 'การกระจัดเป็นศูนย์' },
    { q: 'ความเร็วขณะหนึ่งหาจากแถบกระดาษได้อย่างไร', a: ['หาความเร็วเฉลี่ยในช่วงเวลาสั้น ๆ คร่อมจุดนั้น', 'นับจำนวนจุดทั้งหมด', 'วัดความยาวแถบทั้งเส้น', 'ใช้มวลของรถ'], ok: 0 },
  ]) },
] };

// ---------------- 2.4 ความเร่ง
const L4 = { title: 'ความเร่ง', stages: [
  { name: 'แดร็กเรซ', e5: 'ขั้นสำรวจและค้นหา', goal: 'เลือกความเร่งของรถ แล้วดูความเร็วเพิ่มขึ้นทุกวินาที ความเร่ง a = Δv/Δt',
    build: (c) => labStage(c, { view: [[1.2, 0, 0], 3.2, 1.0], minRuns: 2,
      setup({ world, panel, h, ran }) {
        const S = 0.025; world.add(road(c, { from: 0, to: 100, step: 20, scale: S, width: 0.4 }));
        const cr = car(c, 0xe23d5a, 0.9); world.add(cr);
        let a = 2, t = -1; const tb = h('div');
        const gr = graph(c, { xmax: 5, ymax: 25, yl: 'v (m/s)', hgt: 170 });
        const sl = slider(c, 'ความเร่ง a', { min: 1, max: 5, step: 1, val: 2, unit: 'm/s²' }, (v) => a = v);
        panel.append(mission(c, 'ออกตัว', 'ลองอย่างน้อย 2 ค่าความเร่ง สังเกตว่าความเร็วเพิ่มขึ้นวินาทีละเท่าใด'), sl, h('button', { class: 'btn pri big', onclick: () => { t = 0; gr.clear(); tb.replaceChildren(); Sound.whoosh(); } }, '🚦 ออกตัว!'), gr.el, tb);
        return { update(dt) { if (t < 0) return; const t0 = t; t = Math.min(5, t + dt); cr.position.x = 0.5 * a * t * t * S; gr.add(0, t, a * t);
          if (Math.floor(t) > Math.floor(t0) || t >= 5) { const s = Math.round(t); if (s >= 1) tb.append(h('span', { class: 'chip', style: 'margin:2px' }, `t=${s} s: v=${a * s} m/s`)); }
          if (t >= 5) { t = -1; ran(); } } };
      },
      quiz: [
        { q: 'รถออกจากหยุดนิ่งด้วยความเร่ง 4 m/s² เมื่อผ่านไป 5 s มีขนาดความเร็วเท่าใด', a: ['20 m/s', '9 m/s', '1.25 m/s', '4 m/s'], ok: 0, why: 'v = u + at = 0 + 4 × 5 = 20 m/s' },
        { q: 'ความเร่ง 2 m/s² หมายความว่าอย่างไร', a: ['ความเร็วเปลี่ยนไป 2 m/s ทุก 1 วินาที', 'วิ่งได้ 2 m ทุกวินาที', 'ความเร็วคงตัว 2 m/s', 'ใช้เวลา 2 s'], ok: 0 },
        { q: 'รถวิ่งไปทางขวาแล้วเบรกจนช้าลง ความเร่งมีทิศใด', a: ['ทางซ้าย (ตรงข้ามกับความเร็ว)', 'ทางขวา', 'ไม่มีทิศ', 'ขึ้นด้านบน'], ok: 0 },
        { q: 'วัตถุใดเคลื่อนที่โดยไม่มีความเร่ง', a: ['รถวิ่งด้วยความเร็วคงตัวบนถนนตรง', 'รถเลี้ยวโค้งด้วยอัตราเร็วคงตัว', 'ผลไม้หล่นจากต้น', 'รถเบรก'], ok: 0, why: 'เลี้ยวโค้งความเร็วเปลี่ยนทิศ จึงมีความเร่ง' },
      ] }) },
  { name: 'เบรกให้ตรงเส้น', e5: 'เกม', goal: 'เกมนักแข่ง! เลือกความหน่วง (ความเร่งตรงข้ามการเคลื่อนที่) ให้รถหยุดตรงเส้นชัยพอดี ระยะเบรก s = u²/(2a)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, toast } = c;
      frame([1.0, 0, 0], 2.8, 1.1); const S = 0.04;
      world.add(road(c, { from: 0, to: 60, step: 10, scale: S, width: 0.45 }));
      const cr = car(c, 0x22c55e, 0.9); world.add(cr);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.5), mat(0xffffff, { emissive: 0x888888 })); world.add(fin);
      let round = 0, tries = 0, total = 0, run = null; const ui = h('div'); body.replaceChildren(ui);
      const R = [[20, 40], [15, 45], [30, 50]];
      let sl;
      const draw = () => {
        if (round >= R.length) return finish(total >= 8 ? 3 : total >= 5 ? 2 : 1, `ได้ ${total}/9 คะแนน`);
        const [u, d] = R[round]; fin.position.set(d * S, 0.01, 0); cr.position.x = 0; tries = 0;
        sl = slider(c, 'ความหน่วง a', { min: 1, max: 10, step: 0.5, val: 3, unit: 'm/s²', dec: 1 });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ด่าน ${round + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${total}`)),
          mission(c, `จอดที่ ${d} m`, `รถวิ่งมาด้วย ${u} m/s แล้วเริ่มเบรกที่ x = 0 จะต้องใช้ความหน่วงเท่าใดจึงหยุดที่ ${d} m พอดี`), sl,
          h('button', { class: 'btn pri big', onclick: go }, '🛑 เบรก!'));
      };
      function go() { if (run) return; const [u, d] = R[round]; const a = sl.get(); tries++; run = { u, a, t: 0, d, s: u * u / (2 * a) }; Sound.whoosh(); }
      draw();
      return { update(dt) { if (!run) return; run.t += dt * 1.5; const T = run.u / run.a, t = Math.min(T, run.t); const x = run.u * t - 0.5 * run.a * t * t; cr.position.x = x * S;
        if (run.t >= T) { const err = Math.abs(run.s - run.d), r = run; run = null;
          if (err <= 1) { Sound.ok(); const p = tries === 1 ? 3 : tries === 2 ? 2 : 1; total += p; c.addXP(p); toast(`หยุดที่ ${f(r.s, 1)} m ตรงเส้น! a = u²/(2s) = ${r.u}²/(2×${r.d}) = ${f(r.u * r.u / (2 * r.d), 1)} m/s²`, 3200); round++; setTimeout(draw, 1500); }
          else { Sound.bad(); toast(`หยุดที่ ${f(r.s, 1)} m ${r.s > r.d ? 'เลยเส้น → เพิ่มความหน่วง' : 'ก่อนถึงเส้น → ลดความหน่วง'}`, 2600); setTimeout(() => cr.position.x = 0, 900); }
        } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนความเร่ง', build: (c) => boss(c, [
    { q: 'ความเร่งคือข้อใด', a: ['อัตราการเปลี่ยนความเร็วต่อเวลา', 'อัตราการเปลี่ยนตำแหน่ง', 'ระยะทางต่อเวลา', 'ความเร็วคูณเวลา'], ok: 0 },
    { q: 'วัตถุเคลื่อนที่ด้วยความเร่งคงตัว หมายความว่าอย่างไร', a: ['ความเร็วเปลี่ยนไปเท่ากันทุก ๆ วินาที', 'ความเร็วต้นเท่ากับความเร็วปลาย', 'ความเร็วเป็นศูนย์', 'ระยะทางเท่ากันทุกวินาที'], ok: 0 },
    { q: 'รถวิ่ง 20 m/s เบรกจนหยุดใน 4 s ความเร่งเท่าใด', a: ['−5 m/s²', '5 m/s²', '−80 m/s²', '0.2 m/s²'], ok: 0 },
    { q: 'หน่วยของความเร่งในระบบ SI คือ', a: ['m/s²', 'm/s', 'm²/s', 'N'], ok: 0 },
    { q: 'ความเร่งเป็นปริมาณประเภทใด', a: ['เวกเตอร์', 'สเกลาร์', 'ไม่มีหน่วย', 'ไม่มีทิศเสมอ'], ok: 0 },
  ]) },
] };

// ---------------- 2.5 กราฟตำแหน่งกับเวลา
const target = (t) => (t < 2 ? 0 : t < 5 ? 2 * (t - 2) : t < 7 ? 6 : 6 - 3 * (t - 7));
const L5 = { title: 'กราฟระหว่างตำแหน่งกับเวลา', stages: [
  { name: 'เดินให้ตรงกราฟ', e5: 'เกม', goal: 'เกมมนุษย์กราฟ! เลื่อนแถบความเร็วระหว่างที่เวลาเดิน เพื่อให้กราฟตำแหน่งของรถ (สีเขียว) ทับกราฟเป้าหมาย (สีส้มประ) ให้มากที่สุด',
    build(c) {
      const { world, body, finish, frame, h } = c;
      frame([0.3, 0, 0], 2.2, 1.0); const S = 0.1;
      world.add(road(c, { from: -2, to: 8, step: 1, scale: S }));
      const cr = car(c, 0x22c55e, 0.8); world.add(cr);
      const gr = graph(c, { xmax: 9, ymin: -1, ymax: 8, yl: 'x (m)', series: [{ color: '#ff7a1a', dash: '6 4' }, { color: '#22c55e' }] });
      const tp = []; for (let t = 0; t <= 9; t += 0.1) tp.push([t, target(t)]); gr.set(0, tp);
      let v = 0, x = 0, t = -1, err = 0, n = 0, tries = 0, best = 99;
      const sl = slider(c, 'ความเร็ว v (+ ขวา / − ซ้าย)', { min: -4, max: 4, step: 0.5, val: 0, unit: 'm/s', dec: 1 }, (val) => v = val);
      const res = h('div');
      const start = h('button', { class: 'btn pri big', onclick: () => { t = 0; x = 0; err = 0; n = 0; tries++; gr.set(1, []); sl.set(0); v = 0; res.replaceChildren(); Sound.tap(); } }, '▶ เริ่ม (9 วินาที)');
      body.replaceChildren(mission(c, 'ตามกราฟ', 'ช่วงที่กราฟเป้าหมายเป็นเส้นราบ = หยุดนิ่ง · เส้นเอียงขึ้น = เคลื่อนที่ทางบวก · เอียงลง = ถอยกลับ'), gr.el, sl, start, res);
      return { update(dt) { if (t < 0) return; t = Math.min(9, t + dt); x += v * dt; cr.position.x = x * S; cr.rotation.y = v < 0 ? Math.PI : 0; gr.add(1, t, x); err += Math.abs(x - target(t)); n++;
        if (t >= 9) { t = -1; const e = err / n; best = Math.min(best, e); res.replaceChildren(h('div', { class: 'feedback ' + (e < 0.8 ? 'ok' : 'bad') }, `คลาดเคลื่อนเฉลี่ย ${f(e, 2)} m ${e < 0.5 ? 'สุดยอด!' : e < 0.8 ? 'ดีมาก!' : 'ลองอีกครั้ง'}`),
          h('button', { class: 'btn ok big', onclick: () => finish(best < 0.5 ? 3 : best < 1 ? 2 : 1, `ดีที่สุดคลาดเคลื่อนเฉลี่ย ${f(best, 2)} m · ความชันของกราฟ x–t คือความเร็ว`) }, 'จบด่าน')); } } };
    } },
  { name: 'อ่านกราฟ x–t', e5: 'ขั้นอธิบาย', goal: 'ความชันของกราฟตำแหน่งกับเวลา = ความเร็ว อ่านกราฟเป้าหมายจากด่านที่แล้วเพื่อตอบคำถาม',
    build: (c) => labStage(c, { view: [[0.3, 0, 0], 2.2, 1.0], minRuns: 0, ready: 'ตอบคำถาม →',
      setup({ world, panel }) {
        world.add(road(c, { from: -2, to: 8, step: 1, scale: 0.1 })); const cr = car(c, 0xff7a1a, 0.8); world.add(cr);
        const gr = graph(c, { xmax: 9, ymin: -1, ymax: 8, yl: 'x (m)', series: [{ color: '#ff7a1a' }] }); const tp = []; for (let t = 0; t <= 9; t += 0.1) tp.push([t, target(t)]); gr.set(0, tp);
        panel.append(gr.el); let t = 0;
        return { update(dt) { t = (t + dt) % 10; cr.position.x = target(Math.min(t, 9)) * 0.1; } };
      },
      quiz: [
        { q: 'ช่วงเวลา 0–2 s วัตถุเคลื่อนที่อย่างไร', a: ['หยุดนิ่งที่ x = 0', 'เคลื่อนที่ด้วยความเร็วคงตัว', 'เร่งขึ้น', 'ถอยหลัง'], ok: 0 },
        { q: 'ช่วง 2–5 s ความเร็วของวัตถุเท่าใด', a: ['+2 m/s', '+6 m/s', '+3 m/s', '0'], ok: 0, why: 'ความชัน = (6 − 0)/(5 − 2) = 2 m/s' },
        { q: 'ช่วง 7–9 s ความเร็วเท่าใด', a: ['−3 m/s', '+3 m/s', '−6 m/s', '0'], ok: 0, why: 'ความชัน = (0 − 6)/(9 − 7) = −3 m/s' },
        { q: 'ถ้ากราฟ x–t เป็นเส้นโค้งที่ชันขึ้นเรื่อย ๆ แสดงว่า', a: ['ความเร็วเพิ่มขึ้น (มีความเร่ง)', 'ความเร็วคงตัว', 'หยุดนิ่ง', 'การกระจัดเป็นศูนย์'], ok: 0 },
        { q: 'การกระจัดตลอด 9 s เท่าใด', a: ['0 m', '12 m', '6 m', '−3 m'], ok: 0, why: 'เริ่มที่ x = 0 จบที่ x = 0' },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนกราฟ x–t', build: (c) => boss(c, [
    { q: 'ความชันของกราฟตำแหน่งกับเวลาบอกปริมาณใด', a: ['ความเร็ว', 'ความเร่ง', 'การกระจัด', 'ระยะทาง'], ok: 0 },
    { q: 'กราฟ x–t เป็นเส้นตรงขนานแกนเวลา หมายความว่า', a: ['วัตถุหยุดนิ่ง', 'วัตถุมีความเร็วคงตัวไม่เป็นศูนย์', 'วัตถุมีความเร่ง', 'วัตถุเคลื่อนที่ถอยหลัง'], ok: 0 },
    { q: 'กราฟ x–t เป็นเส้นตรงเอียงขึ้น หมายความว่า', a: ['ความเร็วคงตัว ทิศบวก', 'ความเร่งคงตัว', 'หยุดนิ่ง', 'ความเร็วลดลง'], ok: 0 },
    { q: 'ความชันของเส้นสัมผัสกราฟ x–t ณ เวลาหนึ่ง บอกอะไร', a: ['ความเร็วขณะหนึ่ง', 'ความเร็วเฉลี่ยทั้งหมด', 'ระยะทางทั้งหมด', 'มวล'], ok: 0 },
    { q: 'วัตถุอยู่ที่ x = 10 m ที่ t = 0 และ x = 4 m ที่ t = 3 s ความเร็วเฉลี่ยเท่าใด', a: ['−2 m/s', '2 m/s', '−6 m/s', '4.7 m/s'], ok: 0 },
  ]) },
] };

// ---------------- 2.6 กราฟความเร็วและความเร่งกับเวลา
const MOT = { const: [(t) => 3, 'ความเร็วคงตัว'], acc: [(t) => 1 + t, 'เร่งขึ้น'], dec: [(t) => 6 - t, 'ช้าลง'], rev: [(t) => 3 - t, 'ช้าลงแล้วกลับทิศ'] };
const L6 = { title: 'กราฟระหว่างความเร็วและความเร่งกับเวลา', stages: [
  { name: 'กราฟ 3 แบบพร้อมกัน', e5: 'ขั้นสำรวจและค้นหา', goal: 'เลือกแบบการเคลื่อนที่ แล้วดูกราฟ x–t, v–t, a–t ที่เกิดขึ้นพร้อมกันกับรถจริง',
    build: (c) => labStage(c, { view: [[0.6, 0, 0], 2.6, 1.0], minRuns: 3, ready: 'ดูครบ 3 แบบแล้ว → ตอบคำถาม',
      setup({ world, panel, h, ran }) {
        const S = 0.05; world.add(road(c, { from: -10, to: 30, step: 5, scale: S }));
        const cr = car(c, 0x7c5cff, 0.8); world.add(cr);
        const gx = graph(c, { xmax: 6, ymin: -10, ymax: 30, yl: 'x (m)', hgt: 130 }), gv = graph(c, { xmax: 6, ymin: -4, ymax: 8, yl: 'v (m/s)', hgt: 130, series: [{ color: '#60a5fa' }] }), ga = graph(c, { xmax: 6, ymin: -2, ymax: 2, yl: 'a (m/s²)', hgt: 110, series: [{ color: '#f87171' }] });
        let m = 'const', t = -1, x = 0; const seen = new Set();
        panel.append(seg(c, Object.entries(MOT).map(([k, [, n]]) => [k, n]), m, (k) => { m = k; }), h('button', { class: 'btn pri big', onclick: () => { t = 0; x = 0; gx.clear(); gv.clear(); ga.clear(); } }, '▶ เล่น 6 วินาที'), gx.el, gv.el, ga.el);
        return { update(dt) { if (t < 0) return; const fv = MOT[m][0]; t = Math.min(6, t + dt); x += fv(t) * dt; cr.position.x = x * S; cr.rotation.y = fv(t) < 0 ? Math.PI : 0;
          gx.add(0, t, x); gv.add(0, t, fv(t)); ga.add(0, t, (fv(t + 0.01) - fv(t)) / 0.01); if (t >= 6) { t = -1; if (!seen.has(m)) { seen.add(m); ran(); } } } };
      },
      quiz: [
        { q: 'ความชันของกราฟความเร็วกับเวลาบอกปริมาณใด', a: ['ความเร่ง', 'ความเร็ว', 'ตำแหน่ง', 'มวล'], ok: 0 },
        { q: 'พื้นที่ใต้กราฟความเร็วกับเวลาบอกปริมาณใด', a: ['การกระจัด', 'ความเร่ง', 'เวลา', 'แรง'], ok: 0 },
        { q: 'พื้นที่ใต้กราฟความเร่งกับเวลาบอกปริมาณใด', a: ['ความเร็วที่เปลี่ยนไป', 'การกระจัด', 'ตำแหน่ง', 'มวล'], ok: 0 },
        { q: 'แบบ "ช้าลงแล้วกลับทิศ" ณ จุดที่กราฟ v–t ตัดแกนเวลา วัตถุเป็นอย่างไร', a: ['หยุดชั่วขณะแล้วเริ่มเคลื่อนที่กลับทิศ ความเร่งไม่เป็นศูนย์', 'หยุดนิ่งถาวร', 'มีความเร่งเป็นศูนย์', 'อยู่ที่จุดอ้างอิงเสมอ'], ok: 0 },
        { q: 'กราฟ a–t ของการเคลื่อนที่ด้วยความเร็วคงตัวเป็นอย่างไร', a: ['เส้นทับแกนเวลา (a = 0)', 'เส้นเอียงขึ้น', 'เส้นโค้ง', 'เส้นขนานแกนตั้ง'], ok: 0 },
      ] }) },
  { name: 'ล่าพื้นที่ใต้กราฟ', e5: 'เกม', goal: 'เกมนักล่าพื้นที่! หาการกระจัดจากพื้นที่ใต้กราฟ v–t (สี่เหลี่ยม + สามเหลี่ยม) 3 กราฟ พิมพ์คำตอบเป็นเมตร',
    build(c) {
      const { world, body, finish, frame, h, toast } = c;
      frame([0, 0.6, 0], 2.6, 0.4); world.add(particles(c, 300, 8, 0x7c5cff));
      const P = [[[0, 4], [4, 4]], [[0, 0], [4, 8]], [[0, 2], [2, 6], [6, 6]], [[0, 10], [5, 0]]];
      const pick = P.sort(() => Math.random() - 0.5).slice(0, 3);
      let i = 0, pts = 0, tries = 0; const ui = h('div'); body.replaceChildren(ui);
      const areaOf = (p) => p.slice(1).reduce((a, q, k) => a + (q[0] - p[k][0]) * (q[1] + p[k][1]) / 2, 0);
      const show = () => {
        if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`);
        const p = pick[i]; tries = 0; const gr = graph(c, { xmax: 6, ymax: 10, yl: 'v (m/s)', hgt: 190 }); gr.set(0, p); gr.area(0, '#22c55e33');
        const inp = h('input', { class: 'in', inputmode: 'decimal', placeholder: 'การกระจัด (m)' });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `กราฟ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), gr.el,
          h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { style: 'flex:1' }, inp), h('button', { class: 'btn pri', onclick: () => {
            const v = parseFloat(inp.value); if (isNaN(v)) return toast('พิมพ์ตัวเลข'); tries++; const A = areaOf(p);
            if (Math.abs(v - A) < 0.05) { Sound.ok(); const s = tries === 1 ? 3 : tries === 2 ? 2 : 1; pts += s; c.addXP(s); toast(`ถูกต้อง! การกระจัด = ${A} m`); i++; setTimeout(show, 900); }
            else { Sound.bad(); toast(tries >= 2 ? `ใบ้: แบ่งเป็นสี่เหลี่ยมกับสามเหลี่ยม (½ × ฐาน × สูง)` : 'ยังไม่ถูก ลองใหม่', 2600); }
          } }, 'ตรวจ')));
      };
      show(); return {};
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนกราฟ v–t และ a–t', build: (c) => boss(c, [
    { q: 'กราฟ v–t เป็นเส้นตรงเอียงขึ้น หมายความว่า', a: ['ความเร่งคงตัว ความเร็วเพิ่มขึ้น', 'ความเร็วคงตัว', 'หยุดนิ่ง', 'ความเร่งเพิ่มขึ้นเรื่อย ๆ'], ok: 0 },
    { q: 'ความเร็วจาก 2 m/s เป็น 10 m/s ใน 4 s ความเร่งเท่าใด', a: ['2 m/s²', '8 m/s²', '3 m/s²', '0.5 m/s²'], ok: 0 },
    { q: 'กราฟ v–t ความเร็วคงตัว 5 m/s นาน 6 s การกระจัดเท่าใด', a: ['30 m', '11 m', '1.2 m', '0'], ok: 0 },
    { q: 'กราฟ v–t ที่อยู่ใต้แกนเวลา (v ติดลบ) แสดงว่า', a: ['เคลื่อนที่ในทิศลบ', 'หยุดนิ่ง', 'ความเร่งติดลบเสมอ', 'วัดผิด'], ok: 0 },
    { q: 'ออกจากหยุดนิ่ง เร่ง 2 m/s² นาน 5 s การกระจัดจากพื้นที่ใต้กราฟเท่าใด', a: ['25 m', '10 m', '50 m', '5 m'], ok: 0, why: 'ความเร็วปลาย 10 m/s พื้นที่สามเหลี่ยม ½ × 5 × 10 = 25 m' },
  ]) },
] };

// ---------------- 2.7 สมการสำหรับการเคลื่อนที่แนวตรง
const L7 = { title: 'สมการสำหรับการเคลื่อนที่แนวตรง', stages: [
  { name: 'เลือกสมการให้ถูก', e5: 'ขั้นอธิบาย', goal: 'สมการความเร่งคงตัว 5 สมการ: v = u + at · s = ((u + v)/2)t · s = ut + ½at² · v² = u² + 2as · s = vt − ½at² เลือกสมการที่มีปริมาณที่รู้และที่ต้องการหา',
    build: (c) => labStage(c, { view: [[0, 0.8, 0], 3, 0.3], minRuns: 0, ready: 'เริ่มแก้โจทย์ →',
      setup({ world, label, panel, h }) {
        const eqs = ['v = u + at', 's = ((u+v)/2)t', 's = ut + ½at²', 'v² = u² + 2as', 's = vt − ½at²'];
        const ls = eqs.map((e, i) => { const l = label(e, { size: 0.15 }); l.position.set(Math.cos(i * 1.256) * 1.1, 0.8 + Math.sin(i * 2) * 0.2, Math.sin(i * 1.256) * 1.1); world.add(l); return l; });
        panel.append(card(c, h('b', {}, 'ความหมายตัวแปร: '), 'u ความเร็วต้น · v ความเร็วปลาย · a ความเร่ง · t เวลา · s การกระจัด'));
        return { update(dt) { world.rotation.y += dt * 0.3; } };
      },
      quiz: [
        { q: 'รถออกจากหยุดนิ่ง เร่ง 3 m/s² นาน 4 s ได้ความเร็วเท่าใด (ใช้ v = u + at)', a: ['12 m/s', '7 m/s', '24 m/s', '0.75 m/s'], ok: 0 },
        { q: 'รถออกจากหยุดนิ่ง เร่ง 2 m/s² นาน 6 s เคลื่อนที่ได้กี่เมตร (s = ut + ½at²)', a: ['36 m', '12 m', '72 m', '18 m'], ok: 0 },
        { q: 'รถวิ่ง 20 m/s เบรกด้วยความหน่วง 5 m/s² จะหยุดในระยะเท่าใด (v² = u² + 2as)', a: ['40 m', '80 m', '4 m', '100 m'], ok: 0, why: '0 = 20² + 2(−5)s → s = 40 m' },
        { q: 'รถเร่งจาก 10 m/s เป็น 30 m/s ใช้เวลา 5 s ได้ระยะทางเท่าใด', a: ['100 m', '150 m', '50 m', '200 m'], ok: 0, why: 's = ((10 + 30)/2) × 5 = 100 m' },
        { q: 'ถ้าโจทย์ไม่ได้ให้เวลาและไม่ได้ถามเวลา ควรใช้สมการใด', a: ['v² = u² + 2as', 'v = u + at', 's = ut + ½at²', 's = ((u+v)/2)t'], ok: 0 },
      ] }) },
  { name: 'ไฟแดงข้างหน้า!', e5: 'เกม', goal: 'เกมตัดสินใจ! รถกำลังวิ่งเข้าหาไฟแดง คำนวณระยะเบรก s = u²/(2a) แล้วทายว่า "จอดทัน" หรือ "ไม่ทัน" ก่อนดูผลจริง',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([1.0, 0.1, 0], 2.8, 1.0); const S = 0.025;
      world.add(road(c, { from: 0, to: 80, step: 10, scale: S, width: 0.45 }));
      const cr = car(c, 0xff7a1a, 0.9); world.add(cr);
      const pole = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), mat(0x333333)); p.position.y = 0.25; pole.add(p); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), mat(0xff2222, { emissive: 0xff0000 })); lamp.position.y = 0.52; pole.add(lamp); world.add(pole);
      const R = [[20, 5, 35], [25, 4, 80], [30, 6, 72], [15, 3, 40]].sort(() => Math.random() - 0.5);
      let i = 0, pts = 0, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => {
        if (i >= 4) return finish(pts >= 4 ? 3 : pts >= 3 ? 2 : 1, `ทายถูก ${pts}/4 ครั้ง`);
        const [u, a, d] = R[i]; pole.position.set(d * S, 0, -0.3); cr.position.x = 0;
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `สถานการณ์ ${i + 1}/4`), h('span', { class: 'chip' }, `ถูก ${pts}`)),
          mission(c, 'จอดทันไหม?', `ความเร็ว ${u} m/s · ความหน่วงสูงสุด ${a} m/s² · ไฟแดงอยู่ข้างหน้า ${d} m`),
          h('div', { class: 'grid2' }, h('button', { class: 'btn ok', style: 'min-height:56px', onclick: () => guess(true) }, '✅ จอดทัน'), h('button', { class: 'btn', style: 'min-height:56px;background:#e23d5a', onclick: () => guess(false) }, '💥 ไม่ทัน')));
      };
      const guess = (g) => { if (run) return; const [u, a, d] = R[i]; const s = u * u / (2 * a); const ok = (s <= d) === g; if (ok) { pts++; c.addXP(2); } run = { u, a, t: 0, s, d, ok }; Sound.whoosh(); };
      show();
      return { update(dt) { if (!run) return; run.t += dt * 1.6; const T = run.u / run.a, t = Math.min(T, run.t); cr.position.x = (run.u * t - 0.5 * run.a * t * t) * S;
        if (run.t >= T) { const r = run; run = null; (r.ok ? Sound.ok : Sound.bad)(); toast(`ระยะเบรก = ${r.u}²/(2×${r.a}) = ${f(r.s, 1)} m ${r.s <= r.d ? 'จอดทัน' : 'เลยไฟแดง!'} · ${r.ok ? 'ทายถูก' : 'ทายผิด'}`, 3200); i++; setTimeout(show, 1800); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนสมการการเคลื่อนที่', build: (c) => boss(c, [
    { q: 'จิ๊บขับรถออกจากไฟแดงด้วยความเร่ง 2 m/s² ใน 8 s ความเร็วเป็นเท่าใด', a: ['16 m/s', '10 m/s', '4 m/s', '64 m/s'], ok: 0 },
    { q: 'สมการ s = ut + ½at² ใช้ได้เมื่อใด', a: ['ความเร่งคงตัว', 'ความเร่งเปลี่ยนตลอด', 'เฉพาะวัตถุหยุดนิ่ง', 'ทุกกรณี'], ok: 0 },
    { q: 'วัตถุเคลื่อนที่ 4 m/s เร่ง 1 m/s² เป็นเวลา 4 s ได้การกระจัดเท่าใด', a: ['24 m', '16 m', '8 m', '20 m'], ok: 0, why: 's = 4(4) + ½(1)(4²) = 16 + 8 = 24 m' },
    { q: 'รถวิ่ง 30 m/s เบรกจนหยุดในระยะ 45 m ความหน่วงเท่าใด', a: ['10 m/s²', '5 m/s²', '1.5 m/s²', '20 m/s²'], ok: 0 },
    { q: 'ถ้าความเร็วต้นเพิ่มเป็น 2 เท่า (ความหน่วงเท่าเดิม) ระยะเบรกเป็นอย่างไร', a: ['เพิ่มเป็น 4 เท่า', 'เพิ่มเป็น 2 เท่า', 'เท่าเดิม', 'ลดลงครึ่งหนึ่ง'], ok: 0, why: 's = u²/(2a) แปรผันตรงกับ u²' },
  ]) },
] };

// ---------------- 2.8 การตกแบบเสรี
const L8 = { title: 'การตกแบบเสรี', stages: [
  { name: 'ขนนกกับค้อน', e5: 'ขั้นสร้างความสนใจ', goal: 'ปล่อยขนนกกับค้อนพร้อมกันจากที่สูง 2 m เปรียบเทียบบนโลกที่มีอากาศ ในห้องสุญญากาศ และบนดวงจันทร์',
    build: (c) => labStage(c, { view: [[0, 1.0, 0], 2.6, 0.2], minRuns: 3, ready: 'ลองครบ 3 แบบแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, label, ran }) {
        const gnd = ground(c, 0x4b5563, 2); world.add(gnd);
        const fe = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 8), mat(0xffffff)); fe.rotation.z = 0.4; world.add(fe);
        const hm = new THREE.Group(); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.07), mat(0x64748b, { metalness: 0.6 })); hd.position.y = 0.17; hm.add(hd); const hd2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), mat(0x92400e)); hd2.position.y = 0.07; hm.add(hd2); world.add(hm);
        const H = 2, Sc = 0.8; let env = 'air', t = -1; const done = new Set();
        const E = { air: ['🌍 โลก (มีอากาศ)', 9.8, true], vac: ['🧪 สุญญากาศ', 9.8, false], moon: ['🌕 ดวงจันทร์', 1.6, false] };
        const out = h('div', { class: 'card' }, '—');
        const reset = () => { fe.position.set(-0.3, H * Sc, 0); hm.position.set(0.3, H * Sc - 0.12, 0); gnd.material.color.set(env === 'moon' ? 0x9ca3af : 0x4b5563); };
        reset();
        panel.append(seg(c, Object.entries(E).map(([k, v]) => [k, v[0]]), env, (k) => { env = k; reset(); }), h('button', { class: 'btn pri big', onclick: () => { reset(); t = 0; Sound.whoosh(); } }, '✋ ปล่อยพร้อมกัน'), out);
        return { update(dt) { if (t < 0) return; t += dt; const [, g, air] = E[env];
          const yH = Math.max(0, H - 0.5 * g * t * t); hm.position.y = yH * Sc - 0.12 + 0.12 * (yH === 0);
          const yF = air ? Math.max(0, H - 0.35 * t - 0.05 * Math.sin(t * 6)) : yH; fe.position.y = yF * Sc + 0.02; fe.position.x = -0.3 + (air ? Math.sin(t * 3) * 0.08 : 0);
          if (yH === 0 && yF === 0) { const tt = Math.sqrt(2 * H / g); out.replaceChildren(h('b', {}, E[env][0] + ': '), air ? `ค้อนถึงพื้นก่อน (${f(tt, 2)} s) ขนนกถึงช้ากว่ามากเพราะแรงต้านอากาศ` : `ถึงพื้นพร้อมกัน ใช้เวลา ${f(tt, 2)} s`); t = -1; if (!done.has(env)) { done.add(env); ran(); } }
          if (t > 8) t = -1; } };
      },
      quiz: [
        { q: 'ในห้องสุญญากาศ ขนนกกับค้อนตกถึงพื้นอย่างไร', a: ['ถึงพร้อมกัน เพราะมีความเร่งเท่ากันคือ g', 'ค้อนถึงก่อนเพราะหนักกว่า', 'ขนนกถึงก่อน', 'ไม่ตก'], ok: 0 },
        { q: 'การตกแบบเสรีหมายถึงข้อใด', a: ['การตกภายใต้แรงโน้มถ่วงอย่างเดียว ไม่คิดแรงต้านอากาศ', 'การตกช้า ๆ', 'การตกที่มีร่มชูชีพ', 'การโยนในแนวราบ'], ok: 0 },
        { q: 'ทำไมบนดวงจันทร์วัตถุตกช้ากว่าบนโลก', a: ['ความเร่งโน้มถ่วงของดวงจันทร์น้อยกว่า (ประมาณ 1.6 m/s²)', 'ดวงจันทร์มีอากาศมากกว่า', 'วัตถุบนดวงจันทร์ไม่มีมวล', 'ดวงจันทร์หมุนเร็ว'], ok: 0 },
      ] }) },
  { name: 'หาค่า g', e5: 'กิจกรรม 2.2', goal: 'ปล่อยลูกเหล็กจากความสูงต่าง ๆ จับเวลา แล้วหาค่า g จาก h = ½gt² หรือความชันของกราฟ h กับ t² (= g/2)',
    build: (c) => labStage(c, { view: [[0, 0.8, 0], 2.4, 0.2], minRuns: 4, ready: 'วัดครบ 4 ค่าแล้ว → วิเคราะห์',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(ground(c, 0x4b5563, 2)); const pole = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.2, 0.04), mat(0x94a3b8)); pole.position.set(-0.25, 1.1, 0); world.add(pole);
        const b = ball(c, 0x64748b, 0.05); world.add(b);
        let H = 1.0, t = -1; const rows = []; const Sc = 0.9;
        const gr = graph(c, { xmax: 0.5, ymax: 2.2, xl: 't² (s²)', yl: 'h (m)', hgt: 170, series: [{ color: '#ffc83d' }] });
        const tb = h('div');
        const sl = slider(c, 'ความสูงที่ปล่อย h', { min: 0.5, max: 2.0, step: 0.25, val: 1, unit: 'm', dec: 2 }, (v) => { H = v; b.position.y = H * Sc; });
        b.position.set(0, H * Sc, 0);
        const draw = () => { tb.replaceChildren(h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'h (m)'), h('th', {}, 't (s)'), h('th', {}, 't² (s²)')), ...rows.map((r) => h('tr', {}, h('td', {}, f(r.h, 2)), h('td', {}, f(r.t, 3)), h('td', {}, f(r.t * r.t, 3)))))); gr.set(0, rows.map((r) => [r.t * r.t, r.h]).sort((a, b) => a[0] - b[0])); };
        panel.append(sl, h('button', { class: 'btn pri big', onclick: () => { if (rows.find((r) => r.h === H)) return c.toast('ความสูงนี้วัดแล้ว'); b.position.y = H * Sc; t = 0; } }, '⏱️ ปล่อยและจับเวลา'), tb, gr.el);
        return { update(dt) { if (t < 0) return; t += dt; const y = H - 0.5 * G * t * t; b.position.y = Math.max(0.05, y * Sc);
          if (y <= 0) { const tt = Math.sqrt(2 * H / G) * (1 + (Math.random() - 0.5) * 0.02); rows.push({ h: H, t: tt }); rows.sort((a, b) => a.h - b.h); Sound.thud(0.3); t = -1; draw(); ran(); } } };
      },
      quiz: [
        { q: 'กราฟ h กับ t² เป็นเส้นตรงผ่านจุดกำเนิด ความชันของกราฟเท่ากับข้อใด', a: ['g/2', 'g', '2g', '1/g'], ok: 0, why: 'h = ½g·t² เทียบ y = mx' },
        { q: 'ถ้าความชันของกราฟ h–t² เท่ากับ 4.9 m/s² ค่า g เท่าใด', a: ['9.8 m/s²', '4.9 m/s²', '2.45 m/s²', '19.6 m/s²'], ok: 0 },
        { q: 'ปล่อยวัตถุจากที่สูง 20 m ใช้เวลาตกถึงพื้นประมาณเท่าใด (g = 10 m/s²)', a: ['2 s', '4 s', '1 s', '20 s'], ok: 0, why: 't = √(2h/g) = √(40/10) = 2 s' },
        { q: 'ความเร็วของวัตถุที่ตกแบบเสรีเปลี่ยนแปลงอย่างไร (g = 10 m/s²)', a: ['เพิ่มขึ้นวินาทีละ 10 m/s', 'คงตัว', 'ลดลงวินาทีละ 10 m/s', 'เพิ่มขึ้นวินาทีละ 10 m'], ok: 0 },
      ] }) },
  { name: 'โยนให้ถึงดาว', e5: 'เกม', goal: 'เกมนักโยน! เลือกความเร็วต้นในการโยนลูกบอลขึ้นตรง ๆ ให้ไปหยุดที่ดาวพอดี ที่จุดสูงสุด v = 0 จึงใช้ u = √(2gh) (g = 9.8 m/s²)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, toast } = c;
      frame([0, 1.1, 0], 2.8, 0.1); world.add(ground(c, 0x2a6b3a, 2)); world.add(particles(c, 250, 8));
      const Sc = 0.18; const b = ball(c, 0xff7a1a, 0.06); world.add(b);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), mat(0xffc83d, { emissive: 0xffaa00 })); world.add(star);
      const HS = [3, 6, 9, 4.5].sort(() => Math.random() - 0.5).slice(0, 3);
      let i = 0, tries = 0, pts = 0, run = null, sl; const ui = h('div'); body.replaceChildren(ui);
      let hl = null;
      const show = () => {
        if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`);
        const H = HS[i]; star.position.set(0, H * Sc + 0.06, 0); b.position.set(0, 0.06, 0); tries = 0;
        if (hl) world.remove(hl); hl = label(`${H} m`, { size: 0.12 }); hl.position.set(0.3, H * Sc + 0.06, 0); world.add(hl);
        sl = slider(c, 'ความเร็วต้น u', { min: 2, max: 16, step: 0.1, val: 8, unit: 'm/s', dec: 1 });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ดาวดวงที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ดาวสูง ${H} m`, 'โยนให้ลูกบอลขึ้นไปสูงสุดที่ดาวพอดี (คลาดเคลื่อนได้ไม่เกิน 0.3 m)'), sl, h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; run = { u: sl.get(), t: 0, H }; Sound.whoosh(); } }, '🤾 โยน!'));
      };
      show();
      return { update(dt) { star.rotation.y += dt * 2; if (!run) return; run.t += dt; const y = run.u * run.t - 0.5 * G * run.t * run.t; b.position.y = Math.max(0.06, y * Sc + 0.06);
        if (y < 0 && run.t > 0.1) { const top = run.u * run.u / (2 * G), r = run; run = null;
          if (Math.abs(top - r.H) <= 0.3) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`ถึงดาวพอดี! สูงสุด ${f(top, 2)} m · u = √(2gh) = ${f(Math.sqrt(2 * G * r.H), 1)} m/s`, 3000); i++; setTimeout(show, 1200); }
          else toast(`ขึ้นไปสูงสุด ${f(top, 2)} m ${top > r.H ? 'สูงเกิน → ลด u' : 'ต่ำไป → เพิ่ม u'}`, 2400); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการตกแบบเสรี', build: (c) => boss(c, [
    { q: 'โยนลูกบอลขึ้นในแนวดิ่ง ที่จุดสูงสุดความเร็วและความเร่งเป็นอย่างไร', a: ['ความเร็วเป็นศูนย์ ความเร่งเท่ากับ g ลงด้านล่าง', 'ทั้งสองเป็นศูนย์', 'ความเร่งเป็นศูนย์', 'ทั้งสองไม่เป็นศูนย์'], ok: 0 },
    { q: 'โยนลูกบอลขึ้นด้วยความเร็ว 20 m/s ขึ้นไปได้สูงสุดเท่าใด (g = 10 m/s²)', a: ['20 m', '40 m', '10 m', '2 m'], ok: 0, why: 'h = u²/(2g) = 400/20 = 20 m' },
    { q: 'ปล่อยก้อนหินจากตึก ข้อใดถูก (g = 10 m/s²)', a: ['ความเร็วเพิ่มวินาทีละ 10 m/s เริ่มจากศูนย์ และมากที่สุดขณะกระทบพื้น', 'ความเร็วคงตัว', 'ความเร่งเพิ่มขึ้นเรื่อย ๆ', 'ความเร็วลดลง'], ok: 0 },
    { q: 'ความเร่งโน้มถ่วงของโลกมีค่าประมาณเท่าใด', a: ['9.8 m/s²', '1.6 m/s²', '98 m/s²', '0.98 m/s²'], ok: 0 },
    { q: 'โยนลูกบอลขึ้นแล้วตกกลับมาที่มือ เวลาขาขึ้นเทียบกับขาลงเป็นอย่างไร (ไม่คิดแรงต้านอากาศ)', a: ['เท่ากัน', 'ขาขึ้นนานกว่า', 'ขาลงนานกว่า', 'ขึ้นกับมวล'], ok: 0 },
  ]) },
] };

export const LESSONS = [L1, L2, L3, L4, L5, L6, L7, L8];
