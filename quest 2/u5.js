// หน่วยที่ 5 งานและพลังงาน — 8 บทเรียนตามแผนที่ 1–8
import { Sound } from './app.js';
import { anim, arrow, graph, slider, seg, card, mission, road, car, block, ball, ground, spring, particles, tasks, starsByTries, boss, labStage, f, clamp } from './kit.js';
const V = (c, x, y, z) => new c.THREE.Vector3(x, y, z);
const D2R = Math.PI / 180, g = 10;
// แถบพลังงาน 3 มิติ (Ek, Ep, รวม)
function bars(c, names, colors) {
  const { THREE, mat, label } = c; const gr = new THREE.Group();
  const bs = names.map((n, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), mat(colors[i], { emissive: colors[i], emissiveIntensity: 0.3 })); b.position.x = i * 0.24; gr.add(b); const l = label(n, { size: 0.08 }); l.position.set(i * 0.24, -0.08, 0.1); gr.add(l); return b; });
  gr.userData.set = (vals, max) => bs.forEach((b, i) => { const hh = Math.max(0.002, vals[i] / max) * 0.9; b.scale.y = hh; b.position.y = hh / 2; });
  return gr;
}

// ---------------- 5.1 งานเนื่องจากแรงคงตัว
const L1 = { title: 'งานเนื่องจากแรงคงตัว', stages: [
  { name: 'ลากกล่อง', e5: 'ขั้นสำรวจและค้นหา', goal: 'งาน W = F·s·cos θ เมื่อ θ เป็นมุมระหว่างแรงกับการกระจัด ลองลากกล่องด้วยมุมต่าง ๆ แล้วสังเกตว่างานเป็นบวก ศูนย์ หรือลบ',
    build: (c) => labStage(c, { view: [[0.6, 0.2, 0], 2.4, 0.7], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ world, panel, h, ran }) {
        world.add(road(c, { from: 0, to: 10, step: 2, scale: 0.15, width: 0.5 }));
        const bx = block(c, 0xe2a04a, 0.25, 0.18, 0.22); world.add(bx); const aF = arrow(c, 0x3b82f6, { text: 'F' }), aS = arrow(c, 0x22c55e, { text: 's' }); world.add(aF, aS);
        let F = 50, th = 0, x = 0, run = false; const out = h('div', { class: 'card' });
        const upd = () => { aF.userData.set(V(c, bx.position.x, 0.12, 0.15), V(c, Math.cos(th * D2R), Math.sin(th * D2R), 0).multiplyScalar(F * 0.008)); aS.userData.set(V(c, 0, 0.02, -0.3), V(c, x * 0.15, 0, 0));
          const W = F * x * Math.cos(th * D2R); out.replaceChildren(h('b', {}, `W = F s cos θ = ${F} × ${f(x, 1)} × cos ${th}° = ${f(W, 1)} J`), h('div', { class: 'mut' }, th < 90 ? 'แรงช่วยการเคลื่อนที่ → งานเป็นบวก' : th === 90 ? 'แรงตั้งฉากกับการกระจัด → งานเป็นศูนย์' : 'แรงต้านการเคลื่อนที่ → งานเป็นลบ')); };
        upd();
        panel.append(slider(c, 'แรง F', { min: 10, max: 100, step: 10, val: F, unit: 'N' }, (v) => { F = v; upd(); }), slider(c, 'มุมระหว่างแรงกับการกระจัด θ', { min: 0, max: 180, step: 30, val: th, unit: '°' }, (v) => { th = v; upd(); ran(); }),
          h('button', { class: 'btn pri big', onclick: () => { x = 0; run = true; } }, '▶ ให้กล่องเลื่อนไป 10 m'), out);
        return { update(dt) { if (!run) return; x = Math.min(10, x + dt * 4); bx.position.x = x * 0.15; upd(); if (x >= 10) run = false; } };
      },
      quiz: [
        { q: 'ลากกล่องด้วยแรง 40 N ทำมุม 60° กับแนวราบ กล่องเลื่อนไป 5 m งานของแรงนี้เท่าใด', a: ['100 J', '200 J', '173 J', '8 J'], ok: 0, why: '40 × 5 × cos 60° = 100 J' },
        { q: 'งานของแรงเสียดทานที่ต้านการเคลื่อนที่มีค่าเป็นอย่างไร', a: ['ลบ', 'บวก', 'ศูนย์เสมอ', 'ไม่มีความหมาย'], ok: 0 },
        { q: 'งานสามารถหาได้จากความสัมพันธ์ข้อใด', a: ['ผลคูณของแรงกับการกระจัดตามแนวแรง', 'ผลคูณของแรงกับมวล', 'ผลคูณของมวลกับการกระจัด', 'แรงหารด้วยเวลา'], ok: 0 },
        { q: 'งานมีหน่วยและเป็นปริมาณประเภทใด', a: ['จูล (J) เป็นสเกลาร์', 'นิวตัน เป็นเวกเตอร์', 'วัตต์ เป็นสเกลาร์', 'จูล เป็นเวกเตอร์'], ok: 0 },
      ] }) },
  { name: 'ใครทำงาน?', e5: 'เกม', goal: 'งานในทางฟิสิกส์เกิดเมื่อมีแรงกระทำและวัตถุมีการกระจัดในแนวของแรง แยกให้ถูกว่าสถานการณ์ใดเกิดงาน',
    build(c) {
      const { THREE, world, body, finish, frame, label, mat, runSort } = c;
      frame([0, 0.8, 0], 2.6, 0.3); const A = anim(); world.add(particles(c, 250, 8, 0xf5b400));
      const L = [new THREE.Mesh(new THREE.TorusKnotGeometry(0.22, 0.06, 80, 10), mat(0x22c55e)), new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 10, 40), mat(0xef4444))];
      L[0].position.set(-0.8, 0.6, 0); L[1].position.set(0.8, 0.6, 0); L.forEach((m) => world.add(m)); [['เกิดงาน', -0.8], ['ไม่เกิดงาน', 0.8]].forEach(([t, x]) => { const l = label(t, { size: 0.13 }); l.position.set(x, 1.05, 0); world.add(l); });
      let cd = null;
      runSort(c.body, [
        { t: 'ดันกล่องให้ไถลไปตามพื้นห้อง', c: 0 }, { t: 'แบกกระสอบเดินไปในแนวราบ (แรงยกตั้งฉากกับการเคลื่อนที่)', c: 1, why: 'แรงยกขึ้นตั้งฉากกับการกระจัดในแนวราบ งานของแรงนี้เป็นศูนย์' },
        { t: 'ผลักกำแพงจนเหนื่อยแต่กำแพงไม่ขยับ', c: 1, why: 'ไม่มีการกระจัด งานเป็นศูนย์' }, { t: 'ยกถังน้ำขึ้นจากพื้นไปวางบนโต๊ะ', c: 0 },
        { t: 'ถือกระเป๋ายืนรอรถเมล์นาน 10 นาที', c: 1, why: 'ไม่มีการกระจัด' }, { t: 'แรงโน้มถ่วงทำให้ผลมะม่วงหล่นจากต้น', c: 0 },
        { t: 'ขับรถขึ้นเขาจนถึงจุดชมวิว', c: 0 }, { t: 'ดาวเทียมโคจรเป็นวงกลม (แรงโน้มถ่วงตั้งฉากกับการเคลื่อนที่)', c: 1, why: 'แรงสู่ศูนย์กลางตั้งฉากกับความเร็วตลอด งานเป็นศูนย์' },
      ], ['⚡ เกิดงาน', '🚫 ไม่เกิดงาน'], { prompt: 'สถานการณ์นี้แรงที่กล่าวถึงทำงานหรือไม่',
        onShow(it) { if (cd) world.remove(cd); cd = label(it.t, { size: 0.12 }); cd.position.set(0, 1.5, 0); world.add(cd); },
        onPick(it, k) { A.add(0.4, (q) => L[k].scale.setScalar(1 + Math.sin(q * Math.PI) * 0.35)); },
        onEnd: (ok, n) => finish(ok >= 8 ? 3 : ok >= 6 ? 2 : 1, `ตอบถูก ${ok}/${n}`) });
      return { update(dt) { A.update(dt); L[0].rotation.y += dt; L[1].rotation.x += dt; } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนงานของแรงคงตัว', build: (c) => boss(c, [
    { q: 'ออกแรง 30 N ผลักก้อนหินแต่ก้อนหินไม่เคลื่อนที่ เกิดงานเท่าใด', a: ['0 J', '30 J', '3 J', '300 J'], ok: 0 },
    { q: 'ยกกล่องหนัก 20 N ขึ้นสูง 1.5 m ด้วยความเร็วคงตัว งานที่ทำเท่าใด', a: ['30 J', '13.3 J', '20 J', '0 J'], ok: 0 },
    { q: 'งานจะเป็นลบเมื่อ', a: ['แรงมีทิศตรงข้ามกับการกระจัด (θ > 90°)', 'แรงทิศเดียวกับการกระจัด', 'แรงตั้งฉากกับการกระจัด', 'ไม่มีแรง'], ok: 0 },
    { q: 'หาค่างานจากกราฟแรงกับตำแหน่งได้อย่างไร', a: ['พื้นที่ใต้กราฟ', 'ความชันของกราฟ', 'จุดตัดแกนตั้ง', 'ค่าสูงสุดของกราฟ'], ok: 0 },
    { q: '1 จูล เท่ากับข้อใด', a: ['1 N·m', '1 N/m', '1 kg·m/s', '1 W/s'], ok: 0 },
  ]) },
] };

