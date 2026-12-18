// หน่วยที่ 4 สมดุลกล — 5 บทเรียนตามแผนที่ 1–5
import { Sound } from './app.js';
import { anim, arrow, graph, slider, seg, card, mission, block, ball, ground, particles, tasks, starsByTries, boss, labStage, f, clamp, G } from './kit.js';
const V = (c, x, y, z) => new c.THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;

// ---------------- 4.1 สมดุลกล
const EQ = [
  ['📚 หนังสือวางนิ่งบนโต๊ะ', 0], ['🚗 รถวิ่งด้วยความเร็วคงตัวบนถนนตรง', 1], ['🌀 พัดลมหมุนด้วยความเร็วเชิงมุมคงตัว', 1], ['🏎️ รถกำลังเร่งออกจากไฟแดง', 2],
  ['🏀 ลูกบอลที่โยนขึ้นไปถึงจุดสูงสุด', 2, 'ที่จุดสูงสุดยังมีแรงโน้มถ่วงเป็นแรงลัพธ์ (a = g) จึงไม่สมดุล'], ['💡 โคมไฟแขวนนิ่งจากเพดาน', 0], ['🪂 ร่มชูชีพตกด้วยความเร็วคงตัว', 1], ['🎠 ชิงช้ากำลังแกว่งไปมา', 2],
];
const L1 = { title: 'สมดุลกล', stages: [
  { name: 'สมดุลหรือไม่?', e5: 'ขั้นสำรวจและค้นหา', goal: 'สมดุลสถิต = อยู่นิ่ง · สมดุลจลน์ = เคลื่อนที่ด้วยความเร็วคงตัวหรือหมุนด้วยความเร็วเชิงมุมคงตัว · ถ้าความเร็วเปลี่ยน (มีความเร่ง) แสดงว่าไม่สมดุล',
    build(c) {
      const { THREE, world, body, finish, frame, label, mat, runSort } = c;
      frame([0, 0.8, 0], 2.8, 0.3); const A = anim();
      const sc = new THREE.Group(); world.add(sc); world.add(particles(c, 250, 8, 0x14b8a6));
      const L = [new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), mat(0x14b8a6)), new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 40), mat(0xffc83d, { emissive: 0x664400 })), new THREE.Mesh(new THREE.OctahedronGeometry(0.25), mat(0xe23d5a))];
      L[0].position.set(-1.1, 0.2, 0); L[1].position.set(0, 0.5, 0); L[2].position.set(1.1, 0.3, 0); L.forEach((m) => world.add(m));
      ['สมดุลสถิต', 'สมดุลจลน์', 'ไม่สมดุล'].forEach((t, i) => { const l = label(t, { size: 0.13 }); l.position.set(-1.1 + i * 1.1, 0.75 + (i === 1 ? 0.3 : 0), 0); world.add(l); });
      let card3 = null;
      runSort(body, EQ.map(([t, c2, why]) => ({ t, c: c2, why })), ['สมดุลสถิต', 'สมดุลจลน์', 'ไม่สมดุล'], { prompt: 'สถานการณ์นี้อยู่ในสภาพใด',
        onShow(it) { if (card3) sc.remove(card3); card3 = label(it.t, { size: 0.15 }); card3.position.set(0, 1.4, 0); sc.add(card3); },
        onPick(it, k, right) { const tgt = L[k]; A.add(0.4, (q) => tgt.scale.setScalar(1 + Math.sin(q * Math.PI) * 0.4)); },
        onEnd: (ok, n) => finish(ok >= 8 ? 3 : ok >= 6 ? 2 : 1, `จัดถูก ${ok}/${n}`) });
      return { update(dt) { A.update(dt); L[1].rotation.z += dt * 2; L[2].rotation.y += dt; } };
    } },
  { name: 'เงื่อนไขสมดุล', e5: 'ขั้นอธิบาย', goal: 'สมดุลต่อการเลื่อนที่ ΣF = 0 · สมดุลต่อการหมุน ΣM = 0 วัตถุอยู่ในสมดุลกลเมื่อเป็นไปตามทั้งสองเงื่อนไข ลองออกแรงที่จุดต่าง ๆ ของแผ่นไม้',
    build: (c) => labStage(c, { view: [[0, 0.3, 0], 2.4, 1.2], minRuns: 3, ready: 'ลองครบแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(ground(c, 0x1e3a5f, 2)); const bd = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.2), mat(0xd6b98c)); bd.position.y = 0.03; world.add(bd);
        const a1 = arrow(c, 0x3b82f6), a2 = arrow(c, 0xf59e0b); world.add(a1, a2);
        let mode = 'none', t = 0; const out = h('div', { class: 'card' }, 'เลือกการออกแรง');
        const M = { both: ['แรงเท่ากันทิศตรงข้ามแนวเดียวกัน', 'ΣF = 0 และ ΣM = 0 → สมดุล'], couple: ['แรงคู่ควบ (เท่ากัน ตรงข้าม คนละแนว)', 'ΣF = 0 แต่ ΣM ≠ 0 → หมุนอยู่กับที่'], one: ['แรงเดียวผ่านกึ่งกลาง', 'ΣF ≠ 0 → เลื่อนที่ไม่หมุน'] };
        panel.append(seg(c, Object.entries(M).map(([k, v]) => [k, v[0].split(' ')[0]]), 'none', (k) => { mode = k; t = 0; bd.position.set(0, 0.03, 0); bd.rotation.set(0, 0, 0); out.replaceChildren(h('b', {}, M[k][0] + ': '), M[k][1]); ran(); }), out);
        return { update(dt) { t += dt; const p = bd.position;
          if (mode === 'both') { a1.userData.set(V(c, -0.9, 0.05, 0), V(c, 0.3, 0, 0)); a2.userData.set(V(c, 0.9, 0.05, 0), V(c, -0.3, 0, 0)); }
          if (mode === 'couple') { bd.rotation.y += dt; const r = bd.rotation.y; const e1 = V(c, Math.cos(r) * 0.6, 0.06, -Math.sin(r) * 0.6), e2 = e1.clone().multiplyScalar(-1).setY(0.06); const d = V(c, Math.sin(r), 0, Math.cos(r)).multiplyScalar(0.3); a1.userData.set(e1, d.clone().multiplyScalar(-1)); a2.userData.set(e2, d); }
          if (mode === 'one') { p.z = Math.max(-1, p.z - dt * 0.3); a1.userData.set(V(c, 0, 0.05, p.z + 0.35), V(c, 0, 0, -0.3)); a2.visible = false; } else a2.visible = mode !== 'none';
          if (mode === 'none') a1.visible = false; } };
      },
      quiz: [
        { q: 'วัตถุจะอยู่ในสภาพสมดุล ยกเว้นข้อใด', a: ['วัตถุเคลื่อนที่ด้วยความเร่งคงตัว', 'วัตถุหยุดนิ่ง', 'วัตถุเคลื่อนที่ด้วยความเร็วคงตัว', 'วัตถุหมุนด้วยความเร็วเชิงมุมคงตัว'], ok: 0 },
        { q: 'แรงคู่ควบมีผลต่อวัตถุอย่างไร', a: ['แรงลัพธ์เป็นศูนย์ แต่มีโมเมนต์ทำให้หมุน', 'ทำให้เลื่อนที่อย่างเดียว', 'ไม่มีผลใด ๆ', 'ทำให้วัตถุหยุดหมุน'], ok: 0 },
        { q: 'เงื่อนไขสมดุลต่อการหมุนคือ', a: ['ผลรวมโมเมนต์รอบจุดใด ๆ เป็นศูนย์', 'แรงลัพธ์เป็นศูนย์', 'ความเร็วเป็นศูนย์', 'มวลเป็นศูนย์'], ok: 0 },
        { q: 'ตัวอย่างใดใช้แรงคู่ควบ', a: ['หมุนพวงมาลัยรถด้วยสองมือ', 'ยกกล่องขึ้นตรง ๆ', 'ดันรถเข็นไปข้างหน้า', 'แขวนโคมไฟ'], ok: 0 },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนสมดุลกล', build: (c) => boss(c, [
    { q: 'สมดุลสถิตคือ', a: ['วัตถุอยู่นิ่ง และเป็นไปตาม ΣF = 0, ΣM = 0', 'วัตถุเคลื่อนที่ด้วยความเร็วคงตัว', 'วัตถุมีความเร่งคงตัว', 'วัตถุตกแบบเสรี'], ok: 0 },
    { q: 'รถวิ่งด้วยความเร็วคงตัวบนถนนตรง อยู่ในสภาพใด', a: ['สมดุลจลน์', 'สมดุลสถิต', 'ไม่สมดุล', 'สมดุลต่อการหมุนเท่านั้น'], ok: 0 },
    { q: 'สมดุลกลแบ่งตามลักษณะการเคลื่อนที่ได้เป็น', a: ['สมดุลต่อการเลื่อนที่และสมดุลต่อการหมุน', 'สมดุลร้อนและเย็น', 'สมดุลไฟฟ้าและแม่เหล็ก', 'สมดุลหนักและเบา'], ok: 0 },
    { q: 'ถ้า ΣF = 0 แต่ ΣM ≠ 0 วัตถุจะ', a: ['หมุนโดยไม่เลื่อนที่', 'เลื่อนที่โดยไม่หมุน', 'อยู่นิ่ง', 'ตกลงพื้น'], ok: 0 },
    { q: 'โมเมนต์ของแรงหมายถึง', a: ['ผลคูณระหว่างแรงกับระยะตั้งฉากจากแนวแรงถึงจุดหมุน', 'ระยะห่างระหว่างแรงกับจุดหมุน', 'แรงลัพธ์', 'จุดตรึงของคาน'], ok: 0 },
  ]) },
] };