// ---------------- 5.2 งานเนื่องจากแรงไม่คงตัว
const L2 = { title: 'งานเนื่องจากแรงไม่คงตัว', stages: [
  { name: 'ดึงสปริง', e5: 'ขั้นสำรวจและค้นหา', goal: 'แรงดึงสปริงไม่คงตัว F = kx งานที่ใช้ดึงหาจากพื้นที่ใต้กราฟ F–x ซึ่งเป็นรูปสามเหลี่ยม W = ½kx²',
    build: (c) => labStage(c, { view: [[0.2, 0.3, 0], 1.8, 0.5], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.5), mat(0x64748b)); wall.position.set(-0.6, 0.3, 0); world.add(wall);
        const sp = spring(c, 0xcbd5e1, 14, 0.05); sp.rotation.z = -Math.PI / 2; sp.position.set(-0.57, 0.25, 0); world.add(sp); const hd = block(c, 0x3b82f6, 0.08, 0.14, 0.14); world.add(hd);
        let k = 200, x = 0; const gr = graph(c, { xmax: 0.3, ymax: 120, xl: 'x (m)', yl: 'F (N)', hgt: 170 }); const out = h('div', { class: 'card' });
        const upd = () => { const L = 0.6 + x * 2; sp.userData.len(L); hd.position.set(-0.57 + L, 0.18, 0); const pts = [[0, 0], [x, k * x]]; gr.clear(); gr.set(0, pts); gr.area(0, '#f5b40055'); out.replaceChildren(h('b', {}, `F = kx = ${k} × ${f(x, 2)} = ${f(k * x, 1)} N`), h('div', {}, `งาน = พื้นที่สามเหลี่ยม = ½kx² = ${f(0.5 * k * x * x, 2)} J`)); };
        upd();
        panel.append(slider(c, 'ค่านิจสปริง k', { min: 100, max: 400, step: 50, val: k, unit: 'N/m' }, (v) => { k = v; upd(); }), slider(c, 'ระยะยืด x', { min: 0, max: 0.3, step: 0.02, val: 0, unit: 'm', dec: 2 }, (v) => { x = v; upd(); ran(); }), gr.el, out);
      },
      quiz: [
        { q: 'ดึงสปริง k = 200 N/m ให้ยืด 0.1 m ต้องทำงานเท่าใด', a: ['1 J', '20 J', '2 J', '10 J'], ok: 0, why: '½ × 200 × 0.1² = 1 J' },
        { q: 'ถ้าดึงสปริงให้ยืดเพิ่มเป็น 2 เท่า งานที่ทำเป็นกี่เท่า', a: ['4 เท่า', '2 เท่า', 'เท่าเดิม', '½ เท่า'], ok: 0 },
        { q: 'เหตุใดจึงหางานดึงสปริงด้วย F × x ตรง ๆ ไม่ได้', a: ['แรงไม่คงตัว เพิ่มขึ้นตามระยะยืด', 'สปริงไม่มีมวล', 'ระยะยืดเป็นลบ', 'งานเป็นเวกเตอร์'], ok: 0 },
      ] }) },
  { name: 'นักล่าพื้นที่ F–x', e5: 'เกม', goal: 'เกมนักล่าพื้นที่! หางานจากพื้นที่ใต้กราฟแรงกับตำแหน่ง 3 กราฟ พิมพ์คำตอบเป็นจูล',
    build(c) {
      const { world, body, finish, h, toast, frame } = c; frame([0, 0.6, 0], 2.6, 0.3); world.add(particles(c, 300, 8, 0xf5b400));
      const P = [[[0, 10], [4, 10]], [[0, 0], [2, 20], [5, 20]], [[0, 30], [3, 30], [6, 0]], [[0, 0], [4, 40]]].sort(() => Math.random() - 0.5).slice(0, 3);
      let i = 0, pts = 0, tries = 0; const ui = h('div'); body.replaceChildren(ui);
      const area = (p) => p.slice(1).reduce((a, q, k) => a + (q[0] - p[k][0]) * (q[1] + p[k][1]) / 2, 0);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); const p = P[i]; tries = 0; const gr = graph(c, { xmax: 6, ymax: 45, xl: 'x (m)', yl: 'F (N)', hgt: 190 }); gr.set(0, p); gr.area(0, '#f5b40044');
        const inp = h('input', { class: 'in', inputmode: 'decimal', placeholder: 'งาน (J)' });
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `กราฟ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), gr.el, h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { style: 'flex:1' }, inp), h('button', { class: 'btn pri', onclick: () => { const v = parseFloat(inp.value); if (isNaN(v)) return toast('พิมพ์ตัวเลข'); tries++; const A = area(p); if (Math.abs(v - A) < 0.05) { Sound.ok(); const s = starsByTries(tries); pts += s; c.addXP(s); toast(`ถูกต้อง! งาน = ${A} J`); i++; setTimeout(show, 900); } else { Sound.bad(); toast('ยังไม่ถูก แบ่งเป็นสี่เหลี่ยมและสามเหลี่ยมแล้วรวมกัน', 2400); } } }, 'ตรวจ'))); };
      show(); return {};
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนงานของแรงไม่คงตัว', build: (c) => boss(c, [
    { q: 'งานของแรงไม่คงตัวหาได้จาก', a: ['พื้นที่ใต้กราฟแรงกับตำแหน่ง', 'แรงสูงสุดคูณระยะทาง', 'ความชันของกราฟ F–x', 'แรงเฉลี่ยหารระยะทาง'], ok: 0 },
    { q: 'สปริงมีค่าคงตัว 400 N/m ถูกอัดเข้าไป 0.1 m งานที่ใช้อัดเท่าใด', a: ['2 J', '40 J', '4 J', '20 J'], ok: 0 },
    { q: 'กราฟ F–x เป็นเส้นตรงจาก (0, 0) ถึง (2 m, 30 N) งานเท่าใด', a: ['30 J', '60 J', '15 J', '45 J'], ok: 0 },
    { q: 'กฎของฮุกกล่าวว่า', a: ['แรงที่ใช้ดึงสปริงแปรผันตรงกับระยะยืด (ในขีดจำกัดสภาพยืดหยุ่น)', 'แรงแปรผกผันกับระยะยืด', 'สปริงยืดได้ไม่จำกัด', 'แรงคงตัวเสมอ'], ok: 0 },
    { q: 'หน่วยของค่านิจสปริง k คือ', a: ['N/m', 'N·m', 'J', 'm/N'], ok: 0 },
  ]) },
] };

// ---------------- 5.3 กำลัง
const L3 = { title: 'กำลัง', stages: [
  { name: 'วิ่งขึ้นบันได', e5: 'เกม', goal: 'เกมพลังขา! เลือกมวลตัวเอง แล้วแตะปุ่มรัว ๆ ให้ตัวละครวิ่งขึ้นบันไดสูง 3 m เร็วที่สุด กำลัง P = งาน/เวลา = mgh/t',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0.3, 0.6, 0], 2.4, 0.4);
      for (let i = 0; i < 10; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06 * (i + 1), 0.5), mat(i % 2 ? 0x94a3b8 : 0xcbd5e1)); st.position.set(-0.7 + i * 0.16, 0.03 * (i + 1), 0); world.add(st); }
      const man = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.15, 4, 8), mat(0xff7a1a)); world.add(man);
      let m = 60, step = 0, t0 = 0, done = false, best = 0, runs = 0; const info = h('div', { class: 'card' }, 'แตะปุ่มด้านล่างเพื่อก้าวขึ้น 10 ขั้น');
      const pos = () => man.position.set(-0.7 + Math.min(step, 9) * 0.16, 0.06 * Math.min(step, 10) + 0.12, 0);
      pos();
      const go = h('button', { class: 'btn pri big', style: 'min-height:90px;font-size:22px;touch-action:manipulation' }, '👟 ก้าว!');
      go.onclick = () => { if (done) { step = 0; done = false; pos(); info.textContent = 'แตะเพื่อเริ่มใหม่'; return; } if (step === 0) t0 = performance.now(); step++; Sound.tone(400 + step * 40, 0.05, 'triangle', 0.1); pos();
        if (step >= 10) { done = true; runs++; const t = (performance.now() - t0) / 1000, W = m * g * 3, P = W / t; best = Math.max(best, P); c.addXP(2); info.replaceChildren(h('div', {}, `งาน W = mgh = ${m} × 10 × 3 = ${W} J`), h('div', {}, `เวลา t = ${f(t, 2)} s`), h('b', {}, `กำลัง P = W/t = ${f(P, 0)} W ≈ ${f(P / 746, 2)} แรงม้า`)); go.textContent = '↺ วิ่งอีกครั้ง'; if (runs >= 2) fin.disabled = false; } else go.textContent = `👟 ก้าว! (${step}/10)`; };
      const fin = h('button', { class: 'btn ok big', disabled: true, style: 'margin-top:8px', onclick: () => finish(best > 800 ? 3 : best > 400 ? 2 : 1, `กำลังสูงสุดของเธอ ${f(best, 0)} W · 1 แรงม้า = 746 W`) }, 'วิ่งอย่างน้อย 2 ครั้งแล้วจบด่าน');
      body.replaceChildren(slider(c, 'มวลของฉัน', { min: 40, max: 80, step: 5, val: m, unit: 'kg' }, (v) => m = v), go, info, fin);
      return {};
    } },
  { name: 'เครนยกของ', e5: 'ขั้นอธิบาย', goal: 'มอเตอร์ยกของขึ้นด้วยความเร็วคงตัว กำลัง P = W/t = F·v (แรงยกเท่ากับน้ำหนัก mg) ปรับมวลและความเร็ว',
    build: (c) => labStage(c, { view: [[0, 0.9, 0], 2.6, 0.2], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const tw = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2, 0.1), mat(0xf59e0b)); tw.position.set(-0.6, 1, 0); world.add(tw); const jib = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.08), mat(0xf59e0b)); jib.position.set(-0.1, 2, 0); world.add(jib);
        const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 6), mat(0xffffff)); world.add(cab); const load = block(c, 0x64748b, 0.25, 0.2, 0.25); world.add(load); world.add(ground(c, 0x4b5563, 2));
        let m = 200, v = 0.5, y = 0, run = false; const out = h('div', { class: 'card' });
        const upd = () => { load.position.set(0.4, y, 0); cab.position.set(0.4, (2 + y + 0.2) / 2, 0); cab.scale.y = 2 - y - 0.2; out.replaceChildren(h('b', {}, `P = Fv = mgv = ${m} × 10 × ${v} = ${f(m * g * v, 0)} W`), h('div', { class: 'mut' }, `ยกสูง 1.5 m ใช้เวลา ${f(1.5 / v, 1)} s · งาน = ${m * g * 1.5} J`)); };
        upd();
        panel.append(slider(c, 'มวลของ', { min: 100, max: 500, step: 50, val: m, unit: 'kg' }, (val) => { m = val; upd(); }), slider(c, 'ความเร็วยก', { min: 0.25, max: 1.5, step: 0.25, val: v, unit: 'm/s', dec: 2 }, (val) => { v = val; upd(); }),
          h('button', { class: 'btn pri big', onclick: () => { y = 0; run = true; ran(); } }, '▶ ยก'), out);
        return { update(dt) { if (!run) return; y = Math.min(1.5, y + v * dt * 0.6); upd(); if (y >= 1.5) run = false; } };
      },
      quiz: [
        { q: 'นักกีฬาหนัก 600 N ไต่เชือกขึ้นสูง 4 m ในเวลา 12 s กำลังเฉลี่ยเท่าใด', a: ['200 W', '2,400 W', '50 W', '7,200 W'], ok: 0 },
        { q: 'รถถูกดันด้วยแรง 100 N เคลื่อนที่ด้วยอัตราเร็วคงตัว 3 m/s กำลังเท่าใด', a: ['300 W', '33 W', '103 W', '30 W'], ok: 0 },
        { q: 'ข้อใดกล่าวถึงกำลังไม่ถูกต้อง', a: ['กำลังไม่เกี่ยวข้องกับความเร็ว', 'กำลังมีหน่วยจูลต่อวินาที', 'กำลังคืองานที่ทำได้ในหนึ่งหน่วยเวลา', 'กำลังของเครื่องยนต์มักบอกเป็นแรงม้า'], ok: 0 },
        { q: '1 แรงม้า เท่ากับกี่วัตต์', a: ['746 W', '100 W', '1,000 W', '74.6 W'], ok: 0 },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนกำลัง', build: (c) => boss(c, [
    { q: 'กำลังคือข้อใด', a: ['งานที่ทำได้ในหนึ่งหน่วยเวลา', 'แรงคูณเวลา', 'พลังงานทั้งหมด', 'แรงหารด้วยระยะทาง'], ok: 0 },
    { q: 'หน่วยของกำลังคือ', a: ['วัตต์ (W) หรือ J/s', 'จูล (J)', 'นิวตัน (N)', 'N·s'], ok: 0 },
    { q: 'ยกของ 50 kg ขึ้นสูง 2 m ใน 5 s กำลังเท่าใด (g = 10 m/s²)', a: ['200 W', '1,000 W', '500 W', '20 W'], ok: 0 },
    { q: 'สองคนทำงานเท่ากัน คนที่ใช้เวลาน้อยกว่าจะ', a: ['มีกำลังมากกว่า', 'มีกำลังน้อยกว่า', 'มีกำลังเท่ากัน', 'ทำงานมากกว่า'], ok: 0 },
    { q: 'เครื่องยนต์ให้แรงขับ 2,000 N รถวิ่งด้วยความเร็วคงตัว 25 m/s กำลังของเครื่องยนต์เท่าใด', a: ['50,000 W', '80 W', '2,025 W', '500 W'], ok: 0 },
  ]) },
] };

// ---------------- 5.4 พลังงานจลน์
const L4 = { title: 'พลังงานจลน์', stages: [
  { name: 'งานกับพลังงานจลน์', e5: 'กิจกรรม 5.1', goal: 'ออกแรงคงตัวดันรถบนรางลื่นเป็นระยะ s งานของแรงลัพธ์ W = Fs เท่ากับพลังงานจลน์ที่เปลี่ยนไป ½mv² − ½mu² (ทฤษฎีบทงาน–พลังงานจลน์)',
    build: (c) => labStage(c, { view: [[0.6, 0.2, 0], 2.4, 0.7], minRuns: 3, ready: 'ได้ข้อมูลแล้ว → วิเคราะห์',
      setup({ world, panel, h, ran }) {
        world.add(road(c, { from: 0, to: 4, step: 0.5, scale: 0.4, width: 0.4 })); const cr = car(c, 0x14b8a6, 0.9); world.add(cr); const aF = arrow(c, 0x3b82f6, { text: 'F' }); world.add(aF);
        let F = 4, m = 2, s = 1, x = 0, v = 0, run = false; const rows = []; const tb = h('div');
        const draw = () => tb.replaceChildren(h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'F (N)'), h('th', {}, 's (m)'), h('th', {}, 'W = Fs (J)'), h('th', {}, 'v (m/s)'), h('th', {}, '½mv² (J)')), ...rows.map((r) => h('tr', {}, h('td', {}, r.F), h('td', {}, r.s), h('td', {}, f(r.F * r.s, 1)), h('td', {}, f(r.v, 2)), h('td', {}, f(0.5 * m * r.v * r.v, 1))))));
        panel.append(slider(c, 'แรง F', { min: 2, max: 8, step: 2, val: F, unit: 'N' }, (val) => F = val), slider(c, 'ระยะที่ออกแรง s', { min: 0.5, max: 2, step: 0.5, val: s, unit: 'm', dec: 1 }, (val) => s = val),
          h('p', { class: 'mut' }, 'รถมวล 2 kg เริ่มจากหยุดนิ่ง'), h('button', { class: 'btn pri big', onclick: () => { x = 0; v = 0; run = true; } }, '▶ ดันรถ'), tb);
        return { update(dt) { if (!run) return; const a = x < s ? F / m : 0; v += a * dt * 0.7; x += v * dt * 0.7; cr.position.x = x * 0.4; aF.visible = x < s; aF.userData.set(V(c, cr.position.x - 0.35, 0.1, 0), V(c, 0.2, 0, 0)); if (x >= 4) { run = false; rows.push({ F, s, v: Math.sqrt(2 * F * s / m) }); draw(); ran(); } } };
      },
      quiz: [
        { q: 'จากตาราง งานของแรง Fs เทียบกับ ½mv² เป็นอย่างไร', a: ['เท่ากัน', 'Fs มากกว่าเสมอ', '½mv² มากกว่าเสมอ', 'ไม่สัมพันธ์กัน'], ok: 0 },
        { q: 'พลังงานจลน์ของลูกปืนมวล 0.01 kg ความเร็ว 400 m/s เท่าใด', a: ['800 J', '4 J', '1,600 J', '2 J'], ok: 0, why: '½ × 0.01 × 400² = 800 J' },
        { q: 'ถ้าความเร็วเพิ่มเป็น 3 เท่า พลังงานจลน์เป็นกี่เท่า', a: ['9 เท่า', '3 เท่า', '6 เท่า', '1.5 เท่า'], ok: 0 },
        { q: 'ทฤษฎีบทงาน–พลังงานจลน์กล่าวว่า', a: ['งานของแรงลัพธ์เท่ากับพลังงานจลน์ที่เปลี่ยนไป', 'งานเท่ากับพลังงานศักย์', 'พลังงานจลน์คงตัวเสมอ', 'งานเท่ากับกำลัง'], ok: 0 },
      ] }) },
  { name: 'ระยะเบรกกับความเร็ว', e5: 'เกม', goal: 'เกมนักสืบอุบัติเหตุ! แรงเบรกทำงานลบเท่ากับพลังงานจลน์ของรถ Fs = ½mv² ระยะเบรกจึงแปรผันตรงกับ v² ทายระยะเบรกก่อนดูผล',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast, shuffle } = c;
      frame([1.2, 0, 0], 3.0, 1.0); const S = 0.03; world.add(road(c, { from: 0, to: 80, step: 10, scale: S, width: 0.45 })); const cr = car(c, 0xe23d5a, 0.9); world.add(cr);
      const Q = shuffle([[2, 4], [3, 9], [0.5, 0.25], [1.5, 2.25]]).slice(0, 3); let i = 0, ok = 0, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(ok === 3 ? 3 : ok === 2 ? 2 : 1, `ทายถูก ${ok}/3`); const [k, ans] = Q[i]; cr.position.x = 0;
        const opts = shuffle([ans, k, k * 2, ans * 2].filter((v, j, a) => a.indexOf(v) === j)).slice(0, 4); if (!opts.includes(ans)) opts[0] = ans;
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `คดีที่ ${i + 1}/3`), h('span', { class: 'chip' }, `ถูก ${ok}`)), mission(c, 'ระยะเบรกเปลี่ยนเป็นกี่เท่า?', `ที่ 36 km/h (10 m/s) รถเบรกหยุดในระยะ 8 m ถ้าขับเร็วขึ้นเป็น ${k} เท่า (แรงเบรกเท่าเดิม) ระยะเบรกเป็นกี่เท่า`),
          ...opts.map((o) => h('button', { class: 'opt', onclick: () => { if (run) return; const r = o === ans; if (r) { ok++; c.addXP(2); Sound.ok(); } else Sound.bad(); run = { v: 10 * k, d: 8 * ans, t: 0, r, ans }; } }, `${o} เท่า`))); };
      show();
      return { update(dt) { if (!run) return; const a = 100 / 16; run.t += dt * 1.5; const T = run.v / a, t = Math.min(T, run.t); cr.position.x = (run.v * t - 0.5 * a * t * t) * S;
        if (run.t >= T) { const r = run; run = null; toast(`${r.r ? 'ถูก!' : 'ยังไม่ถูก'} ระยะเบรก = ${f(r.d, 1)} m (${r.ans} เท่า) เพราะ s ∝ v²`, 3000); i++; setTimeout(show, 1800); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนพลังงานจลน์', build: (c) => boss(c, [
    { q: 'พลังงานจลน์คำนวณจากสมการใด', a: ['Ek = ½mv²', 'Ek = mgh', 'Ek = ½kx²', 'Ek = mv'], ok: 0 },
    { q: 'รถมวล 1,000 kg วิ่งด้วยความเร็ว 20 m/s มีพลังงานจลน์เท่าใด', a: ['200,000 J', '20,000 J', '10,000 J', '400,000 J'], ok: 0 },
    { q: 'วัตถุมวล 2 kg ความเร็วเพิ่มจาก 3 m/s เป็น 5 m/s งานของแรงลัพธ์เท่าใด', a: ['16 J', '4 J', '25 J', '8 J'], ok: 0, why: '½(2)(25 − 9) = 16 J' },
    { q: 'พลังงานจลน์เป็นปริมาณประเภทใด', a: ['สเกลาร์ ไม่ติดลบ', 'เวกเตอร์', 'สเกลาร์ ติดลบได้', 'ไม่มีหน่วย'], ok: 0 },
    { q: 'วัตถุสองก้อนความเร็วเท่ากัน ก้อนที่มวลมากกว่า 2 เท่ามีพลังงานจลน์', a: ['มากกว่า 2 เท่า', 'มากกว่า 4 เท่า', 'เท่ากัน', 'น้อยกว่า'], ok: 0 },
  ]) },
] };

// ---------------- 5.5 พลังงานศักย์โน้มถ่วง
const L5 = { title: 'พลังงานศักย์โน้มถ่วง', stages: [
  { name: 'สามเส้นทาง', e5: 'กิจกรรม 5.2', goal: 'ปล่อยลูกบอล 3 ลูกจากความสูงเท่ากันลงทาง 3 แบบ (ตกตรง ทางลาดตรง ทางโค้ง) ไม่คิดแรงเสียดทาน งานของแรงโน้มถ่วงไม่ขึ้นกับเส้นทาง ความเร็วที่พื้นจึงเท่ากัน',
    build: (c) => labStage(c, { view: [[0, 0.6, 0], 2.6, 0.4], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        world.add(ground(c, 0x334155, 2.5)); const H = 1.2;
        const curve = (t) => V(c, -0.2 + t * 1.2, H * (1 - Math.sin(t * Math.PI / 2)) ** 1.6, 0.5);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => curve(i / 29))), 60, 0.02, 6), mat(0xe23d5a)); world.add(tube);
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(1.2, H), 0.03, 0.12), mat(0x22c55e)); ramp.position.set(0.4, H / 2, 0); ramp.rotation.z = -Math.atan2(H, 1.2); world.add(ramp);
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.04, H, 0.04), mat(0x3b82f6)); pole.position.set(-0.3, H / 2, -0.5); world.add(pole);
        const bA = ball(c, 0x3b82f6, 0.05), bB = ball(c, 0x22c55e, 0.05), bC = ball(c, 0xe23d5a, 0.05); world.add(bA, bB, bC);
        let m = 1, t = -1; const out = h('div', { class: 'card' });
        const reset = () => { bA.position.set(-0.2, H + 0.05, -0.5); bB.position.set(-0.2, H + 0.05, 0); bC.position.copy(curve(0)).setY(H + 0.05); };
        reset();
        panel.append(slider(c, 'มวลลูกบอล', { min: 0.5, max: 3, step: 0.5, val: m, unit: 'kg', dec: 1 }, (v) => m = v), h('button', { class: 'btn pri big', onclick: () => { reset(); t = 0; ran(); } }, '▶ ปล่อยพร้อมกัน'), out);
        const vEnd = Math.sqrt(2 * 9.8 * 3);
        return { update(dt) { if (t < 0) return; t += dt * 0.6; const k = Math.min(1, t);
          bA.position.y = Math.max(0.05, H + 0.05 - (H) * k * k); bB.position.set(-0.2 + 1.2 * k * k, H + 0.05 - H * k * k, 0); bC.position.copy(curve(Math.min(1, k * 1.15) ** 0.7)).add(V(c, 0, 0.05, 0));
          if (k >= 1) { t = -1; out.replaceChildren(h('b', {}, 'ความเร็วที่พื้นเท่ากันทุกเส้นทาง'), h('div', {}, `(สูงจริง 3 m) v = √(2gh) = ${f(vEnd, 2)} m/s · Ep ที่จุดปล่อย = mgh = ${m} × 9.8 × 3 = ${f(m * 9.8 * 3, 1)} J`), h('div', { class: 'mut' }, 'เวลาที่ใช้ต่างกันได้ แต่ความเร็วสุดท้ายเท่ากัน')); } } };
      },
      quiz: [
        { q: 'ปล่อยลูกบอลจากความสูงเท่ากันลงทางลาดลื่นที่ชันต่างกัน ความเร็วที่ปลายทางเป็นอย่างไร', a: ['เท่ากัน', 'ทางชันเร็วกว่า', 'ทางลาดน้อยเร็วกว่า', 'ขึ้นกับมวล'], ok: 0 },
        { q: 'แรงโน้มถ่วงเป็นแรงอนุรักษ์ หมายความว่า', a: ['งานของแรงไม่ขึ้นกับเส้นทาง ขึ้นกับตำแหน่งเริ่มและสุดท้าย', 'แรงมีค่าเป็นศูนย์', 'ไม่ทำงาน', 'ขึ้นกับความเร็ว'], ok: 0 },
        { q: 'ส้มโอมวล 1.5 kg อยู่สูงจากพื้น 2 m มีพลังงานศักย์โน้มถ่วงเท่าใด (g = 10 m/s²)', a: ['30 J', '3 J', '15 J', '20 J'], ok: 0 },
      ] }) },
  { name: 'ระดับอ้างอิง', e5: 'ขั้นอธิบาย', goal: 'พลังงานศักย์โน้มถ่วง Ep = mgh ขึ้นกับระดับอ้างอิงที่เลือก (h = 0) ลองเลือกระดับอ้างอิงต่าง ๆ ของกล่อง 2 kg บนชั้นวาง',
    build: (c) => labStage(c, { view: [[0, 0.9, 0], 2.6, 0.2], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const lv = [['พื้นห้อง', 0], ['พื้นโต๊ะ (0.8 m)', 0.8], ['ห้องใต้ดิน (−2 m)', -2]];
        const pit = new THREE.Mesh(new THREE.BoxGeometry(2, 0.02, 1), mat(0x334155)); world.add(pit);
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.4), mat(0xd6b98c)); shelf.position.set(0, 1.5 * 0.7, 0); world.add(shelf);
        const bx = block(c, 0xf5b400, 0.2, 0.18, 0.2); bx.position.set(0, 1.5 * 0.7 + 0.02, 0); world.add(bx);
        const ref = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.01, 1.1), new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.35 })); world.add(ref);
        const out = h('div', { class: 'card' });
        const set = (y0) => { ref.position.y = y0 * 0.7; const hh = 1.5 - y0; out.replaceChildren(h('b', {}, `h = ${f(hh, 1)} m → Ep = mgh = 2 × 10 × ${f(hh, 1)} = ${f(20 * hh, 0)} J`), h('div', { class: 'mut' }, 'กล่องอยู่บนชั้นสูงจากพื้นห้อง 1.5 m')); };
        set(0);
        panel.append(seg(c, lv.map(([t, y]) => [y, t]), 0, (y) => { set(y); ran(); }), out);
      },
      quiz: [
        { q: 'กล่อง 2 kg บนชั้นสูง 1.5 m ใช้พื้นห้องเป็นระดับอ้างอิง Ep เท่าใด (g = 10 m/s²)', a: ['30 J', '3 J', '15 J', '20 J'], ok: 0 },
        { q: 'ถ้าใช้ระดับอ้างอิงที่สูงกว่าวัตถุ พลังงานศักย์โน้มถ่วงของวัตถุจะ', a: ['ติดลบ', 'เป็นบวกเสมอ', 'เป็นศูนย์', 'ไม่มีค่า'], ok: 0 },
        { q: 'วัตถุมวล 10 kg ปล่อยจากสูง 15 m ลงบ่อลึก 5 m ขณะกระทบก้นบ่อมีพลังงานจลน์เท่าใด (g = 10 m/s²)', a: ['2,000 J', '1,500 J', '500 J', '1,000 J'], ok: 0, why: 'ตกลงทั้งหมด 20 m → Ek = mgh = 10 × 10 × 20' },
      ] }) },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนพลังงานศักย์โน้มถ่วง', build: (c) => boss(c, [
    { q: 'ข้อใดมีพลังงานศักย์โน้มถ่วงมากที่สุด (เทียบพื้น)', a: ['มวล 70 kg สูง 20 m', 'มวล 60 kg สูง 20 m', 'มวล 80 kg สูง 15 m', 'มวล 100 kg สูง 10 m'], ok: 0, why: 'mgh: 70×20 = 1400 มากที่สุด' },
    { q: 'การเปลี่ยนแปลงพลังงานศักย์โน้มถ่วงเกี่ยวข้องกับสิ่งใดมากที่สุด', a: ['ตำแหน่ง (ความสูง) ของวัตถุ', 'ความเร็ว', 'อุณหภูมิ', 'เวลา'], ok: 0 },
    { q: 'งานที่ใช้ยกวัตถุ 5 kg ขึ้นช้า ๆ สูง 3 m เท่ากับข้อใด', a: ['พลังงานศักย์ที่เพิ่มขึ้น 150 J', 'พลังงานจลน์ 150 J', '15 J', '0 J'], ok: 0 },
    { q: 'งานของแรงอนุรักษ์สัมพันธ์กับพลังงานศักย์อย่างไร', a: ['W = −(Ep,f − Ep,i)', 'W = Ep', 'W = ½mv²', 'ไม่สัมพันธ์'], ok: 0 },
    { q: 'หน่วยของพลังงานศักย์โน้มถ่วงคือ', a: ['จูล', 'วัตต์', 'นิวตัน', 'kg·m'], ok: 0 },
  ]) },
] };

// ---------------- 5.6 พลังงานศักย์ยืดหยุ่น
const L6 = { title: 'พลังงานศักย์ยืดหยุ่น', stages: [
  { name: 'แขวนมวลกับสปริง', e5: 'กิจกรรม 5.3', goal: 'แขวนมวลหลายค่ากับสปริง วัดระยะยืด แล้วเขียนกราฟแรงกับระยะยืด ความชันคือค่านิจสปริง k (กฎของฮุก F = kx)',
    build: (c) => labStage(c, { view: [[0, 0.8, 0], 2.2, 0.1], minRuns: 4, ready: 'วัดครบ 4 ค่า → วิเคราะห์',
      setup({ THREE, world, panel, h, mat, ran }) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.2), mat(0x64748b)); st.position.y = 1.7; world.add(st);
        const sp = spring(c, 0xcbd5e1, 14, 0.05); sp.rotation.x = Math.PI; sp.position.y = 1.68; world.add(sp); const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), mat(0x334155, { metalness: 0.6 })); world.add(wt);
        const rul = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.4, 0.01), mat(0xffe066)); rul.position.set(0.25, 1.0, 0); world.add(rul);
        const k = 50, rows = []; let m = 0.1; const tb = h('div'); const gr = graph(c, { xmax: 0.12, ymax: 6, xl: 'x (m)', yl: 'F (N)', hgt: 160, series: [{ color: '#f5b400' }] });
        const set = () => { const x = m * 10 / k; sp.userData.len(0.4 + x * 4); wt.position.y = 1.68 - (0.4 + x * 4) - 0.04; };
        set();
        const draw = () => { tb.replaceChildren(h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'm (kg)'), h('th', {}, 'F = mg (N)'), h('th', {}, 'x (cm)')), ...rows.map((r) => h('tr', {}, h('td', {}, r.m), h('td', {}, f(r.F, 1)), h('td', {}, f(r.x * 100, 1)))))); gr.set(0, [[0, 0], ...rows.map((r) => [r.x, r.F])].sort((a, b) => a[0] - b[0])); };
        panel.append(slider(c, 'มวลที่แขวน', { min: 0.1, max: 0.5, step: 0.1, val: m, unit: 'kg', dec: 1 }, (v) => { m = v; set(); }), h('button', { class: 'btn pri big', onclick: () => { if (rows.find((r) => r.m === m)) return c.toast('มวลนี้วัดแล้ว'); const x = m * 10 / k * (1 + (Math.random() - 0.5) * 0.03); rows.push({ m, F: m * 10, x }); rows.sort((a, b) => a.m - b.m); draw(); Sound.coin(); ran(); } }, '📏 วัดระยะยืด'), tb, gr.el);
      },
      quiz: [
        { q: 'จากกราฟ ค่านิจสปริง k ประมาณเท่าใด', a: ['50 N/m', '5 N/m', '500 N/m', '0.02 N/m'], ok: 0, why: 'ความชัน = F/x เช่น 5 N / 0.10 m = 50 N/m' },
        { q: 'พลังงานศักย์ยืดหยุ่นของสปริง k = 50 N/m ที่ยืด 0.1 m เท่าใด', a: ['0.25 J', '2.5 J', '5 J', '0.5 J'], ok: 0 },
        { q: 'ยางรัดถุงขนมที่ถูกยืดสะสมพลังงานรูปใด', a: ['พลังงานศักย์ยืดหยุ่น', 'พลังงานจลน์', 'พลังงานเคมี', 'พลังงานศักย์โน้มถ่วง'], ok: 0 },
      ] }) },
  { name: 'สปริงดีดถึงเป้า', e5: 'เกม', goal: 'เกมสปริงดีด! อัดสปริง (k = 400 N/m) แล้วดีดลูกบอล 0.25 kg บนรางลื่นให้ขึ้นเนินไปหยุดที่ธงพอดี ½kx² = mgh (g = 10 m/s²)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, label, toast } = c;
      frame([0.4, 0.4, 0], 2.6, 0.5);
      const hill = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.02, 0.2), mat(0x94a3b8)); hill.rotation.z = 0.35; hill.position.set(0.8, 0.34, 0); world.add(hill);
      const flat = new THREE.Mesh(new THREE.BoxGeometry(1, 0.02, 0.2), mat(0x94a3b8)); flat.position.set(-0.6, 0, 0); world.add(flat);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.3), mat(0x475569)); wall.position.set(-1.1, 0.15, 0); world.add(wall);
      const sp = spring(c, 0xe2e8f0, 10, 0.04); sp.rotation.z = -Math.PI / 2; sp.position.set(-1.08, 0.06, 0); world.add(sp); const b = ball(c, 0xff7a1a, 0.05); world.add(b);
      const flag = new THREE.Group(); const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.25, 6), mat(0xffffff)); fp.position.y = 0.12; flag.add(fp); const fl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.005), mat(0xe23d5a)); fl.position.set(0.05, 0.22, 0); flag.add(fl); world.add(flag);
      const S = 0.25, HS = [0.5, 0.8, 0.3]; let i = 0, tries = 0, pts = 0, xC = 0.05, run = null, hl = null; const ui = h('div'); body.replaceChildren(ui);
      const onHill = (hgt) => { const s = hgt * S / Math.sin(0.35); return V(c, -0.15 + s * Math.cos(0.35), 0.05 + hgt * S, 0); };
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; const H = HS[i]; flag.position.copy(onHill(H)).setY(H * S); if (hl) world.remove(hl); hl = label(`${H} m`, { size: 0.09 }); hl.position.copy(flag.position).add(V(c, 0, 0.35, 0)); world.add(hl);
        const sl = slider(c, 'ระยะอัดสปริง x', { min: 0.02, max: 0.2, step: 0.005, val: xC, unit: 'm', dec: 3 }, (v) => { xC = v; sp.userData.len(0.4 - v * 1.5); b.position.set(-1.08 + (0.4 - v * 1.5) + 0.05, 0.06, 0); });
        sp.userData.len(0.4 - xC * 1.5); b.position.set(-1.08 + (0.4 - xC * 1.5) + 0.05, 0.06, 0);
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ธงที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ธงสูง ${H} m`, 'อัดสปริงให้ลูกบอลขึ้นไปหยุดที่ธง (คลาดได้ ±0.03 m)'), sl, h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; const top = 0.5 * 400 * xC * xC / (0.25 * 10); run = { top, H, t: 0 }; Sound.whoosh(); } }, '🚀 ดีด!')); };
      show();
      return { update(dt) { if (!run) return; run.t += dt; const k = Math.min(1, run.t / 1.2); const hh = run.top * Math.sin(k * Math.PI / 2); b.position.copy(hh > 0.001 ? onHill(Math.min(hh, 3)) : V(c, -0.5 + k, 0.06, 0));
        if (run.t > 1.6) { const r = run; run = null; if (Math.abs(r.top - r.H) <= 0.03) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`ถึงธงพอดี! x = √(2mgh/k) = ${f(Math.sqrt(2 * 0.25 * 10 * r.H / 400), 3)} m`, 2800); i++; setTimeout(show, 1500); } else toast(`ขึ้นไปได้ ${f(r.top, 2)} m ${r.top > r.H ? 'สูงเกิน → อัดน้อยลง' : 'ไม่ถึง → อัดมากขึ้น'}`, 2400); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนพลังงานศักย์ยืดหยุ่น', build: (c) => boss(c, [
    { q: 'พลังงานศักย์ยืดหยุ่นคำนวณจาก', a: ['Ep = ½kx²', 'Ep = kx', 'Ep = mgh', 'Ep = ½mv²'], ok: 0 },
    { q: 'สปริง k = 400 N/m อัดเข้า 0.10 m ดีดวัตถุ 0.25 kg บนพื้นลื่น อัตราเร็วเมื่อหลุดจากสปริงเท่าใด', a: ['4 m/s', '2 m/s', '8 m/s', '16 m/s'], ok: 0, why: '½kx² = ½mv² → v = x√(k/m) = 0.1 × 40 = 4 m/s' },
    { q: 'ความชันของกราฟแรงกับระยะยืดของสปริงคือ', a: ['ค่านิจสปริง k', 'พลังงาน', 'มวล', 'ความเร่ง'], ok: 0 },
    { q: 'สปริงสองตัว ตัวที่ k มากกว่าจะ', a: ['แข็งกว่า ยืดได้ยากกว่า', 'อ่อนกว่า', 'ยืดง่ายกว่า', 'ไม่มีพลังงาน'], ok: 0 },
    { q: 'อัดสปริงเพิ่มขึ้นเป็น 2 เท่า พลังงานศักย์ยืดหยุ่นเป็นกี่เท่า', a: ['4 เท่า', '2 เท่า', '8 เท่า', 'เท่าเดิม'], ok: 0 },
  ]) },
] };

// ---------------- 5.7 การอนุรักษ์พลังงานกล
const L7 = { title: 'การอนุรักษ์พลังงานกล', stages: [
  { name: 'ลานสเก็ต', e5: 'ขั้นสำรวจและค้นหา', goal: 'นักสเก็ตบอร์ดเล่นในราง U ถ้าไม่มีแรงเสียดทาน พลังงานกล (Ek + Ep) คงตัว พลังงานศักย์เปลี่ยนเป็นพลังงานจลน์และกลับไปมา ลองเปิดแรงเสียดทานเทียบกัน',
    build: (c) => labStage(c, { view: [[0, 0.6, 0], 2.8, 0.4], minRuns: 2, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, ran }) {
        const yOf = (x) => 0.9 * x * x; const pts = []; for (let x = -1.2; x <= 1.2; x += 0.05) pts.push(V(c, x, yOf(x), 0));
        world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.025, 6), mat(0x94a3b8)));
        const sk = new THREE.Group(); const bd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.06), mat(0x111827)); sk.add(bd); const pp = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.12, 4, 8), mat(0xff7a1a)); pp.position.y = 0.11; sk.add(pp); world.add(sk);
        const B = bars(c, ['Ek', 'Ep', 'รวม'], [0xef4444, 0x3b82f6, 0x22c55e]); B.position.set(1.3, 0.2, 0); world.add(B);
        let x0 = -1.0, x = x0, dir = 1, fr = false, E = 0, E0 = 0; const m = 50; const out = h('div', { class: 'card' });
        const hOf = (xx) => 2 * yOf(xx); // ความสูงจริง (m)
        const start = () => { x = x0; dir = 1; E0 = E = m * 10 * hOf(x0); };
        start();
        panel.append(slider(c, 'จุดปล่อย', { min: -1.2, max: -0.3, step: 0.1, val: x0, dec: 1 }, (val) => { x0 = val; start(); }), seg(c, [[false, 'ไม่มีแรงเสียดทาน'], [true, 'มีแรงเสียดทาน']], false, (k) => { fr = k; start(); ran(); }), h('button', { class: 'btn pri', style: 'width:100%', onclick: () => { start(); ran(); } }, '↺ ปล่อยใหม่'), out);
        let tt = 0;
        return { update(dt) { for (let s2 = 0; s2 < 4; s2++) { const d = dt / 4; let KE = E - m * 10 * hOf(x); if (KE <= 0) { KE = 0; dir = x < 0 ? 1 : -1; } const v = Math.sqrt(2 * KE / m) + 0.15; const slope = 1.8 * x; const dx = dir * v * d * 0.25 / Math.sqrt(1 + slope * slope); x += dx; if (fr) E = Math.max(m * 10 * hOf(x) * 0 , E - 60 * Math.abs(dx) * Math.sqrt(1 + slope * slope)); }
          sk.position.set(x, yOf(x) + 0.03, 0); sk.rotation.z = Math.atan(1.8 * x);
          const Ep = m * 10 * hOf(x), Ek = Math.max(0, E - Ep); B.userData.set([Ek, Ep, Ek + Ep], E0 * 1.05);
          tt += dt; if (tt > 0.2) { tt = 0; out.replaceChildren(h('div', {}, `Ep = ${f(Ep, 0)} J · Ek = ${f(Ek, 0)} J`), h('b', {}, `พลังงานกลรวม = ${f(Ek + Ep, 0)} J ${fr ? '(ลดลงเพราะแรงเสียดทานเปลี่ยนเป็นความร้อน)' : '(คงตัว)'}`)); } } };
      },
      quiz: [
        { q: 'ที่จุดต่ำสุดของราง (ไม่มีแรงเสียดทาน) พลังงานใดมากที่สุด', a: ['พลังงานจลน์', 'พลังงานศักย์โน้มถ่วง', 'ทั้งสองเป็นศูนย์', 'พลังงานความร้อน'], ok: 0 },
        { q: 'กฎการอนุรักษ์พลังงานกลใช้ได้เมื่อใด', a: ['งานที่เกิดขึ้นมาจากแรงอนุรักษ์เท่านั้น เช่น แรงโน้มถ่วง แรงสปริง', 'มีแรงเสียดทานมาก', 'ทุกกรณี', 'เมื่อวัตถุหยุดนิ่ง'], ok: 0 },
        { q: 'เมื่อมีแรงเสียดทาน พลังงานกลที่หายไปไปอยู่ที่ใด', a: ['เปลี่ยนเป็นพลังงานความร้อนและเสียง', 'หายไปเฉย ๆ', 'กลายเป็นมวล', 'กลายเป็นพลังงานศักย์'], ok: 0 },
        { q: 'ปล่อยวัตถุจากที่สูง 5 m ไม่คิดแรงต้านอากาศ อัตราเร็วขณะกระทบพื้นเท่าใด (g = 10 m/s²)', a: ['10 m/s', '5 m/s', '50 m/s', '7.5 m/s'], ok: 0 },
      ] }) },
  { name: 'รถไฟเหาะความเร็วตามสั่ง', e5: 'เกม', goal: 'เกมวิศวกรรถไฟเหาะ! เลือกความสูงจุดปล่อยให้รถมีความเร็วที่จุดต่ำสุดตามที่ลูกค้าสั่งพอดี mgh = ½mv² → h = v²/(2g) (g = 10 m/s², ไม่มีแรงเสียดทาน)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.7, 0], 2.8, 0.4); world.add(particles(c, 300, 8, 0xf5b400));
      const prof = (u) => { const x = -1.2 + u * 2.4; return V(c, x, 0.12 * Math.max(0, -x) ** 2 * 6 + (x > 0 ? 0.25 * Math.sin(x * 2.6) ** 2 : 0), 0); };
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => prof(i / 59))), 120, 0.025, 6), mat(0xe23d5a)); world.add(tube);
      for (let i = 0; i < 8; i++) { const p = prof(i / 7); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, Math.max(0.02, p.y), 6), mat(0x94a3b8)); leg.position.set(p.x, p.y / 2, 0); world.add(leg); }
      const cart = car(c, 0xffc83d, 0.6); world.add(cart);
      const VS = [10, 15, 20]; let i = 0, tries = 0, pts = 0, Hh = 5, run = null; const ui = h('div'); body.replaceChildren(ui);
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; cart.position.copy(prof(0));
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ลูกค้า ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `ต้องการ ${VS[i]} m/s ที่จุดต่ำสุด`, 'เลือกความสูงจุดปล่อย (คลาดได้ ±0.2 m)'), slider(c, 'ความสูงจุดปล่อย h', { min: 1, max: 25, step: 0.1, val: Hh, unit: 'm', dec: 1 }, (v) => Hh = v),
          h('button', { class: 'btn pri big', onclick: () => { if (run) return; tries++; run = { t: 0, v: Math.sqrt(2 * g * Hh), need: VS[i] }; Sound.whoosh(); } }, '🎢 ปล่อยรถ!')); };
      show();
      return { update(dt) { if (!run) return; run.t += dt * 0.4; const u = Math.min(1, run.t); cart.position.copy(prof(u)).add(V(c, 0, 0.02, 0)); const p2 = prof(Math.min(1, u + 0.01)); cart.rotation.z = Math.atan2(p2.y - cart.position.y + 0.02, p2.x - cart.position.x);
        if (u >= 1) { const r = run; run = null; const H = r.need * r.need / (2 * g); if (Math.abs(Hh - H) <= 0.2) { Sound.ok(); const p = starsByTries(tries); pts += p; c.addXP(p); toast(`พอดี! v = √(2gh) = ${f(r.v, 1)} m/s · h = v²/2g = ${f(H, 2)} m`, 3000); i++; setTimeout(show, 1500); } else { Sound.bad(); toast(`ได้ ${f(r.v, 1)} m/s ${r.v > r.need ? 'เร็วไป → ลดความสูง' : 'ช้าไป → เพิ่มความสูง'}`, 2400); } } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนการอนุรักษ์พลังงานกล', build: (c) => boss(c, [
    { q: 'ข้อใดเป็นกฎการอนุรักษ์พลังงานกล', a: ['ถ้ามีเฉพาะงานของแรงอนุรักษ์ Ek + Ep มีค่าคงตัว', 'พลังงานจลน์คงตัวเสมอ', 'พลังงานศักย์คงตัวเสมอ', 'พลังงานกลลดลงเสมอ'], ok: 0 },
    { q: 'ลูกตุ้มแกว่งไปมา (ไม่คิดแรงต้าน) ที่จุดสูงสุดของการแกว่ง', a: ['Ek = 0, Ep สูงสุด', 'Ek สูงสุด', 'ทั้งสองเป็นศูนย์', 'Ep = 0'], ok: 0 },
    { q: 'โยนลูกบอล 0.5 kg ขึ้นด้วยความเร็ว 10 m/s ขึ้นได้สูงสุดเท่าใด (g = 10 m/s²)', a: ['5 m', '10 m', '2.5 m', '50 m'], ok: 0 },
    { q: 'วัตถุติดสปริงสั่นบนพื้นลื่น ที่ตำแหน่งสมดุลพลังงานใดสูงสุด', a: ['พลังงานจลน์', 'พลังงานศักย์ยืดหยุ่น', 'พลังงานศักย์โน้มถ่วง', 'ทั้งหมดเป็นศูนย์'], ok: 0 },
    { q: 'ข้อใดสรุปผิด', a: ['ร่างกายมนุษย์ไม่ใช้พลังงานขณะนอนหลับ', 'พลังงานมีหน่วยเหมือนงาน', '1 แรงม้าเท่ากับ 746 วัตต์', 'พลังงานเปลี่ยนรูปได้'], ok: 0 },
  ]) },
] };