// ---------------- 4.2 ศูนย์กลางมวลและศูนย์ถ่วง
const L2 = { title: 'ศูนย์กลางมวลและศูนย์ถ่วง', stages: [
  { name: 'ผลักบนพื้นลื่น', e5: 'กิจกรรม 4.1', goal: 'ผลักไม้บรรทัดบนพื้นลื่นที่ตำแหน่งต่าง ๆ ถ้าแนวแรงผ่านศูนย์กลางมวล วัตถุเลื่อนที่โดยไม่หมุน ถ้าไม่ผ่าน วัตถุทั้งเลื่อนและหมุนรอบศูนย์กลางมวล',
    build: (c) => labStage(c, { view: [[0, 0.2, -0.4], 2.4, 1.6], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const ice = new THREE.Mesh(new THREE.BoxGeometry(3, 0.02, 2.4), mat(0xbfe9ff, { roughness: 0.1 })); ice.position.y = -0.01; world.add(ice);
        const rod = new THREE.Group(); const r = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.08), mat(0xffc83d)); r.position.y = 0.02; rod.add(r);
        const heavy = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.12), mat(0x334155)); heavy.position.set(0.42, 0.04, 0); rod.add(heavy);
        const cm = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat(0xe23d5a, { emissive: 0xaa0000 })); const CMX = 0.2; cm.position.set(CMX, 0.08, 0); rod.add(cm); world.add(rod);
        const ap = arrow(c, 0x3b82f6, { text: 'F' }); world.add(ap);
        let x = 0, run = null; const out = h('div', { class: 'card' }, 'จุดสีแดงคือศูนย์กลางมวล (ปลายขวามีตุ้มหนัก)');
        const pos = slider(c, 'ตำแหน่งที่ผลัก (จากกึ่งกลางไม้)', { min: -0.5, max: 0.5, step: 0.05, val: 0, unit: 'm', dec: 2 }, (v) => { x = v; place(); });
        const place = () => { rod.position.set(0, 0, 0.6); rod.rotation.set(0, 0, 0); ap.userData.set(V(c, x, 0.05, 0.95), V(c, 0, 0, -0.3)); };
        place();
        panel.append(pos, h('button', { class: 'btn pri big', onclick: () => { place(); run = { t: 0, w: (x - CMX) * 6 }; ran(); out.textContent = Math.abs(x - CMX) < 0.03 ? 'ผ่านศูนย์กลางมวล: เลื่อนตรงไปไม่หมุน' : 'ไม่ผ่านศูนย์กลางมวล: เลื่อนพร้อมหมุนรอบศูนย์กลางมวล'; } }, '👉 ผลัก'), out);
        return { update(dt) { if (!run) return; run.t += dt; const pre = V(c, CMX, 0, 0).applyEuler(rod.rotation); rod.rotation.y += run.w * dt * (run.t < 1.6 ? 1 : 0); const post = V(c, CMX, 0, 0).applyEuler(rod.rotation); rod.position.add(pre.sub(post)); rod.position.z -= dt * 0.5; ap.visible = run.t < 0.2; if (run.t > 1.6) run = null; } };
      },
      quiz: [
        { q: 'ออกแรงผลักวัตถุบนพื้นลื่นโดยแนวแรงผ่านศูนย์กลางมวล วัตถุจะ', a: ['เลื่อนที่โดยไม่หมุน', 'หมุนอยู่กับที่', 'เลื่อนและหมุน', 'ไม่เคลื่อนที่'], ok: 0 },
        { q: 'ศูนย์กลางมวลของไม้ที่ปลายข้างหนึ่งมีตุ้มหนักอยู่ที่ใด', a: ['ค่อนไปทางปลายที่มีตุ้มหนัก', 'กึ่งกลางไม้พอดี', 'ปลายข้างที่เบา', 'นอกตัวไม้เสมอ'], ok: 0 },
        { q: 'ในสนามโน้มถ่วงสม่ำเสมอ ศูนย์กลางมวลกับศูนย์ถ่วงเป็นอย่างไร', a: ['อยู่ตำแหน่งเดียวกัน', 'อยู่คนละที่เสมอ', 'ศูนย์ถ่วงอยู่สูงกว่า', 'ไม่มีศูนย์ถ่วง'], ok: 0 },
      ] }) },
  { name: 'ทรงตัวบนปลายนิ้ว', e5: 'เกม', goal: 'เกมนักกายกรรม! เลื่อนนิ้วไปรองรับวัตถุให้ตรงศูนย์ถ่วง วัตถุจึงทรงตัวไม่ล้ม (ศูนย์ถ่วงคือจุดที่น้ำหนักทั้งหมดเสมือนกระทำ)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.6, 0], 2.2, 0.3); const A = anim();
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.4, 4, 8), mat(0xffd0a8)); finger.position.y = 0.3; world.add(finger);
      const OB = [
        ['ไม้เมตรสม่ำเสมอ', [[1.0, 0.04, 0, 1, 0xd6b98c]]],
        ['ค้อน', [[0.8, 0.04, 0, 0.4, 0x92400e], [0.12, 0.14, 0.4, 1.6, 0x64748b]]],
        ['ไม้ติดตุ้มสองข้าง', [[1.0, 0.03, 0, 0.5, 0xd6b98c], [0.1, 0.1, -0.45, 1, 0x2563eb], [0.1, 0.1, 0.45, 2, 0xe23d5a]]],
      ];
      let i = 0, tries = 0, pts = 0, obj = null, cmx = 0, fx = 0, tip = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => {
        if (i >= OB.length) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`);
        if (obj) world.remove(obj); obj = new THREE.Group(); let sm = 0, smx = 0;
        OB[i][1].forEach(([w, hh, x, m, col]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 0.08), mat(col)); b.position.set(x, hh / 2, 0); obj.add(b); sm += m; smx += m * x; });
        cmx = smx / sm; obj.position.y = 0.56; world.add(obj); tries = 0; fx = 0; tip = null; finger.position.x = 0; obj.rotation.z = 0;
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ชิ้นที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, OB[i][0], 'เลื่อนนิ้วไปใต้ศูนย์ถ่วง แล้วกดปล่อย'),
          slider(c, 'ตำแหน่งนิ้ว', { min: -0.5, max: 0.5, step: 0.01, val: 0, unit: 'm', dec: 2 }, (v) => { fx = v; finger.position.x = v; obj.position.x = 0; }),
          h('button', { class: 'btn pri big', onclick: () => { tries++; const d = cmx - fx; if (Math.abs(d) <= 0.025) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`ทรงตัวได้! ศูนย์ถ่วงอยู่ที่ ${f(cmx, 2)} m`, 2400); A.add(0.6, (k) => obj.rotation.z = Math.sin(k * 12) * 0.05 * (1 - k)); setTimeout(() => { i++; show(); }, 1500); } else { Sound.bad(); tip = d > 0 ? -1 : 1; toast(d > 0 ? 'ล้มไปทางขวา → เลื่อนนิ้วไปทางขวา' : 'ล้มไปทางซ้าย → เลื่อนนิ้วไปทางซ้าย', 2200); setTimeout(() => { tip = null; obj.rotation.z = 0; }, 1200); } } }, '🤲 ปล่อย'));
      };
      show();
      return { update(dt) { A.update(dt); if (tip) obj.rotation.z = clamp(obj.rotation.z + tip * dt * 1.5, -0.6, 0.6); } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนศูนย์กลางมวลและศูนย์ถ่วง', build: (c) => boss(c, [
    { q: 'ศูนย์ถ่วง (center of gravity) คือ', a: ['จุดที่เสมือนเป็นที่รวมของน้ำหนักทั้งหมดของวัตถุ', 'จุดที่มีมวลมากที่สุด', 'จุดกึ่งกลางทางเรขาคณิตเสมอ', 'จุดที่วัตถุหมุนได้เร็วที่สุด'], ok: 0 },
    { q: 'ศูนย์กลางมวลอยู่นอกเนื้อวัตถุได้หรือไม่', a: ['ได้ เช่น ห่วงยางหรือบูมเมอแรง', 'ไม่ได้เลย', 'ได้เฉพาะวัตถุเหลว', 'ได้เฉพาะวัตถุหนัก'], ok: 0 },
    { q: 'แท่งไม้สม่ำเสมอยาว 2 m ศูนย์กลางมวลอยู่ที่ใด', a: ['ห่างปลาย 1 m', 'ห่างปลาย 0.5 m', 'ที่ปลายข้างหนึ่ง', 'ห่างปลาย 2 m'], ok: 0 },
    { q: 'หาศูนย์ถ่วงของแผ่นวัตถุรูปร่างไม่สม่ำเสมอได้อย่างไร', a: ['แขวนที่จุดต่าง ๆ แล้วลากแนวดิ่ง จุดตัดของแนวดิ่งคือศูนย์ถ่วง', 'วัดความยาวด้านที่ยาวที่สุด', 'ชั่งน้ำหนักอย่างเดียว', 'วัดอุณหภูมิ'], ok: 0 },
    { q: 'ผลักวัตถุบนพื้นลื่นโดยแนวแรงไม่ผ่านศูนย์กลางมวล วัตถุจะ', a: ['เลื่อนที่และหมุนรอบศูนย์กลางมวล', 'เลื่อนที่อย่างเดียว', 'หมุนอย่างเดียว', 'ไม่เคลื่อนที่'], ok: 0 },
  ]) },
] };

// ---------------- 4.3 สมดุลต่อการเลื่อนที่
const tensions = (W, a1, a2) => { const r1 = a1 * D2R, r2 = a2 * D2R; const den = Math.sin(r1 + r2); return [W * Math.cos(r2) / den, W * Math.cos(r1) / den]; }; // a = มุมกับแนวราบ
function hangScene(c, world) {
  const { THREE, mat } = c; const ceil = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.4), mat(0x64748b)); ceil.position.y = 1.4; world.add(ceil);
  const lamp = new THREE.Group(); const b = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 20, 1, true), mat(0xffc83d, { side: 2, emissive: 0x664400 })); b.position.y = -0.1; lamp.add(b); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(0xffffff, { emissive: 0xffffaa })); bulb.position.y = -0.16; lamp.add(bulb); world.add(lamp);
  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), mat(0xffffff)), s2 = s1.clone(); world.add(s1, s2);
  const place = (a1, a2) => { const k = new THREE.Vector3(0, 0.55, 0); const L = 0.9; const p1 = V(c, -Math.cos(a1 * D2R), Math.sin(a1 * D2R), 0).multiplyScalar(L); const p2 = V(c, Math.cos(a2 * D2R), Math.sin(a2 * D2R), 0).multiplyScalar(L);
    // ปรับให้ปลายเชือกแตะเพดาน
    const ky = 1.4 - Math.max(p1.y, p2.y); k.y = ky; lamp.position.copy(k);
    [[s1, p1], [s2, p2]].forEach(([s, p]) => { const top = k.clone().add(V(c, p.x * ((1.4 - ky) / p.y), 1.4 - ky, 0)); const mid = k.clone().add(top).multiplyScalar(0.5); s.position.copy(mid); s.scale.y = k.distanceTo(top); s.quaternion.setFromUnitVectors(V(c, 0, 1, 0), top.clone().sub(k).normalize()); }); return k; };
  return { place, s1, s2, lamp };
}
const L3 = { title: 'สมดุลต่อการเลื่อนที่', stages: [
  { name: 'แรงสามแรง', e5: 'กิจกรรม 4.2', goal: 'โคมไฟหนัก 100 N แขวนด้วยเชือกสองเส้น เมื่ออยู่นิ่ง แรงสามแรงพบกันที่จุดเดียว และเขียนหางต่อหัวได้รูปสามเหลี่ยมปิด (ΣF = 0)',
    build: (c) => labStage(c, { view: [[0, 0.9, 0], 2.6, 0.2], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ world, panel, h, ran }) {
        const S = hangScene(c, world); const aW = arrow(c, 0xef4444, { text: 'W' }), a1 = arrow(c, 0x3b82f6, { text: 'T₁' }), a2 = arrow(c, 0x22c55e, { text: 'T₂' }); world.add(aW, a1, a2);
        const t1 = arrow(c, 0x3b82f6), t2 = arrow(c, 0x22c55e), tW = arrow(c, 0xef4444); world.add(t1, t2, tW);
        let A1 = 60, A2 = 60; const W = 100; const out = h('div', { class: 'card' });
        const upd = () => { const k = S.place(A1, A2); const [T1, T2] = tensions(W, A1, A2); const sc = 0.004;
          const v1 = V(c, -Math.cos(A1 * D2R), Math.sin(A1 * D2R), 0).multiplyScalar(T1 * sc), v2 = V(c, Math.cos(A2 * D2R), Math.sin(A2 * D2R), 0).multiplyScalar(T2 * sc), vw = V(c, 0, -W * sc, 0);
          a1.userData.set(k, v1); a2.userData.set(k, v2); aW.userData.set(k, vw);
          const o = V(c, 0.95, 0.15, 0); tW.userData.set(o, vw.clone().multiplyScalar(-1).multiplyScalar(-1)); const p = o.clone().add(vw); t1.userData.set(p, v1); t2.userData.set(p.clone().add(v1), v2);
          out.replaceChildren(h('div', {}, `T₁ = ${f(T1, 1)} N · T₂ = ${f(T2, 1)} N`), h('div', { class: 'mut' }, 'ขวาล่าง: นำเวกเตอร์ W, T₁, T₂ มาต่อหางต่อหัว ได้สามเหลี่ยมปิด')); };
        upd();
        panel.append(slider(c, 'มุมเชือกซ้ายกับแนวราบ', { min: 20, max: 80, step: 5, val: A1, unit: '°' }, (v) => { A1 = v; upd(); ran(); }), slider(c, 'มุมเชือกขวากับแนวราบ', { min: 20, max: 80, step: 5, val: A2, unit: '°' }, (v) => { A2 = v; upd(); ran(); }), out);
      },
      quiz: [
        { q: 'โคมไฟ 100 N แขวนด้วยเชือกสองเส้นทำมุม 30° กับแนวราบเท่ากัน แรงดึงเชือกแต่ละเส้นเท่าใด', a: ['100 N', '50 N', '57.7 N', '200 N'], ok: 0, why: '2T sin 30° = 100 → T = 100 N' },
        { q: 'เมื่อเชือกทำมุมกับแนวราบน้อยลง (เชือกตึงเกือบแนวนอน) แรงดึงเชือกเป็นอย่างไร', a: ['มากขึ้น', 'น้อยลง', 'เท่าเดิม', 'เป็นศูนย์'], ok: 0 },
        { q: 'แรงสามแรงที่ทำให้วัตถุสมดุล มีลักษณะใด', a: ['อยู่ในระนาบเดียวกัน แนวแรงพบกันที่จุดเดียว และต่อหางต่อหัวได้สามเหลี่ยมปิด', 'ขนานกันทั้งหมด', 'มีขนาดเท่ากันเสมอ', 'ตั้งฉากกันทุกคู่'], ok: 0 },
        { q: 'ทฤษฎีลามีกล่าวว่า อัตราส่วนของแรงต่อค่าใดของมุมตรงข้ามมีค่าเท่ากัน', a: ['sin', 'cos', 'tan', 'sec'], ok: 0 },
      ] }) },
  { name: 'ห้ามเชือกขาด!', e5: 'เกม', goal: 'เกมวิศวกร! เชือกแต่ละเส้นทนแรงได้จำกัด ปรับมุมเชือก (สมมาตรทั้งสองข้าง) ให้แรงดึงไม่เกินที่เชือกทนได้ แต่ห้อยโคมให้ต่ำที่สุด (มุมน้อยที่สุดที่ยังปลอดภัย)',
    build(c) {
      const { world, body, finish, frame, h, toast } = c;
      frame([0, 0.9, 0], 2.6, 0.2); const S = hangScene(c, world);
      const R = [[100, 100], [100, 70], [200, 150]]; let i = 0, tries = 0, pts = 0, ang = 60, snap = 0;
      const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); const [W, Tm] = R[i]; tries = 0; S.place(ang, ang);
        const need = Math.asin(W / (2 * Tm)) / D2R;
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `โคมที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `โคม ${W} N · เชือกทนได้ ${Tm} N`, 'ตั้งมุมให้ต่ำที่สุดที่เชือกยังไม่ขาด (ภายใน 3° จากค่าต่ำสุด)'),
          slider(c, 'มุมเชือกกับแนวราบ', { min: 10, max: 85, step: 1, val: ang, unit: '°' }, (v) => { ang = v; S.place(v, v); }),
          h('button', { class: 'btn pri big', onclick: () => { tries++; const T = W / (2 * Math.sin(ang * D2R));
            if (T > Tm + 0.01) { Sound.bad(); snap = 1; toast(`เชือกขาด! T = ${f(T, 1)} N เกิน ${Tm} N → เพิ่มมุม`, 2400); setTimeout(() => { snap = 0; S.place(ang, ang); }, 1200); }
            else if (ang - need > 3) { Sound.tap(); toast(`ปลอดภัย (T = ${f(T, 1)} N) แต่ลดมุมลงได้อีก`, 2200); }
            else { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`สุดยอด! มุมต่ำสุด ≈ ${f(need, 1)}° จาก 2T sin θ = W`, 2600); i++; setTimeout(show, 1500); } } }, '💡 แขวนโคม')); };
      show();
      return { update(dt) { if (snap) { S.lamp.position.y -= dt * 2; S.s1.visible = S.s2.visible = false; } else { S.s1.visible = S.s2.visible = true; } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนสมดุลต่อการเลื่อนที่', build: (c) => boss(c, [
    { q: 'เงื่อนไขของสมดุลต่อการเลื่อนที่คือ', a: ['ΣF = 0', 'ΣM = 0', 'v = 0 เท่านั้น', 'a ≠ 0'], ok: 0 },
    { q: 'คน 2 คนชักคะเย่อ ต่างคนออกแรง F เท่ากันที่ปลายเชือก เชือกนิ่ง แรงดึงในเชือกเท่าใด', a: ['F', '2F', '0', 'F/2'], ok: 0 },
    { q: 'วัตถุหนัก 50 N แขวนด้วยเชือกเส้นเดียวในแนวดิ่ง แรงดึงเชือกเท่าใด', a: ['50 N', '25 N', '100 N', '0 N'], ok: 0 },
    { q: 'แรง 3 แรงกระทำต่อจุดเดียวแล้วสมดุล ถ้ารู้แรงสองแรง หาแรงที่สามได้อย่างไร', a: ['เท่ากับแรงลัพธ์ของสองแรงแรก แต่ทิศตรงข้าม', 'บวกขนาดสองแรงแรก', 'เท่ากับแรงที่มากกว่า', 'เป็นศูนย์เสมอ'], ok: 0 },
    { q: 'แขวนมวล m ด้วยเชือก ขณะเชือกทำมุม θ กับแนวดิ่งและวัตถุหยุดพอดี (จุดปลายการแกว่ง) แรงดึงเชือกเท่าใด', a: ['mg cos θ', 'mg', 'mg sin θ', 'mg/cos θ'], ok: 0 },
  ]) },
] };