// ---------------- 5.8 เครื่องกล
const MACH = { lever: ['คาน (แขนพยายาม 2 m แขนความต้านทาน 0.5 m)', 4], fixed: ['รอกเดี่ยวตายตัว', 1], movable: ['รอกเดี่ยวเคลื่อนที่', 2], block4: ['ระบบรอก 4 เส้นเชือก', 4], incline: ['พื้นเอียงยาว 5 m สูง 1 m', 5] };
const L8 = { title: 'เครื่องกล', stages: [
  { name: 'เครื่องกลอย่างง่าย', e5: 'ขั้นสำรวจและค้นหา', goal: 'เครื่องกลช่วยผ่อนแรง การได้เปรียบเชิงกล MA = W/E (แรงต้านทาน/แรงพยายาม) และประสิทธิภาพ = งานที่ได้/งานที่ใส่ × 100% ลองเลือกเครื่องกลยกของ 400 N',
    build: (c) => labStage(c, { view: [[0, 0.6, 0], 2.6, 0.3], minRuns: 3, ready: 'ลองแล้ว → ตอบคำถาม',
      setup({ THREE, world, panel, h, mat, label, ran }) {
        world.add(ground(c, 0x334155, 2.5)); const load = block(c, 0x64748b, 0.3, 0.3, 0.3); world.add(load); let L = null;
        const grp = new THREE.Group(); world.add(grp); let k = 'lever', eff = 100; const out = h('div', { class: 'card' });
        const draw = () => { grp.clear(); if (L) world.remove(L);
          if (k === 'lever') { const bar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.1), mat(0xd6b98c)); bar.position.set(0.3, 0.45, 0); grp.add(bar); const fu = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 3), mat(0x94a3b8)); fu.position.set(-0.45, 0.2, 0); grp.add(fu); load.position.set(-0.8, 0.47, 0); }
          else if (k === 'incline') { const r = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.04, 0.4), mat(0xc8a26b)); r.rotation.z = Math.atan(1 / 5); r.position.set(0, 0.2, 0); grp.add(r); load.position.set(0.2, 0.44, 0); load.rotation.z = Math.atan(1 / 5); }
          else { load.rotation.z = 0; const beam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.1), mat(0x475569)); beam.position.y = 1.6; grp.add(beam); const n = MACH[k][1]; for (let i = 0; i < Math.max(1, n); i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.1, 6), mat(0xffffff)); r.position.set(-0.1 + i * 0.06, 1.05, 0); grp.add(r); } const pw = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 20), mat(0xf59e0b)); pw.position.set(0, 1.5, 0); grp.add(pw); if (k !== 'fixed') { const p2 = pw.clone(); p2.position.y = 0.55; grp.add(p2); } load.position.set(0, 0.15, 0); }
          const MA = MACH[k][1], E = 400 / (MA * eff / 100);
          L = label(`E = ${f(E, 0)} N`, { size: 0.14 }); L.position.set(0.9, 1.3, 0); world.add(L);
          out.replaceChildren(h('b', {}, MACH[k][0]), h('div', {}, `MA ในอุดมคติ = ${MA} → แรงพยายาม E = W/(MA × ประสิทธิภาพ) = ${f(E, 0)} N`), h('div', { class: 'mut' }, k === 'fixed' ? 'รอกตายตัวไม่ผ่อนแรง แต่ช่วยเปลี่ยนทิศของแรง' : 'ผ่อนแรงได้ แต่ต้องออกแรงเป็นระยะทางไกลขึ้น (งานไม่ลดลง)')); };
        draw();
        panel.append(seg(c, [['lever', 'คาน'], ['fixed', 'รอกตายตัว'], ['movable', 'รอกเคลื่อน']], k, (v) => { k = v; draw(); ran(); }), seg(c, [['block4', 'รอก 4 เส้น'], ['incline', 'พื้นเอียง']], '', (v) => { k = v; draw(); ran(); }), slider(c, 'ประสิทธิภาพ', { min: 50, max: 100, step: 10, val: 100, unit: '%' }, (v) => { eff = v; draw(); }), out);
      },
      quiz: [
        { q: 'ข้อใดกล่าวผิดเกี่ยวกับการได้เปรียบเชิงกล', a: ['เป็นอัตราส่วนระหว่างแรงพยายามต่อแรงต้านทาน', 'ถ้ามากกว่า 1 เครื่องกลผ่อนแรง', 'ถ้าเท่ากับ 1 ไม่ผ่อนแรง', 'บอกว่าผ่อนแรงได้เท่าใด'], ok: 0, why: 'MA = แรงต้านทาน/แรงพยายาม' },
        { q: 'ยกของ 400 N ด้วยรอกเดี่ยวเคลื่อนที่ในอุดมคติ ต้องออกแรงเท่าใด', a: ['200 N', '400 N', '800 N', '100 N'], ok: 0 },
        { q: 'เครื่องกลใดไม่ผ่อนแรงแต่ช่วยเปลี่ยนทิศของแรง', a: ['รอกเดี่ยวตายตัว', 'รอกเคลื่อนที่', 'พื้นเอียง', 'ระบบรอก 4 เส้น'], ok: 0 },
        { q: 'ข้อใดเป็นเครื่องกลอย่างง่ายครบ 6 ชนิด', a: ['คาน รอก พื้นเอียง ล้อกับเพลา ลิ่ม สกรู', 'คาน รอก มอเตอร์ เฟือง สปริง ลิ่ม', 'รอก พื้นเอียง ไฟฟ้า แม่เหล็ก ลิ่ม คาน', 'สกรู ลิ่ม เครื่องยนต์ คาน รอก สปริง'], ok: 0 },
      ] }) },
  { name: 'ยกเปียโน', e5: 'เกม', goal: 'เกมทีมขนย้าย! เลือกจำนวนเส้นเชือกในระบบรอกให้น้อยที่สุด แต่แรงที่ต้องดึงยังไม่เกินกำลังของทีม E = W/(n × ประสิทธิภาพ)',
    build(c) {
      const { THREE, world, body, finish, frame, h, mat, toast } = c;
      frame([0, 0.9, 0], 2.6, 0.2); world.add(ground(c, 0x334155, 2));
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.12), mat(0x475569)); beam.position.y = 1.8; world.add(beam);
      const pi = new THREE.Group(); const pb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.25), mat(0x111827, { roughness: 0.2 })); pb.position.y = 0.18; pi.add(pb); const keys = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.08), mat(0xffffff)); keys.position.set(0, 0.36, 0.1); pi.add(keys); world.add(pi);
      const ropes = new THREE.Group(); world.add(ropes);
      const R = [[1200, 350, 0.8], [800, 300, 0.75], [2000, 450, 0.9]]; let i = 0, tries = 0, pts = 0, n = 2, lift = 0;
      const ui = h('div'); body.replaceChildren(ui);
      const drawR = () => { ropes.clear(); for (let k = 0; k < n; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.4, 6), mat(0xffffff)); r.position.set(-0.2 + k * 0.4 / Math.max(1, n - 1), 1.1 + pi.position.y / 2, 0); r.scale.y = 1 - pi.position.y / 1.4; ropes.add(r); } };
      const show = () => { if (i >= 3) return finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `ได้ ${pts}/9 คะแนน`); tries = 0; lift = 0; pi.position.y = 0; const [W, Em, e] = R[i]; const need = Math.ceil(W / (Em * e));
        ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `งานที่ ${i + 1}/3`), h('span', { class: 'chip' }, `คะแนน ${pts}`)), mission(c, `เปียโน ${W} N · ทีมดึงได้ ${Em} N · ประสิทธิภาพ ${e * 100}%`, 'เลือกจำนวนเส้นเชือกที่น้อยที่สุดที่ยังยกได้'),
          slider(c, 'จำนวนเส้นเชือกที่รับน้ำหนัก n', { min: 1, max: 8, step: 1, val: n }, (v) => { n = v; drawR(); }),
          h('button', { class: 'btn pri big', onclick: () => { tries++; const E = W / (n * e);
            if (E > Em) { Sound.bad(); toast(`ต้องดึง ${f(E, 0)} N เกินกำลังทีม → เพิ่มเส้นเชือก`, 2400); }
            else if (n > need) { Sound.tap(); toast(`ยกได้ (E = ${f(E, 0)} N) แต่ใช้เชือกเกินจำเป็น`, 2400); }
            else { Sound.ok(); lift = 1; const p = starsByTries(tries); pts += p; c.addXP(p); toast(`ยกขึ้นแล้ว! E = W/(n·η) = ${W}/(${n}×${e}) = ${f(E, 0)} N`, 2800); setTimeout(() => { i++; show(); }, 1800); } } }, '🎹 ยก!')); drawR(); };
      show();
      return { update(dt) { if (lift) { pi.position.y = Math.min(1.0, pi.position.y + dt * 0.6); drawR(); } } };
    } },
  { name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล', goal: 'ทบทวนเครื่องกลและทั้งหน่วยงานและพลังงาน', build: (c) => boss(c, [
    { q: 'เครื่องกลชนิดหนึ่งมีประสิทธิภาพ 80% ใส่งาน 500 J ได้งานออกมาเท่าใด', a: ['400 J', '500 J', '625 J', '80 J'], ok: 0 },
    { q: 'ทำไมเครื่องกลจริงมีประสิทธิภาพน้อยกว่า 100%', a: ['มีแรงเสียดทานทำให้สูญเสียพลังงานเป็นความร้อน', 'เครื่องกลสร้างพลังงานได้', 'ใช้วัสดุแพง', 'แรงโน้มถ่วงเปลี่ยน'], ok: 0 },
    { q: 'พื้นเอียงยาว 6 m สูง 1.5 m (ไม่มีแรงเสียดทาน) ดันกล่อง 600 N ขึ้นต้องใช้แรงเท่าใด', a: ['150 N', '600 N', '400 N', '2,400 N'], ok: 0, why: 'E × 6 = 600 × 1.5 → E = 150 N' },
    { q: 'ไขควงที่ด้ามจับใหญ่ช่วยผ่อนแรงจัดเป็นเครื่องกลชนิดใด', a: ['ล้อกับเพลา', 'ลิ่ม', 'รอก', 'คาน'], ok: 0 },
    { q: 'เครื่องกลช่วย "ผ่อนแรง" ได้ แต่ข้อใดไม่สามารถลดได้ (ในอุดมคติ)', a: ['งานที่ต้องทำ', 'แรงที่ต้องใช้', 'ทิศของแรง', 'ความสะดวก'], ok: 0 },
  ]) },
] };

export const LESSONS = [L1, L2, L3, L4, L5, L6, L7, L8];