// ---------------- 4.4 สมดุลต่อการหมุน
const L4 = { title: 'สมดุลต่อการหมุน', stages: [
  { name: 'ไม้กระดกสมดุล', e5: 'เกม', goal: 'เกมไม้กระดก! ไม้กระดกยาว 4 m มีจุดหมุนตรงกลาง วางเพื่อนอีกคนให้ไม้สมดุล: โมเมนต์ทวนเข็ม = โมเมนต์ตามเข็ม (m₁g·d₁ = m₂g·d₂)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, toast } = c;
      frame([0, 0.5, 0], 2.6, 0.5); world.add(ground(c, 0x3f7a4a, 3));
      const piv = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 3), mat(0x64748b)); piv.position.y = 0.15; world.add(piv);
      const bar = new THREE.Group(); bar.position.y = 0.32; world.add(bar); const plank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.3), mat(0xd6b98c)); bar.add(plank);
      for (let d = -2; d <= 2; d += 0.5) { const t = label(`${Math.abs(d)}`, { size: 0.07, bg: null }); t.position.set(d * 0.5, 0.06, 0.2); bar.add(t); }
      const kid = (col) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.18, 4, 8), mat(col)); b.position.y = 0.17; g.add(b); bar.add(g); return g; };
      const R = [[40, 1.5, 30], [30, 2.0, 40], [50, 1.2, 40]]; let i = 0, tries = 0, pts = 0, d2 = 1, ang = 0, tgt = 0; const k1 = kid(0x3b82f6), k2 = kid(0xe23d5a);
      let l1 = null, l2 = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); const [m1, a, m2] = R[i]; tries = 0; tgt = 0.25;
        k1.position.x = -a * 0.5; k1.scale.setScalar(0.7 + m1 / 100); k2.scale.setScalar(0.7 + m2 / 100); k2.position.x = d2 * 0.5;
        if (l1) bar.remove(l1); if (l2) bar.remove(l2); l1 = label(`${m1} kg`, { size: 0.09 }); l1.position.set(-a * 0.5, 0.5, 0); bar.add(l1); l2 = label(`${m2} kg`, { size: 0.09 }); l2.position.set(d2 * 0.5, 0.5, 0); bar.add(l2);
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ด่าน ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `${m1} kg นั่งห่างจุดหมุน ${a} m`, `วางเด็ก ${m2} kg ทางขวาให้ไม้สมดุล`),
          slider(c, 'ระยะเด็กขวาจากจุดหมุน', { min: 0.2, max: 2.0, step: 0.05, val: d2, unit: 'm', dec: 2 }, (v) => { d2 = v; k2.position.x = v * 0.5; l2.position.x = v * 0.5; }),
          h('button', { class: 'btn pri big', onclick: () => { tries++; const M = m2 * d2 - m1 * a; tgt = clamp(-M * 0.01, -0.25, 0.25);
            if (Math.abs(M) <= 1.5) { tgt = 0; Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`สมดุล! ${m1} × ${a} = ${m2} × ${f(m1 * a / m2, 2)}`, 2600); i++; setTimeout(show, 1600); } else { Sound.bad(); toast(M > 0 ? 'ขวาหนักกว่า → เลื่อนเข้าใกล้จุดหมุน' : 'ซ้ายหนักกว่า → เลื่อนออกห่างจุดหมุน', 2200); } } }, '⚖️ ปล่อยไม้')); };
      show();
      return { update(dt) { ang += (tgt - ang) * Math.min(1, dt * 3); bar.rotation.z = ang; } };
    } },
  { name: 'โมเมนต์และแรงคู่ควบ', e5: 'ขั้นอธิบาย', goal: 'โมเมนต์ M = F × d (d = ระยะตั้งฉากจากแนวแรงถึงจุดหมุน) ลองขันน็อตด้วยประแจที่ยาวต่างกันและทิศแรงต่างกัน',
    build: (c) => labStage(c, { view: [[0.3, 0.2, 0], 2.0, 1.3], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), mat(0x94a3b8, { metalness: 0.6 })); bolt.position.y = 0.05; world.add(bolt);
        const wr = new THREE.Group(); wr.position.y = 0.1; world.add(wr); const hd = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.07), mat(0xe23d5a, { metalness: 0.4 })); wr.add(hd);
        const aF = arrow(c, 0x3b82f6, { text: 'F' }); world.add(aF);
        let L = 0.3, F = 20, th = 90, w = 0; const out = h('div', { class: 'card' });
        const upd = () => { hd.scale.x = L; hd.position.x = L / 2; const M = F * L * Math.sin(th * D2R); out.replaceChildren(h('b', {}, `M = F × d = ${F} × ${f(L * Math.sin(th * D2R), 2)} = ${f(M, 2)} N·m`)); w = M * 0.15; };
        upd();
        panel.append(slider(c, 'ความยาวประแจ', { min: 0.1, max: 0.6, step: 0.1, val: L, unit: 'm', dec: 1 }, (v) => { L = v; upd(); ran(); }), slider(c, 'แรง F', { min: 10, max: 50, step: 10, val: F, unit: 'N' }, (v) => { F = v; upd(); ran(); }), slider(c, 'มุมระหว่างแรงกับด้ามประแจ', { min: 0, max: 90, step: 15, val: th, unit: '°' }, (v) => { th = v; upd(); ran(); }), out);
        return { update(dt) { wr.rotation.y += w * dt; bolt.rotation.y = wr.rotation.y; const r = wr.rotation.y, q = r + th * D2R; aF.userData.set(V(c, Math.cos(r) * L, 0.12, -Math.sin(r) * L), V(c, Math.cos(q) * 0.3, 0, -Math.sin(q) * 0.3)); } };
      },
      quiz: [
        { q: 'ทำไมใช้ประแจด้ามยาวจึงขันน็อตได้ง่ายกว่า', a: ['ระยะตั้งฉากจากแนวแรงถึงจุดหมุนมากขึ้น โมเมนต์จึงมากขึ้นด้วยแรงเท่าเดิม', 'ประแจยาวหนักกว่า', 'แรงเสียดทานน้อยลง', 'น็อตหลวมเอง'], ok: 0 },
        { q: 'ออกแรง 20 N ตั้งฉากกับด้ามประแจยาว 0.25 m ได้โมเมนต์เท่าใด', a: ['5 N·m', '80 N·m', '0.0125 N·m', '20 N·m'], ok: 0 },
        { q: 'ออกแรงในแนวด้ามประแจ (มุม 0°) โมเมนต์เป็นเท่าใด', a: ['ศูนย์ เพราะแนวแรงผ่านจุดหมุน', 'มากที่สุด', 'เท่ากับ F', 'ไม่แน่นอน'], ok: 0 },
        { q: 'ชายสองคนหามคานสม่ำเสมอ วัตถุ 900 N แขวนตรงกลาง คนแรกห่างจุดแขวน 0.5 m รับ 600 N (ไม่คิดน้ำหนักคาน) คนที่สองห่างจุดแขวนเท่าใด', a: ['1.0 m', '0.5 m', '0.75 m', '0.25 m'], ok: 0, why: 'คนที่สองรับ 300 N · โมเมนต์รอบจุดแขวน 600 × 0.5 = 300 × d → d = 1.0 m' },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนสมดุลต่อการหมุน', build: (c) => boss(c, [
    { q: 'หลักของโมเมนต์ (สมดุลต่อการหมุน) คือ', a: ['ผลรวมโมเมนต์ทวนเข็มนาฬิกาเท่ากับผลรวมโมเมนต์ตามเข็มนาฬิกา', 'แรงซ้ายเท่ากับแรงขวา', 'มวลซ้ายเท่ากับมวลขวา', 'ระยะซ้ายเท่ากับระยะขวา'], ok: 0 },
    { q: 'เด็ก 30 kg นั่งห่างจุดหมุน 2 m เด็ก 40 kg ต้องนั่งห่างจุดหมุนอีกข้างเท่าใดจึงสมดุล', a: ['1.5 m', '2.7 m', '2 m', '1 m'], ok: 0 },
    { q: 'หน่วยของโมเมนต์คือ', a: ['N·m', 'N/m', 'J/s', 'kg·m/s'], ok: 0 },
    { q: 'เกณฑ์ในการแบ่งคานเป็นอันดับต่าง ๆ คือ', a: ['ตำแหน่งของจุดหมุน แรงพยายาม และแรงต้านทาน', 'ความยาวคาน', 'มวลของคาน', 'วัสดุของคาน'], ok: 0 },
    { q: 'แรงคู่ควบ 10 N ห่างกัน 0.3 m ให้โมเมนต์เท่าใด', a: ['3 N·m', '30 N·m', '20 N·m', '0 N·m'], ok: 0 },
  ]) },
] };

// ---------------- 4.5 เสถียรภาพของวัตถุ
const L5 = { title: 'เสถียรภาพของวัตถุ', stages: [
  { name: 'เอียงจนล้ม', e5: 'กิจกรรม 4.3', goal: 'ค่อย ๆ เอียงกล่อง วัตถุจะไม่ล้มตราบใดที่แนวดิ่งที่ลากผ่านศูนย์ถ่วงยังอยู่ในฐาน มุมวิกฤต tan θc = (ครึ่งความกว้างฐาน) / (ความสูงของศูนย์ถ่วง)',
    build: (c) => labStage(c, { view: [[0, 0.4, 0], 2.2, 0.5], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(ground(c, 0x334155, 2));
        const piv = new THREE.Group(); world.add(piv); const bx = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.3), mat(0x14b8a6, { transparent: true, opacity: 0.85 })); piv.add(bx);
        const cg = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), mat(0xe23d5a, { emissive: 0xaa0000 })); piv.add(cg);
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 2, 6), new THREE.MeshBasicMaterial({ color: 0xe23d5a })); world.add(line);
        let b = 0.4, hgt = 0.8, cgf = 0.5, th = 0, fall = 0; const out = h('div', { class: 'card' });
        const upd = () => { bx.scale.set(b, hgt, 1); bx.position.set(-b / 2, hgt / 2, 0); cg.position.set(-b / 2, hgt * cgf, 0.16); piv.position.set(b / 2, 0, 0); piv.rotation.z = th * D2R + fall;
          const w = cg.getWorldPosition(V(c, 0, 0, 0)); line.position.set(w.x, w.y - 1 + 0.001, 0.17); line.scale.y = 1;
          const crit = Math.atan((b / 2) / (hgt * cgf)) / D2R; const tips = th > crit;
          out.replaceChildren(h('div', {}, `มุมวิกฤต θc = ${f(crit, 1)}° · เอียงอยู่ ${th}°`), h('b', {}, tips ? '💥 แนวดิ่งผ่านศูนย์ถ่วงออกนอกฐาน → ล้ม!' : '✅ แนวดิ่งยังอยู่ในฐาน → ไม่ล้ม (กลับคืนเมื่อปล่อย)')); return tips; };
        upd();
        panel.append(slider(c, 'ความกว้างฐาน', { min: 0.2, max: 0.8, step: 0.1, val: b, unit: 'm', dec: 1 }, (v) => { b = v; fall = 0; upd(); ran(); }), slider(c, 'ความสูงกล่อง', { min: 0.4, max: 1.2, step: 0.1, val: hgt, unit: 'm', dec: 1 }, (v) => { hgt = v; fall = 0; upd(); }),
          slider(c, 'ตำแหน่งศูนย์ถ่วง (สัดส่วนความสูง)', { min: 0.2, max: 0.8, step: 0.1, val: cgf, dec: 1 }, (v) => { cgf = v; fall = 0; upd(); ran(); }), slider(c, 'มุมเอียง', { min: 0, max: 70, step: 1, val: 0, unit: '°' }, (v) => { th = v; fall = 0; if (upd()) { Sound.thud(0.3); } ran(); }), out);
        return { update(dt) { const crit = Math.atan((b / 2) / (hgt * cgf)) / D2R; if (th > crit && th * D2R + fall < Math.PI / 2) { fall += dt * 2; upd(); } } };
      },
      quiz: [
        { q: 'วัตถุลักษณะใดมีเสถียรภาพสูง ล้มยาก', a: ['ศูนย์ถ่วงต่ำ ฐานกว้าง', 'ศูนย์ถ่วงสูง ฐานแคบ', 'ศูนย์ถ่วงสูง ฐานกว้าง', 'ไม่ขึ้นกับศูนย์ถ่วง'], ok: 0 },
        { q: 'วัตถุจะล้มเมื่อใด', a: ['แนวดิ่งที่ผ่านศูนย์ถ่วงตกออกนอกฐาน', 'วัตถุหนักมาก', 'ฐานกว้างมาก', 'ศูนย์ถ่วงอยู่กลางฐาน'], ok: 0 },
        { q: 'รถบัสสองชั้นควรบรรทุกสัมภาระหนักไว้ที่ใด', a: ['ชั้นล่างหรือใต้ท้องรถ เพื่อให้ศูนย์ถ่วงต่ำ', 'บนหลังคา', 'ชั้นบน', 'ตรงไหนก็ได้'], ok: 0 },
        { q: 'กล่องกว้าง 10 cm สูง 50 cm ศูนย์กลางมวลอยู่กึ่งกลาง หนัก 80 N ออกแรง 20 N ในแนวราบที่ความสูงเท่าใด กล่องจึงเริ่มล้มพอดี', a: ['20 cm', '25 cm', '10 cm', '40 cm'], ok: 0, why: 'โมเมนต์รอบขอบฐาน 20 × h = 80 × 5 → h = 20 cm' },
      ] }) },
  { name: 'ออกแบบรถไม่คว่ำ', e5: 'เกม', goal: 'เกมวิศวกรรถ! ปรับความกว้างฐานล้อและความสูงศูนย์ถ่วงของรถให้ผ่านการทดสอบเอียงตามที่กำหนด โดยใช้ "งบ" ให้น้อยที่สุด (ฐานยิ่งกว้างยิ่งแพง)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.4, 0], 2.4, 0.6); const tilt = new THREE.Group(); world.add(tilt); const pl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.8), mat(0x64748b)); tilt.add(pl);
      const truck = new THREE.Group(); tilt.add(truck); const bodyM = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1, 0.5), mat(0xf59e0b)); truck.add(bodyM); const cgM = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat(0xe23d5a, { emissive: 0xaa0000 })); truck.add(cgM);
      const R = [25, 35, 45]; let i = 0, tries = 0, pts = 0, b = 0.6, hcg = 0.8, ang = 0, tgtAng = 0, fall = false;
      const ui = h('div'); body.replaceChildren(ui);
      const upd = () => { bodyM.scale.set(1, hcg * 1.6, 1); bodyM.position.set(0, hcg * 0.8 + 0.02, 0); truck.scale.x = b / 0.4; cgM.position.set(0, hcg + 0.02, 0.26); };
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; ang = 0; tgtAng = 0; fall = false; truck.rotation.z = 0; upd();
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `รถคันที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ต้องทนการเอียง ${R[i]}°`, 'ผ่านการทดสอบโดยฐานแคบที่สุด (คะแนนเต็มเมื่อมุมวิกฤตเกินกำหนดไม่เกิน 6°)'),
          slider(c, 'ความกว้างฐานล้อ', { min: 0.2, max: 1.0, step: 0.05, val: b, unit: 'm', dec: 2 }, (v) => { b = v; upd(); }), slider(c, 'ความสูงศูนย์ถ่วง', { min: 0.3, max: 1.0, step: 0.05, val: hcg, unit: 'm', dec: 2 }, (v) => { hcg = v; upd(); }),
          h('button', { class: 'btn pri big', onclick: () => { tries++; tgtAng = R[i] * D2R; const crit = Math.atan(b / 2 / hcg) / D2R;
            setTimeout(() => { if (crit < R[i]) { fall = true; Sound.bad(); toast(`คว่ำ! มุมวิกฤต ${f(crit, 1)}° น้อยกว่า ${R[i]}°`, 2400); setTimeout(() => { fall = false; truck.rotation.z = 0; tgtAng = 0; }, 1400); }
              else if (crit - R[i] > 6) { Sound.tap(); toast(`ผ่าน (มุมวิกฤต ${f(crit, 1)}°) แต่ฐานกว้างเกินจำเป็น ลองให้ประหยัดกว่านี้`, 2600); tgtAng = 0; }
              else { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`ผ่านแบบประหยัด! มุมวิกฤต ${f(crit, 1)}°`, 2400); tgtAng = 0; i++; setTimeout(show, 1600); } }, 900); } }, '🔄 ทดสอบเอียง')); };
      show();
      return { update(dt) { ang += (tgtAng - ang) * Math.min(1, dt * 3); tilt.rotation.z = ang; if (fall) truck.rotation.z = Math.max(-1.4, truck.rotation.z - dt * 2); } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนเสถียรภาพและทั้งหน่วยสมดุลกล', build: (c) => boss(c, [
    { q: 'ตุ๊กตาล้มลุกตั้งกลับได้เพราะอะไร', a: ['ศูนย์ถ่วงอยู่ต่ำมากที่ฐานโค้ง เมื่อเอียงจะเกิดโมเมนต์ดึงกลับ', 'ข้างในมีสปริง', 'ไม่มีน้ำหนัก', 'ศูนย์ถ่วงอยู่สูง'], ok: 0 },
    { q: 'คนยืนกางขากว้างจะล้มยากขึ้น เพราะ', a: ['ฐานกว้างขึ้น', 'ศูนย์ถ่วงสูงขึ้น', 'น้ำหนักลดลง', 'มวลเพิ่มขึ้น'], ok: 0 },
    { q: 'วัตถุที่มีศูนย์ถ่วงสูงและฐานแคบมีเสถียรภาพอย่างไร', a: ['ต่ำ ล้มง่าย', 'สูง ล้มยาก', 'ไม่ล้มเลย', 'ไม่เกี่ยวข้อง'], ok: 0 },
    { q: 'บันไดสม่ำเสมอหนัก W พาดกำแพงลื่น พื้นมี μs บันไดวางนิ่งได้ที่มุม θ กับพื้นน้อยที่สุดเท่าใด', a: ['tan⁻¹(1/2μ)', 'tan⁻¹(μ)', 'tan⁻¹(2μ)', 'tan⁻¹(1/μ)'], ok: 0 },
    { q: 'วัตถุอยู่ในสมดุลกลอย่างสมบูรณ์เมื่อ', a: ['ΣF = 0 และ ΣM = 0', 'ΣF = 0 อย่างเดียว', 'ΣM = 0 อย่างเดียว', 'วัตถุหนัก'], ok: 0 },
  ]) },
] };

export const LESSONS = [L1, L2, L3, L4, L5];
