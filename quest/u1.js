// หน่วยที่ 1 ธรรมชาติและพัฒนาการทางฟิสิกส์ — 3 บทเรียนตามแผนที่ 1–3 ของครู
import { teamBattle, speedRun } from './arena.js';
import { P1_DISCUSS, P1_MATCH, BANK1, P2_DISCUSS, P2_MICRO, P2_DENSITY, P2_THAI, BANK2, P3_DISCUSS, P3_RULER, BANK3 } from './u1extra.js';
import { Sound } from './app.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => t * t * (3 - 2 * t);
// แอนิเมชันง่าย ๆ ที่รันในวงรอบของฉาก
function animator() {
  const list = [];
  return {
    add(dur, fn, done) { list.push({ t: 0, dur, fn, done }); },
    update(dt) { for (let i = list.length - 1; i >= 0; i--) { const a = list[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(k); if (k >= 1) { list.splice(i, 1); a.done && a.done(); } } },
    get busy() { return list.length > 0; },
  };
}
const glow = (THREE, color, r = 0.6) => new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 12, 64), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4 }));

// =====================================================================================
// บทที่ 1.1 ธรรมชาติของฟิสิกส์ (กิจกรรมกล่องปริศนาตามแผน)
// =====================================================================================
const S = Sound;
const OBJ = [
  { id: 'clip', name: 'ลวดเสียบกระดาษ', weight: 0.08,
    obs: { lift: 'เบามาก แทบไม่ต่างจากกล่องเปล่า', shake: 'เสียงกริ๊ก ๆ เบา แหลม เหมือนโลหะชิ้นเล็กกระทบ', tilt: 'ไถลเบา ๆ มีเสียงขูดแหลม ไม่กลิ้ง', flip: 'เสียงแกร๊กเบา ๆ ครั้งเดียว' },
    snd: { shake: () => { for (let i = 0; i < 6; i++) { S.noise(0.03, 0.09, 4200, 6, i * 0.11 + Math.random() * 0.04); S.tone(3200, 0.03, 'triangle', 0.03, i * 0.11); } },
      tilt: () => { S.noise(0.45, 0.05, 3000, 2); S.noise(0.03, 0.08, 4200, 6, 0.48); }, flip: () => S.noise(0.04, 0.1, 4000, 6, 0.3) } },
  { id: 'marble', name: 'ลูกแก้ว', weight: 0.3,
    obs: { lift: 'เบา แต่รู้สึกได้ว่ามีของ', shake: 'เสียงกระทบแก๊ก ๆ ดังใส แข็ง', tilt: 'กลิ้งยาวต่อเนื่อง เสียงครืด แล้วชนผนังดังป๊อก', flip: 'กลิ้งแล้วกระแทกผนังดังชัด' },
    snd: { shake: () => { for (let i = 0; i < 5; i++) { S.tone(1900, 0.04, 'triangle', 0.18, i * 0.13); S.noise(0.03, 0.1, 3000, 4, i * 0.13); } },
      tilt: () => { S.noise(0.9, 0.16, 260, 0.8, 0, 'lowpass'); S.tone(1800, 0.05, 'triangle', 0.2, 0.92); }, flip: () => { S.noise(0.45, 0.14, 260, 0.8, 0.1, 'lowpass'); S.tone(1800, 0.05, 'triangle', 0.2, 0.55); } } },
  { id: 'dice', name: 'ลูกเต๋า', weight: 0.25,
    obs: { lift: 'เบา พอรู้สึกได้ว่ามีของ', shake: 'เสียงก๊อกแก๊กทื่อ ๆ หลายครั้ง เหมือนของมีเหลี่ยม', tilt: 'ล้มคว่ำเป็นจังหวะ ก๊อก…ก๊อก ไม่กลิ้งยาว', flip: 'ตกกระทบดังก๊อก ทื่อ ๆ' },
    snd: { shake: () => { for (let i = 0; i < 5; i++) S.noise(0.05, 0.25, 1100, 3, i * 0.14 + Math.random() * 0.03); },
      tilt: () => [0, 0.28, 0.5].forEach((w) => S.noise(0.06, 0.25, 1000, 3, w)), flip: () => S.noise(0.07, 0.3, 900, 3, 0.3) } },
  { id: 'pick', name: 'ไม้จิ้มฟัน', weight: 0.02,
    obs: { lift: 'เบามากที่สุด เหมือนกล่องเปล่า', shake: 'เสียงติ๊ก ๆ แห้ง ๆ เบามาก ต้องตั้งใจฟัง', tilt: 'มีเสียงขูดแผ่วมาก ไม่กลิ้ง', flip: 'แทบไม่ได้ยินเสียง' },
    snd: { shake: () => { for (let i = 0; i < 5; i++) S.noise(0.02, 0.035, 5200, 8, i * 0.12); }, tilt: () => S.noise(0.35, 0.02, 4500, 3), flip: () => S.noise(0.02, 0.03, 5200, 8, 0.3) } },
  { id: 'tea', name: 'ถุงชา', weight: 0.06,
    obs: { lift: 'เบามาก', shake: 'เสียงตุบ ๆ นุ่ม ไม่มีเสียงกระทบแข็ง', tilt: 'ไถลช้า ๆ เสียงซ่าเบา ไม่กลิ้ง', flip: 'ตุบเบา ๆ นุ่ม ๆ' },
    snd: { shake: () => { for (let i = 0; i < 4; i++) S.noise(0.09, 0.14, 260, 1, i * 0.16, 'lowpass'); }, tilt: () => S.noise(0.6, 0.05, 900, 1), flip: () => S.noise(0.1, 0.16, 240, 1, 0.3, 'lowpass') } },
  { id: 'sand', name: 'ถุงทราย', weight: 0.95,
    obs: { lift: 'หนักกว่ากล่องอื่นชัดเจน', shake: 'เสียงตุบหนัก ทื่อ มีเสียงซ่าของเม็ดทราย', tilt: 'ไถลช้า ๆ แล้วกระแทกผนังดังตุบหนัก', flip: 'ตุบหนัก ทั้งกล่องสะเทือน' },
    snd: { shake: () => { for (let i = 0; i < 3; i++) { S.thud(0.4); S.noise(0.2, 0.07, 2600, 0.8, i * 0.22); } }, tilt: () => { S.noise(0.6, 0.06, 2200, 0.8); setTimeout(() => S.thud(0.45), 620); }, flip: () => setTimeout(() => { S.thud(0.5); S.noise(0.25, 0.07, 2600, 0.8); }, 300) } },
];
const ACT = { lift: '🏋️ ยก', shake: '🫨 เขย่า', tilt: '↔️ เอียง', flip: '🔄 พลิก' };

function makeBox(THREE, mat, label, tag) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.42), mat(0xc9d2e3, { metalness: 0.35, roughness: 0.35, transparent: true, opacity: 1 }));
  body.position.y = 0.15; g.add(body);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.46), mat(0xa3afc7, { metalness: 0.35, roughness: 0.3, transparent: true, opacity: 1 }));
  lid.position.y = 0.315; g.add(lid);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.035, 8), mat(0x555f77, { metalness: 1 })); r.position.set(sx * 0.29, 0.33, sz * 0.19); g.add(r); }
  const t = label(tag, { size: 0.12 }); t.position.y = 0.52; g.add(t);
  g.userData = { body, lid, tag: t };
  return g;
}
// วัตถุจริงข้างในกล่อง (โผล่ตอนเอกซเรย์)
function makeInside(THREE, mat, id) {
  const g = new THREE.Group();
  if (id === 'marble') { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x66ccff, roughness: 0.05, transmission: 0.6, thickness: 0.1 })); g.add(m); }
  else if (id === 'dice') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), mat(0xffffff)); g.add(m); for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), mat(0xe23d5a)); d.position.set((i % 3 - 1) * 0.025, 0.046, (Math.floor(i / 3) - 0.5) * 0.03); g.add(d); } }
  else if (id === 'clip') { const m = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.005, 6, 24, Math.PI * 1.6), mat(0xc0c8d8, { metalness: 1 })); m.rotation.x = Math.PI / 2; g.add(m); }
  else if (id === 'pick') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), mat(0xe8c890)); m.rotation.z = Math.PI / 2; g.add(m); }
  else if (id === 'tea') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.1), mat(0xf2e6c9)); g.add(m); }
  else if (id === 'sand') { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), mat(0xc9a46a)); m.scale.set(1.2, 0.55, 0.9); g.add(m); }
  g.position.y = 0.06; return g;
}
function boxAction(anim, box, act, obj) {
  const g = box; const y0 = 0; const x0 = g.userData.x0 ?? (g.userData.x0 = g.position.x);
  if (act === 'lift') {
    const hgt = 0.35 - obj.weight * 0.15; // ของหนัก ยกขึ้นได้น้อยกว่าและสั่น
    anim.add(0.6, (k) => { g.position.y = y0 + ease(k) * hgt; g.rotation.z = Math.sin(k * 40) * 0.01 * obj.weight; }, () => anim.add(0.5, (k) => { g.position.y = y0 + (1 - ease(k)) * hgt; }));
    if (obj.weight > 0.8) setTimeout(() => S.thud(0.2), 1050);
  } else if (act === 'shake') {
    anim.add(0.9, (k) => { g.position.x = x0 + Math.sin(k * Math.PI * 10) * 0.06 * (1 - k * 0.3); g.position.y = 0.05 * Math.sin(k * Math.PI); }, () => { g.position.x = x0; g.position.y = 0; });
    obj.snd.shake();
  } else if (act === 'tilt') {
    anim.add(1.2, (k) => { g.rotation.z = Math.sin(k * Math.PI) * 0.35; });
    obj.snd.tilt();
  } else if (act === 'flip') {
    anim.add(0.9, (k) => { g.rotation.x = ease(k) * Math.PI * 2; g.position.y = Math.sin(k * Math.PI) * 0.3; }, () => { g.rotation.x = 0; g.position.y = 0; });
    obj.snd.flip();
  }
}

const L1 = {
  title: 'ธรรมชาติของฟิสิกส์',
  stages: [
    {
      name: 'กล่องปริศนา', e5: 'ขั้นสำรวจและค้นหา',
      goal: 'ในกล่องโลหะที่เปิดไม่ได้มีของอยู่ 1 ชิ้น ใช้ประสาทสัมผัส ยก เขย่า เอียง พลิก แล้วสังเกตเสียงและน้ำหนัก ทำอย่างน้อย 2 วิธีจึงทายได้ มีทั้งหมด 4 กล่อง',
      build(c) {
        const { THREE, world, body, finish, frame, label, table, mat, h, shuffle, toast } = c;
        frame([0, 0.35, 0], 2.0, 0.9);
        world.add(table(2.2, 1.3));
        const anim = animator();
        const boxes = shuffle(OBJ).slice(0, 4);
        let bi = 0, pts = 0, box, inside, used, tries;
        const log = h('div', { class: 'log' });
        const ui = h('div');
        body.replaceChildren(ui);
        const newBox = () => {
          if (box) world.remove(box); if (inside) world.remove(inside);
          box = makeBox(THREE, mat, label, `กล่อง ${bi + 1}/4`); world.add(box); used = new Set(); tries = 0; log.replaceChildren();
          box.scale.setScalar(0.01); anim.add(0.4, (k) => box.scale.setScalar(0.01 + ease(k) * 0.99));
          draw();
        };
        const act = (a) => {
          if (anim.busy) return;
          const o = boxes[bi]; boxAction(anim, box, a, o); used.add(a);
          log.prepend(h('div', { class: 'pop' }, h('b', {}, ACT[a] + ': '), o.obs[a]));
          draw();
        };
        const reveal = (ok) => {
          const o = boxes[bi];
          box.userData.body.material.opacity = 0.18; box.userData.lid.material.opacity = 0.18;
          inside = makeInside(THREE, mat, o.id); inside.position.y = 0.08; world.add(inside);
          anim.add(1.6, (k) => { inside.rotation.y = k * Math.PI * 2; });
          toast(ok ? `ใช่แล้ว! คือ ${o.name}` : `เฉลย: ${o.name}`);
        };
        const guess = () => {
          const o = boxes[bi];
          const opts = shuffle(OBJ).map((x) => h('button', { class: 'opt', onclick: (e) => {
            const right = x.id === o.id; tries++;
            if (right) { Sound.ok(); const p = tries === 1 ? 3 : 1; pts += p; c.addXP(p, e.currentTarget); reveal(true); next(`ถูกต้อง! ได้ ${p} คะแนน`); }
            else if (tries < 2) { Sound.bad(); e.currentTarget.classList.add('wrong'); e.currentTarget.disabled = true; toast('ยังไม่ใช่ ทดสอบเพิ่มแล้วทายอีกครั้งได้ 1 ครั้ง', 2200); }
            else { Sound.bad(); reveal(false); next(`ยังไม่ถูก ของในกล่องคือ ${o.name}`); }
          } }, x.name));
          ui.replaceChildren(h('h3', {}, '🤔 ตั้งสมมติฐาน: ในกล่องน่าจะเป็นอะไร?'), h('div', { class: 'card' }, h('div', { class: 'mut' }, 'สิ่งที่สังเกตได้'), log), ...opts,
            h('button', { class: 'btn', style: 'width:100%;margin-top:6px', onclick: draw }, '← กลับไปทดสอบเพิ่ม'));
        };
        const next = (msg) => {
          ui.replaceChildren(h('div', { class: 'feedback ok' }, msg),
            h('p', { class: 'mut' }, 'ในชีวิตจริงนักวิทยาศาสตร์ "เปิดกล่องธรรมชาติ" ไม่ได้ ต้องอาศัยหลักฐานจากการสังเกตแล้วสรุปให้ใกล้ความจริงที่สุด'),
            h('button', { class: 'btn pri big', onclick: () => { bi++; if (bi < boxes.length) newBox(); else { const st = pts >= 10 ? 3 : pts >= 6 ? 2 : 1; finish(st, `ได้ ${pts}/12 คะแนน จากการทายกล่องปริศนา`); } } }, bi + 1 < boxes.length ? 'กล่องถัดไป →' : 'ดูผล'));
        };
        function draw() {
          ui.replaceChildren(
            h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `กล่อง ${bi + 1}/4`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
            h('div', { class: 'grid2', style: 'margin-top:8px' }, ...Object.keys(ACT).map((a) => h('button', { class: 'btn' + (used.has(a) ? ' ok' : ''), style: 'min-height:56px;font-size:17px', onclick: () => act(a) }, ACT[a]))),
            h('div', { class: 'card' }, h('div', { class: 'mut' }, '📓 สมุดบันทึกการสังเกต (เปิดเสียงจะได้ยินชัดขึ้น)'), log.childNodes.length ? log : h('div', { class: 'mut' }, 'ยังไม่มีข้อมูล ลองกดปุ่มด้านบน')),
            h('button', { class: 'btn pri big', disabled: used.size < 2, onclick: guess }, used.size < 2 ? `ทดสอบอีก ${2 - used.size} วิธีจึงทายได้` : '🤔 ทายเลย!'));
        }
        newBox();
        return { update(dt) { anim.update(dt); } };
      },
    },
    {
      name: 'กล่องจำลอง', e5: 'ขั้นขยายความรู้',
      goal: 'ถ้าเปิดกล่องไม่ได้ จะรู้ได้อย่างไร? นำของที่คิดว่าใช่ใส่ "กล่องจำลอง" ที่เหมือนกัน แล้วทดสอบเทียบกับกล่องปริศนา ถ้าผลเหมือนกันทุกวิธี แสดงว่าน่าจะเป็นของชนิดนั้น',
      build(c) {
        const { THREE, world, body, finish, frame, label, table, mat, h, shuffle, runMatch, starsFromMiss } = c;
        frame([0, 0.35, 0], 2.4, 1.0);
        world.add(table(2.4, 1.3));
        const anim = animator();
        const secret = shuffle(OBJ.filter((o) => ['marble', 'dice', 'sand', 'clip'].includes(o.id)))[0];
        const A = makeBox(THREE, mat, label, 'กล่องปริศนา'); A.position.x = -0.5; world.add(A);
        const B = makeBox(THREE, mat, label, 'กล่องจำลอง'); B.position.x = 0.5; B.userData.body.material.color.set(0xa8c8e8); world.add(B);
        const wrapA = new THREE.Group(), wrapB = new THREE.Group();
        let model = null, wrong = 0; const rows = h('tbody');
        const ui = h('div'); body.replaceChildren(ui);
        const test = async (a) => {
          if (anim.busy || !model) return;
          const ga = A, gb = B; const pa = ga.position.x, pb = gb.position.x;
          boxAction(anim, ga, a, secret); ga.position.x = pa;
          await sleep(1400);
          boxAction(anim, gb, a, model); gb.position.x = pb;
          rows.prepend(h('tr', { class: 'pop' }, h('td', {}, ACT[a]), h('td', {}, secret.obs[a]), h('td', {}, model.obs[a])));
          draw();
        };
        // ป้องกันตำแหน่งกล่องเพี้ยนจากแอนิเมชันเขย่า
        const fixPos = () => { if (!anim.busy) { A.position.x = -0.5; B.position.x = 0.5; } };
        const pickModel = () => {
          ui.replaceChildren(h('h3', {}, 'เลือกของที่จะใส่ในกล่องจำลอง'), ...OBJ.map((o) => h('button', { class: 'opt', onclick: () => { model = o; rows.replaceChildren(); Sound.tap(); draw(); } }, o.name)));
        };
        const conclude = () => {
          if (model.id === secret.id) {
            Sound.ok(); A.userData.body.material.opacity = 0.2; A.userData.lid.material.opacity = 0.2; const ins = makeInside(THREE, mat, secret.id); ins.position.set(-0.5, 0.08, 0); world.add(ins);
            ui.replaceChildren(h('div', { class: 'feedback ok' }, `ถูกต้อง! ผลเหมือนกันเพราะข้างในคือ ${secret.name}`),
              h('div', { class: 'card' }, h('b', {}, 'ข้อคิด: '), 'การสร้างกล่องจำลองแล้วทดสอบเทียบ เปรียบได้กับการทดลองทางวิทยาศาสตร์ เพื่อเทียบเคียงการทำงานของธรรมชาติ ซึ่งนักวิทยาศาสตร์ไม่สามารถรู้ได้โดยตรง แต่หาคำตอบที่ใกล้เคียงที่สุดได้'),
              h('button', { class: 'btn pri big', onclick: () => finish(wrong === 0 ? 3 : wrong === 1 ? 2 : 1, 'ทดสอบเทียบด้วยกล่องจำลองจนพบคำตอบ') }, 'บันทึกผล ✅'));
          } else { Sound.bad(); wrong++; c.toast('ผลบางอย่างยังไม่เหมือน ลองเปลี่ยนของในกล่องจำลอง', 2400); model = null; pickModel(); }
        };
        const matchStep = () => {
          runMatch(ui, [
            ['ยก เขย่า เอียง พลิกกล่อง แล้วจดเสียงและน้ำหนัก', 'การสังเกต'],
            ['แบ่งของเป็นพวกที่กลิ้งได้ กับพวกที่กลิ้งไม่ได้', 'การจำแนกประเภท'],
            ['คิดว่า "ข้างในน่าจะเป็นลูกแก้ว"', 'การตั้งสมมติฐาน'],
            ['สร้างกล่องใหม่ที่เหมือนกันแล้วทดสอบเทียบ', 'การสร้างแบบจำลอง'],
            ['นำผลมาแปลความหมาย แล้วสรุปว่าคือลูกแก้ว', 'การตีความหมายข้อมูลและลงข้อสรุป'],
          ], { prompt: 'กิจกรรมกล่องปริศนาเปรียบได้กับกระบวนการทางวิทยาศาสตร์ แตะการ์ดซ้ายแล้วแตะคู่ทางขวา', onEnd: (miss) => finish(Math.min(starsFromMiss(miss, 0, 2), wrong === 0 ? 3 : wrong === 1 ? 2 : 1), 'ทดสอบด้วยกล่องจำลองและจับคู่กระบวนการทางวิทยาศาสตร์ได้ครบ') });
        };
        function draw() {
          if (!model) return pickModel();
          ui.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'chip' }, `ในกล่องจำลอง: ${model.name}`), h('button', { class: 'btn', onclick: () => { model = null; pickModel(); } }, 'เปลี่ยนของ')),
            h('p', { class: 'mut' }, 'กดทดสอบ: กล่องปริศนา (ซ้าย) จะถูกทดสอบก่อน ตามด้วยกล่องจำลอง (ขวา)'),
            h('div', { class: 'grid2' }, ...Object.keys(ACT).map((a) => h('button', { class: 'btn', style: 'min-height:52px', onclick: () => test(a) }, ACT[a]))),
            h('table', { class: 'tb', style: 'margin-top:8px' }, h('thead', {}, h('tr', {}, h('th', {}, 'วิธี'), h('th', {}, 'กล่องปริศนา'), h('th', {}, 'กล่องจำลอง'))), rows),
            h('div', { class: 'grid2', style: 'margin-top:10px' }, h('button', { class: 'btn', onclick: () => { model = null; pickModel(); } }, '❌ ไม่เหมือน เปลี่ยนของ'), h('button', { class: 'btn pri', disabled: rows.childNodes.length < 2, onclick: conclude }, '✅ เหมือนกัน สรุปเลย')));
        }
        pickModel();
        return { update(dt) { anim.update(dt); fixPos(); } };
      },
    },
    {
      name: 'ฟิสิกส์ 2 ยุค', e5: 'ใบงาน 1.1 ข้อ 5',
      goal: 'จัดเรื่องที่ศึกษาเข้าประตูเวลาให้ถูกยุค: ฟิสิกส์ดั้งเดิม (classical physics) หรือฟิสิกส์ยุคใหม่ (modern physics)',
      build(c) {
        const { THREE, world, body, finish, frame, label, h, runSort } = c;
        frame([0, 0.8, 0], 3.6, 0.6);
        const anim = animator();
        const pA = glow(THREE, 0xffb020, 0.7); pA.position.set(-1.2, 0.9, 0); world.add(pA);
        const pB = glow(THREE, 0x7c5cff, 0.7); pB.position.set(1.2, 0.9, 0); world.add(pB);
        const fillA = new THREE.Mesh(new THREE.CircleGeometry(0.66, 48), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.18 })); fillA.position.copy(pA.position); world.add(fillA);
        const fillB = new THREE.Mesh(new THREE.CircleGeometry(0.66, 48), new THREE.MeshBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.18 })); fillB.position.copy(pB.position); world.add(fillB);
        const la = label('ฟิสิกส์ดั้งเดิม', { size: 0.16 }); la.position.set(-1.2, 1.8, 0); world.add(la);
        const lb = label('ฟิสิกส์ยุคใหม่', { size: 0.16 }); lb.position.set(1.2, 1.8, 0); world.add(lb);
        let card = null;
        const items = [
          ['แรงและการเคลื่อนที่', 0], ['พลังงานจลน์', 0], ['นิวเคลียสของอะตอม', 1], ['อนุภาคย่อยของอะตอม', 1], ['ความร้อน', 0], ['คลื่นแม่เหล็กไฟฟ้า', 0], ['สเปกตรัมของอะตอม', 1], ['การสั่นและคลื่นเสียง', 0],
          ['พฤติกรรมของแสง', 0], ['สถานะของแข็ง', 1], ['โครงสร้างและพฤติกรรมของอะตอม', 1], ['จักรวาลวิทยา', 1], ['ไฟฟ้าและแม่เหล็ก', 0], ['ปรากฏการณ์โฟโตอิเล็กทริก', 1], ['ทฤษฎีสัมพันธภาพ', 1], ['ทฤษฎีของนิวตัน', 0],
        ].map(([t, k]) => ({ t, c: k }));
        runSort(body, items, ['⏳ ฟิสิกส์ดั้งเดิม', '🚀 ฟิสิกส์ยุคใหม่'], {
          prompt: 'เรื่องนี้อยู่ยุคไหน? (เฉลยตามใบงาน 1.1)',
          onShow(it) { if (card) world.remove(card); card = label(it.t, { size: 0.2 }); card.position.set(0, 0.9, 0.4); world.add(card); card.scale.multiplyScalar(0.01); const s = card.scale.clone().multiplyScalar(100); anim.add(0.3, (k) => card.scale.copy(s).multiplyScalar(0.01 + 0.99 * ease(k))); },
          onPick(it, k, right) { const cd = card; const to = k === 0 ? pA.position : pB.position; const from = cd.position.clone(); Sound.whoosh(); anim.add(0.5, (q) => { cd.position.lerpVectors(from, to, ease(q)); cd.material.opacity = 1 - q; }); (k === 0 ? fillA : fillB).material.opacity = right ? 0.5 : 0.05; setTimeout(() => { fillA.material.opacity = 0.18; fillB.material.opacity = 0.18; }, 500); },
          onEnd: (ok, n) => finish(ok >= 15 ? 3 : ok >= 11 ? 2 : 1, `จัดถูก ${ok}/${n} ข้อ · ฟิสิกส์ยุคใหม่: นิวเคลียส อนุภาคย่อย สเปกตรัมอะตอม สถานะของแข็ง โครงสร้างอะตอม จักรวาลวิทยา โฟโตอิเล็กทริก สัมพันธภาพ`),
        });
        return { update(dt, t) { anim.update(dt); pA.rotation.z += dt; pB.rotation.z -= dt; } };
      },
    },
    {
      name: 'วิทยาศาสตร์คืออะไร', e5: 'ใบงาน 1.1 ข้อ 2–3',
      goal: 'เรียงขั้นตอนวิธีการทางวิทยาศาสตร์ 5 ขั้น แล้วจัดวิชาต่าง ๆ ว่าเป็นวิทยาศาสตร์กายภาพ วิทยาศาสตร์ชีวภาพ หรือไม่ใช่วิทยาศาสตร์ธรรมชาติ',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, h, runOrder, runSort, starsFromMiss } = c;
        frame([0, 0.8, 0], 3.2, 0.5);
        const atom = new THREE.Group(); atom.position.y = 0.9; world.add(atom);
        atom.add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 16), mat(0xff7a1a, { emissive: 0x662200 })));
        const orbs = [];
        for (let i = 0; i < 3; i++) { const r = glow(THREE, [0x2f7bff, 0x22c55e, 0xe23d5a][i], 0.62); r.material.emissiveIntensity = 0.6; r.scale.setScalar(1); r.rotation.set(Math.PI / 2 + i * 1.05, i * 0.6, 0); atom.add(r); const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(0xffffff, { emissive: 0xffffff })); atom.add(e); orbs.push({ e, r, ph: i * 2 }); }
        const lab = label('วิธีการทางวิทยาศาสตร์', { size: 0.17 }); lab.position.set(0, 1.85, 0); world.add(lab);
        let miss1 = 0;
        runOrder(body, ['กำหนดปัญหา', 'ตั้งสมมติฐาน', 'ตรวจสอบสมมติฐาน', 'วิเคราะห์ข้อมูล', 'สรุปผลการทดลอง'], {
          prompt: 'แตะขั้นตอนวิธีการทางวิทยาศาสตร์ตามลำดับ 1 → 5',
          onEnd: (miss) => {
            miss1 = miss;
            const more = c.h('div');
            body.replaceChildren(h('div', { class: 'feedback ok' }, 'ครบ 5 ขั้นแล้ว! ต่อไปจัดหมวดวิทยาศาสตร์'), more);
            runSort(more, [
              { t: 'ฟิสิกส์', c: 0 }, { t: 'เคมี', c: 0 }, { t: 'ดาราศาสตร์', c: 0 }, { t: 'ธรณีวิทยา', c: 0 },
              { t: 'สัตววิทยา', c: 1 }, { t: 'จุลชีววิทยา', c: 1 },
              { t: 'จิตวิทยา', c: 2, why: 'เป็นสังคมศาสตร์' }, { t: 'เศรษฐศาสตร์', c: 2, why: 'เป็นสังคมศาสตร์' }, { t: 'คณิตศาสตร์', c: 2, why: 'คณิตศาสตร์ไม่จัดอยู่ในวิทยาศาสตร์ธรรมชาติ' },
            ], ['กายภาพ (สิ่งไม่มีชีวิต)', 'ชีวภาพ (สิ่งมีชีวิต)', 'ไม่ใช่วิทย์ธรรมชาติ'], {
              prompt: 'วิชานี้จัดอยู่ในกลุ่มใด (เฉลยตามใบงาน 1.1)',
              onEnd: (ok, n) => finish(Math.min(starsFromMiss(miss1, 0, 2), ok >= 8 ? 3 : ok >= 6 ? 2 : 1), `เรียงขั้นตอนพลาด ${miss1} ครั้ง · จัดหมวดถูก ${ok}/${n}`),
            });
          },
        });
        return { update(dt, t) { atom.rotation.y += dt * 0.5; orbs.forEach((o) => { const a = t * 2 + o.ph; o.e.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0).applyEuler(o.r.rotation); }); } };
      },
    },
    {
      name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล',
      goal: 'ตอบให้ถูกเพื่อทำลายคริสตัลบอส! มี 3 หัวใจ ข้อละ 25 วินาที',
      build: (c) => bossStage(c, [
        { q: 'ฟิสิกส์เป็นวิทยาศาสตร์ที่ศึกษาเกี่ยวกับสิ่งใด', a: ['สสาร พลังงาน อันตรกิริยาระหว่างสสารกับพลังงาน และแรงพื้นฐานในธรรมชาติ', 'พฤติกรรมของสิ่งมีชีวิตและสิ่งแวดล้อม', 'โครงสร้างของสังคมและเศรษฐกิจ', 'ตัวเลขและการคำนวณเท่านั้น'], ok: 0 },
        { q: 'ความรู้ทางฟิสิกส์ได้มาจากทางใด', a: ['การสังเกต การทดลอง เก็บข้อมูลมาวิเคราะห์ หรือสร้างแบบจำลองทางความคิด', 'ความเชื่อที่สืบต่อกันมา', 'การเดาโดยไม่ต้องมีหลักฐาน', 'การท่องจำสูตร'], ok: 0 },
        { q: 'ในกิจกรรมกล่องปริศนา "ของที่อยู่ในกล่อง" เปรียบได้กับอะไร', a: ['ความรู้และคำอธิบายปรากฏการณ์ธรรมชาติที่นักวิทยาศาสตร์ต้องการค้นพบ', 'เครื่องมือวัด', 'ตัวนักวิทยาศาสตร์', 'ผลการทดลองที่ผิดพลาด'], ok: 0 },
        { q: 'การใส่ของที่คิดว่าใช่ลงในกล่องใบใหม่แล้วทดสอบเทียบ เปรียบได้กับข้อใด', a: ['การทดลองเพื่อเทียบเคียงการทำงานของธรรมชาติ', 'การเปิดดูคำตอบ', 'การจำแนกประเภท', 'การตั้งชื่อวัตถุ'], ok: 0 },
        { q: 'ข้อใดเป็นเรื่องของฟิสิกส์ยุคใหม่ (modern physics)', a: ['ทฤษฎีสัมพันธภาพ', 'ทฤษฎีของนิวตัน', 'การสั่นและคลื่นเสียง', 'ความร้อน'], ok: 0 },
        { q: 'เทคโนโลยี หมายถึงข้อใด', a: ['การนำความรู้ทางวิทยาศาสตร์และศาสตร์อื่นมาประยุกต์ เพื่อสนองความต้องการของมนุษย์', 'ความรู้ที่ได้จากการสังเกตธรรมชาติเท่านั้น', 'การทดลองซ้ำหลายครั้ง', 'กฎทางธรรมชาติที่เปลี่ยนแปลงไม่ได้'], ok: 0 },
        { q: 'ขั้นตอนแรกของวิธีการทางวิทยาศาสตร์คือข้อใด', a: ['กำหนดปัญหา', 'สรุปผล', 'วิเคราะห์ข้อมูล', 'ตรวจสอบสมมติฐาน'], ok: 0 },
      ]),
    },
  ],
};

// ด่านบอส: คริสตัลแตกทีละชิ้นเมื่อตอบถูก
function bossStage(c, qs) {
  const { THREE, world, body, finish, frame, label, mat, runQuiz } = c;
  frame([0, 0.9, 0], 3.0, 0.4);
  const anim = animator();
  const boss = new THREE.Group(); boss.position.y = 0.95; world.add(boss);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), mat(0x8b5cf6, { emissive: 0x4c1d95, emissiveIntensity: 1, flatShading: true, roughness: 0.2, metalness: 0.3 }));
  boss.add(core);
  const shards = [];
  for (let i = 0; i < qs.length; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.16, 0), mat(0xc4b5fd, { emissive: 0x7c3aed, flatShading: true })); const a = (i / qs.length) * Math.PI * 2; s.position.set(Math.cos(a) * 0.95, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.95); boss.add(s); shards.push(s); }
  const hp = label(`พลังบอส ${qs.length}/${qs.length}`, { size: 0.15 }); hp.position.set(0, 1.95, 0); world.add(hp);
  let left = qs.length, hpRef = hp;
  const q = runQuiz(body, qs, { time: 25, lives: 3, title: 'บอส',
    onAnswer(right, i) {
      if (right) { const s = shards[qs.length - left]; left--; if (s) { const p0 = s.position.clone(); anim.add(0.6, (k) => { s.position.copy(p0).multiplyScalar(1 + k * 3); s.scale.setScalar(1 - k); }, () => boss.remove(s)); } anim.add(0.3, (k) => core.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.15)); Sound.thud(0.2); }
      else anim.add(0.5, (k) => { core.material.emissive.setHex(k < 1 ? 0xff2244 : 0x4c1d95); boss.position.x = Math.sin(k * 30) * 0.05 * (1 - k); });
      world.remove(hpRef); const n = label(`พลังบอส ${left}/${qs.length}`, { size: 0.15 }); n.position.set(0, 1.95, 0); world.add(n); hpRef = n;
    },
    onEnd(score, n) {
      if (score === n) anim.add(0.8, (k) => { core.scale.setScalar(1 - k); core.rotation.y += 0.3; });
      finish(score >= n ? 3 : score >= Math.ceil(n * 0.7) ? 2 : 1, `ตอบถูก ${score}/${n} ข้อ`);
    } });
  return { update(dt, t) { anim.update(dt); boss.rotation.y += dt * 0.6; core.rotation.x += dt * 0.3; }, dispose() { q.stop(); } };
}

// =====================================================================================
// บทที่ 1.2 การวัดและการบันทึกผลการวัดปริมาณทางฟิสิกส์
// =====================================================================================
const L2 = {
  title: 'การวัดและการบันทึกผลการวัด',
  stages: [
    {
      name: 'คืบใครคืบมัน', e5: 'ขั้นสร้างความสนใจ',
      goal: 'ให้นักเรียน 3 คนวัดความยาวโต๊ะด้วย "คืบ" ของตัวเอง แล้ววัดด้วยไม้บรรทัด เทียบกันว่าทำไมต้องใช้หน่วยมาตรฐาน',
      build(c) {
        const { THREE, world, body, finish, frame, label, table, mat, h, runQuiz } = c;
        frame([0, 0.3, 0], 2.8, 1.3);
        const desk = table(2.4, 0.9); world.add(desk);
        const DESK = 120.0;
        const people = [{ n: 'ต้น', span: 18.0, col: 0xff7a1a }, { n: 'ฝน', span: 20.5, col: 0x22c55e }, { n: 'บีม', span: 22.0, col: 0x2f7bff }];
        const anim = animator();
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.08), mat(0xffd0a8)); hand.position.set(-1.2, 0.03, 0.2); hand.visible = false; world.add(hand);
        const ruler = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.01, 0.06), mat(0xffe066)); ruler.position.set(0, 0.006, -0.25); ruler.visible = false; world.add(ruler);
        for (let i = 0; i <= 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.03), mat(0x222222)); m.position.set(-1.2 + i * 0.2, 0.012, -0.24); ruler.add(m); m.position.sub(ruler.position).setY(0.006); }
        const res = {}; const out = h('div');
        let tag = null;
        const measure = (p) => {
          if (anim.busy) return;
          const n = DESK / p.span; const steps = Math.ceil(n); hand.visible = true; hand.material.color.set(p.col);
          const w = 2.4 * (p.span / DESK);
          hand.scale.x = w / 0.2;
          anim.add(steps * 0.18, (k) => { const s = Math.min(n, k * steps); hand.position.x = -1.2 + w / 2 + Math.min(s, n - 1) * w; hand.position.y = 0.03 + Math.abs(Math.sin(k * steps * Math.PI)) * 0.05; }, () => { hand.visible = false; });
          for (let i = 0; i < steps; i++) Sound.tone(500 + i * 20, 0.04, 'triangle', 0.06, i * 0.18);
          res[p.n] = n.toFixed(1); if (tag) world.remove(tag); tag = label(`${p.n}: ${n.toFixed(1)} คืบ`, { size: 0.16 }); tag.position.set(0, 0.5, 0); world.add(tag);
          draw();
        };
        const useRuler = () => { ruler.visible = true; Sound.ok(); res.ruler = DESK.toFixed(1); if (tag) world.remove(tag); tag = label(`ไม้บรรทัด: ${DESK.toFixed(1)} cm ทุกคนได้เท่ากัน`, { size: 0.15 }); tag.position.set(0, 0.5, 0); world.add(tag); draw(); };
        const ask = () => runQuiz(out, [
          { q: 'ทำไมผลการวัดด้วยคืบของ 3 คนจึงไม่เท่ากัน', a: ['ความยาว 1 คืบของแต่ละคนไม่เท่ากัน จึงไม่ใช่หน่วยมาตรฐาน', 'โต๊ะหดและยืดตลอดเวลา', 'มีคนนับผิดทุกคน', 'คืบเป็นหน่วยในระบบเอสไอ'], ok: 0 },
          { q: 'ตามหน่วยไทยโบราณ 2 คืบ = 1 ศอก และ 4 ศอก = 1 วา ดังนั้น 1 วา เท่ากับกี่คืบ', a: ['8 คืบ', '6 คืบ', '4 คืบ', '2 คืบ'], ok: 0, why: '1 วา = 4 ศอก = 4 × 2 = 8 คืบ' },
          { q: 'การวัดปริมาณใด ๆ มีความคลาดเคลื่อนหรือไม่', a: ['มีเสมอ ขึ้นกับเครื่องมือ วิธีการวัด ผู้วัด และสภาพแวดล้อม', 'ไม่มีถ้าใช้เครื่องมือแพง', 'มีเฉพาะเมื่อวัดด้วยคืบ', 'ไม่มีเลย'], ok: 0 },
        ], { onEnd: (s, n) => finish(s === n ? 3 : s >= 2 ? 2 : 1, 'หน่วยมาตรฐานทำให้ทุกคนวัดแล้วเข้าใจตรงกัน') });
        function draw() {
          out.replaceChildren(
            h('div', { class: 'grid3' }, ...people.map((p) => h('button', { class: 'btn' + (res[p.n] ? ' ok' : ''), style: 'min-height:60px', onclick: () => measure(p) }, `✋ ${p.n}`, h('br'), h('small', {}, res[p.n] ? `${res[p.n]} คืบ` : 'วัดด้วยคืบ')))),
            h('button', { class: 'btn' + (res.ruler ? ' ok' : ''), style: 'width:100%;margin-top:8px;min-height:52px', onclick: useRuler }, `📏 วัดด้วยไม้บรรทัด${res.ruler ? ' · ' + res.ruler + ' cm' : ''}`),
            h('button', { class: 'btn pri big', style: 'margin-top:10px', disabled: Object.keys(res).length < 4, onclick: ask }, Object.keys(res).length < 4 ? 'วัดให้ครบทั้ง 4 แบบก่อน' : 'ตอบคำถาม →'));
        }
        body.replaceChildren(out); draw();
        return { update(dt) { anim.update(dt); } };
      },
    },
    {
      name: 'หน่วยฐาน SI', e5: 'ขั้นอธิบาย',
      goal: 'ระบบหน่วยระหว่างชาติ (SI) มีหน่วยฐาน 7 หน่วย จับคู่ปริมาณกับหน่วยให้ถูก แล้วแยกหน่วยฐานกับหน่วยอนุพันธ์',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, h, runMatch, runSort, starsFromMiss } = c;
        frame([0, 0.9, 0], 3.6, 0.3);
        const ring = new THREE.Group(); ring.position.y = 0.9; world.add(ring);
        const U = ['m', 'kg', 's', 'A', 'K', 'mol', 'cd'];
        const cols = [0xff7a1a, 0x22c55e, 0x2f7bff, 0xf5b400, 0xe23d5a, 0x14b8a6, 0xa78bfa];
        U.forEach((u, i) => { const a = (i / 7) * Math.PI * 2; const g = new THREE.Group(); g.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 12), mat(cols[i], { emissive: cols[i], emissiveIntensity: 0.35 }))); const l = label(u, { size: 0.2, bg: null }); l.position.y = 0.36; g.add(l); ring.add(g); });
        let m1 = 0;
        runMatch(body, [['ความยาว', 'เมตร (m)'], ['มวล', 'กิโลกรัม (kg)'], ['เวลา', 'วินาที (s)'], ['กระแสไฟฟ้า', 'แอมแปร์ (A)'], ['อุณหภูมิอุณหพลวัต', 'เคลวิน (K)'], ['ปริมาณสาร', 'โมล (mol)'], ['ความเข้มของการส่องสว่าง', 'แคนเดลา (cd)']], {
          prompt: 'จับคู่ปริมาณฐานกับหน่วยฐาน SI ทั้ง 7',
          onEnd: (miss) => {
            m1 = miss; const more = h('div'); body.replaceChildren(h('div', { class: 'feedback ok' }, 'ครบ 7 หน่วยฐาน!'), more);
            runSort(more, [
              { t: 'เมตร (m)', c: 0 }, { t: 'กิโลกรัม (kg)', c: 0 }, { t: 'แอมแปร์ (A)', c: 0 },
              { t: 'นิวตัน (N) = kg·m/s²', c: 1 }, { t: 'เมตรต่อวินาที (m/s)', c: 1 }, { t: 'จูล (J)', c: 1 }, { t: 'กิโลกรัมต่อลูกบาศก์เมตร (kg/m³)', c: 1, why: 'ความหนาแน่น = มวล/ปริมาตร จึงเป็นหน่วยอนุพันธ์' },
            ], ['หน่วยฐาน', 'หน่วยอนุพันธ์'], { prompt: 'หน่วยอนุพันธ์เกิดจากหน่วยฐานหลายหน่วยรวมกัน', onEnd: (ok, n) => finish(Math.min(starsFromMiss(m1, 1, 3), ok === n ? 3 : ok >= 5 ? 2 : 1), `จับคู่พลาด ${m1} ครั้ง · แยกหน่วยถูก ${ok}/${n}`) });
          },
        });
        return { update(dt) { ring.rotation.y += dt * 0.4; } };
      },
    },
    {
      name: 'คำนำหน้าหน่วย', e5: 'ใบงาน 1.2 ข้อ 1',
      goal: 'ใช้คำนำหน้าหน่วย (prefix) เปลี่ยนหน่วยให้ใหญ่ขึ้นหรือเล็กลง และเขียนในรูปสัญกรณ์วิทยาศาสตร์ A × 10ⁿ เมื่อ 1 ≤ A < 10',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, runQuiz } = c;
        frame([0, 1.2, 0], 4.2, 0.2);
        const P = [['T', 'เทระ', 12], ['G', 'จิกะ', 9], ['M', 'เมกะ', 6], ['k', 'กิโล', 3], ['–', 'หน่วยหลัก', 0], ['c', 'เซนติ', -2], ['m', 'มิลลิ', -3], ['μ', 'ไมโคร', -6], ['n', 'นาโน', -9], ['p', 'พิโก', -12]];
        const tower = new THREE.Group(); world.add(tower);
        const floors = P.map((p, i) => { const y = (P.length - 1 - i) * 0.26; const col = p[2] > 0 ? 0xff7a1a : p[2] < 0 ? 0x2f7bff : 0x22c55e; const f = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.5), mat(col, { emissive: col, emissiveIntensity: 0.15 })); f.position.y = y; tower.add(f); const l = label(`${p[0]}  ${p[1]}  10^${p[2]}`, { size: 0.12, bg: null }); l.position.set(0, y, 0.3); tower.add(l); return f; });
        const lift = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), mat(0xffc83d, { emissive: 0xffaa00 })); lift.position.set(-0.95, 4 * 0.26 * 0 + (P.length - 1 - 4) * 0.26, 0); world.add(lift);
        let target = lift.position.y;
        const q = runQuiz(body, [
          { q: '15 cm เขียนในหน่วยเมตรได้เท่าใด', a: ['0.15 m', '1.5 m', '0.015 m', '150 m'], ok: 0, why: 'c = 10⁻² จึงได้ 15 × 10⁻² m = 0.15 m', f: 'c' },
          { q: '789 g เท่ากับกี่กิโลกรัม', a: ['0.789 kg', '7.89 kg', '78.9 kg', '789 000 kg'], ok: 0, why: '1 kg = 10³ g', f: 'k' },
          { q: '201 mm เท่ากับกี่เมตร', a: ['0.201 m', '2.01 m', '20.1 m', '0.0201 m'], ok: 0, why: 'm (มิลลิ) = 10⁻³', f: 'm' },
          { q: '1.2 kA เท่ากับกี่แอมแปร์', a: ['1 200 A', '120 A', '0.0012 A', '12 000 A'], ok: 0, why: 'k (กิโล) = 10³', f: 'k' },
          { q: '700 mC เท่ากับกี่คูลอมบ์', a: ['0.700 C', '7.00 C', '70.0 C', '700 000 C'], ok: 0, why: '700 × 10⁻³ C', f: 'm' },
          { q: '5 min เท่ากับกี่วินาที', a: ['300 s', '50 s', '500 s', '3 000 s'], ok: 0, why: '1 นาที = 60 s' },
          { q: '2.4 m³ เท่ากับกี่ลูกบาศก์เซนติเมตร', a: ['2.4 × 10⁶ cm³', '2.4 × 10² cm³', '2.4 × 10⁴ cm³', '2.4 × 10³ cm³'], ok: 0, why: '1 m = 10² cm จึง 1 m³ = (10²)³ = 10⁶ cm³', f: 'c' },
          { q: '0.000000870 เขียนเป็นสัญกรณ์วิทยาศาสตร์ได้เป็นข้อใด', a: ['8.70 × 10⁻⁷', '87.0 × 10⁻⁸', '8.70 × 10⁷', '0.870 × 10⁻⁶'], ok: 0, why: 'ต้องเขียน A × 10ⁿ โดย 1 ≤ A < 10' },
          { q: '0.000007 m มีค่าเท่ากับข้อใด', a: ['7 μm', '7 nm', '7 mm', '7 Mm'], ok: 0, why: 'μ (ไมโคร) = 10⁻⁶', f: 'μ' },
        ], { time: 30, title: 'ข้อ',
          onAnswer: (right, i) => { },
          onEnd: (s, n) => finish(s >= 8 ? 3 : s >= 6 ? 2 : 1, `ตอบถูก ${s}/${n} ข้อ`) });
        // ลูกบอลลิฟต์เลื่อนไปยังชั้นของคำนำหน้าในโจทย์
        const obs = new MutationObserver(() => {
          const t = body.querySelector('h2'); if (!t) return; const txt = t.textContent;
          let p = 'c'; if (/kg|kA|กิโล/.test(txt)) p = 'k'; else if (/mm|mC/.test(txt)) p = 'm'; else if (/0\.000007/.test(txt)) p = 'μ'; else if (/min/.test(txt)) p = '–'; else if (/0\.000000870/.test(txt)) p = 'μ'; else if (/g /.test(txt)) p = 'k';
          const i = P.findIndex((x) => x[0] === p); target = (P.length - 1 - i) * 0.26;
          floors.forEach((f, j) => f.material.emissiveIntensity = j === i ? 0.9 : 0.15);
        });
        obs.observe(body, { childList: true, subtree: true });
        return { update(dt) { lift.position.y += (target - lift.position.y) * Math.min(1, dt * 6); tower.rotation.y = Math.sin(performance.now() / 3000) * 0.25; }, dispose() { obs.disconnect(); q.stop(); } };
      },
    },
    {
      name: 'เวอร์เนียร์ 3 มิติ', e5: 'ขั้นสำรวจและค้นหา',
      goal: 'อ่านค่าเวอร์เนียร์แคลิเปอร์ (สเกลเวอร์เนียร์ 50 ช่อง ช่องละ 0.002 cm): ค่า = ค่าสเกลหลักที่ขีด 0 ของเวอร์เนียร์ผ่านมา + (ขีดเวอร์เนียร์ที่ตรงกับสเกลหลักพอดี × 0.002 cm)',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, h, toast } = c;
        frame([0, 0.5, 0], 1.9, 0.6);
        const anim = animator();
        // โมเดลเวอร์เนียร์
        const cal = new THREE.Group(); cal.position.set(-0.5, 0.8, 0); world.add(cal);
        const steel = mat(0xdfe4ee, { metalness: 0.3, roughness: 0.3 });
        const beam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.03), steel); beam.position.x = 0.85; cal.add(beam);
        const jawF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.03), steel); jawF.position.set(0, -0.32, 0); cal.add(jawF);
        const slide = new THREE.Group(); cal.add(slide);
        const sl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.05), mat(0xc3ccdc, { metalness: 0.3, roughness: 0.3 })); sl.position.x = 0.2; slide.add(sl);
        const jawM = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.03), steel); jawM.position.set(0.03, -0.32, 0); slide.add(jawM);
        const obj = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 40), mat(0xd4a017, { metalness: 0.4, roughness: 0.35 })); obj.rotation.x = Math.PI / 2; obj.position.set(0, -0.36, 0); cal.add(obj);
        const SCALE = 0.12; // 1 cm = 0.12 หน่วยในฉาก
        // ค่าที่ต้องวัด: ข้อแรกเป็นตัวอย่างในแผน 3.814 cm
        const vals = [3.814, +(1 + Math.floor(Math.random() * 300) * 0.01).toFixed(2) + 0.002 * (1 + Math.floor(Math.random() * 4)), +(2 + Math.floor(Math.random() * 250) * 0.01).toFixed(2) + 0.002 * Math.floor(Math.random() * 5)].map((v) => +v.toFixed(3));
        let k = 0, pts = 0, tries = 0;
        const setObj = (v) => { obj.scale.set(v * SCALE, 1, v * SCALE); obj.position.x = v * SCALE / 2 + 0.03; anim.add(0.8, (q) => { slide.position.x = (v * SCALE + 0.03) * ease(q) + (1 - ease(q)) * 1.2; }); Sound.thud(0.15); };
        const svgNS = 'http://www.w3.org/2000/svg';
        const el = (n, a) => { const e = document.createElementNS(svgNS, n); for (const [x, y] of Object.entries(a)) e.setAttribute(x, y); return e; };
        // ภาพสเกลขยาย: 1 mm = 30 px
        const drawScale = (v, hl) => {
          const PX = 30, mm0 = Math.floor(v * 10) - 8, mm1 = mm0 + 70, W = (mm1 - mm0) * PX + 40;
          const svg = el('svg', { viewBox: `0 0 ${W} 170`, width: W, height: 170, role: 'img', 'aria-label': 'สเกลเวอร์เนียร์ขยาย' });
          svg.append(el('rect', { x: 0, y: 0, width: W, height: 170, fill: '#f4f1e8' }));
          const X = (mm) => 20 + (mm - mm0) * PX;
          for (let m = mm0; m <= mm1; m++) { const big = m % 10 === 0, mid = m % 5 === 0; svg.append(el('line', { x1: X(m), x2: X(m), y1: 70, y2: 70 - (big ? 40 : mid ? 28 : 18), stroke: '#111', 'stroke-width': 1.6 })); if (big) { const t = el('text', { x: X(m), y: 22, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#111' }); t.textContent = m / 10; svg.append(t); } }
          const tl = el('text', { x: 8, y: 22, 'font-size': 13, fill: '#555' }); tl.textContent = 'cm'; svg.append(tl);
          // สเกลเวอร์เนียร์: 50 ช่องยาว 49 mm
          const z = v * 10; svg.append(el('rect', { x: X(z) - 10, y: 72, width: 49 * PX + 20, height: 92, fill: '#dde7f2', stroke: '#6b7f99' }));
          for (let i = 0; i <= 50; i++) { const x = X(z + i * 0.98); const big = i % 5 === 0; svg.append(el('line', { x1: x, x2: x, y1: 72, y2: 72 + (big ? 30 : 18), stroke: i === hl ? '#e11d48' : '#111', 'stroke-width': i === hl ? 3 : 1.4 })); if (big) { const t = el('text', { x, y: 122, 'text-anchor': 'middle', 'font-size': 15, fill: '#111' }); t.textContent = i / 5; svg.append(t); } }
          const zl = el('text', { x: X(z), y: 150, 'text-anchor': 'middle', 'font-size': 13, fill: '#e11d48', 'font-weight': 700 }); zl.textContent = '▲ ขีด 0'; svg.append(zl);
          return { svg, scrollTo: X(z) - 60 };
        };
        const ui = h('div'); body.replaceChildren(ui);
        const round = () => {
          const v = vals[k]; setObj(v); tries = 0;
          const main = Math.floor(v * 10 + 1e-6) / 10, line = Math.round((v - main) / 0.002);
          const { svg, scrollTo } = drawScale(v, k === 0 ? line : -1);
          const wrap = h('div', { style: 'overflow-x:auto;border-radius:12px;margin:8px 0;border:2px solid #ffffff33' }, svg);
          const inp = h('input', { class: 'in', inputmode: 'decimal', placeholder: 'ค่าที่อ่านได้ (cm) เช่น 3.814' });
          const fb = h('div');
          const check = () => {
            const x = parseFloat(String(inp.value).replace(',', '.')); if (isNaN(x)) return toast('พิมพ์ตัวเลขก่อน');
            tries++;
            if (Math.abs(x - v) < 0.0011) { Sound.ok(); const p = tries === 1 ? 3 : tries === 2 ? 2 : 1; pts += p; c.addXP(p, inp);
              fb.replaceChildren(h('div', { class: 'feedback ok' }, `ถูกต้อง! ${main.toFixed(2)} + (${line} × 0.002) = ${v.toFixed(3)} cm`), h('button', { class: 'btn pri big', onclick: () => { k++; k < vals.length ? round() : finish(pts >= 8 ? 3 : pts >= 5 ? 2 : 1, `อ่านเวอร์เนียร์ได้ ${pts}/9 คะแนน · บันทึกค่าให้ครบตามความละเอียดของเครื่องมือ (ทศนิยม 3 ตำแหน่งในหน่วย cm)`); } }, k + 1 < vals.length ? 'ชิ้นถัดไป →' : 'ดูผล'));
            } else { Sound.bad(); fb.replaceChildren(h('div', { class: 'feedback bad' }, tries >= 2 ? `ใบ้: สเกลหลัก ${main.toFixed(2)} cm · หาขีดเวอร์เนียร์ที่ตรงกับขีดสเกลหลักพอดี แล้วคูณ 0.002` : 'ยังไม่ถูก ดูขีด 0 ของเวอร์เนียร์ แล้วหาขีดที่ตรงกันพอดี')); }
          };
          ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ชิ้นที่ ${k + 1}/${vals.length}`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
            k === 0 ? h('div', { class: 'card' }, h('b', {}, 'ตัวอย่างจากแผน: '), 'ขีด 0 ของเวอร์เนียร์อยู่เลย 3.80 cm และขีดที่ 7 ของเวอร์เนียร์ตรงกับสเกลหลักพอดี (ขีดสีแดง) จึงได้ 3.80 + 7 × 0.002 = 3.814 cm') : h('p', { class: 'mut' }, 'เลื่อนภาพสเกลซ้าย–ขวาเพื่อหาขีดที่ตรงกันพอดี'),
            wrap, h('div', { class: 'row' }, h('div', { style: 'flex:1' }, inp), h('button', { class: 'btn pri', onclick: check }, 'ตรวจ')), fb);
          requestAnimationFrame(() => { wrap.scrollLeft = scrollTo; });
        };
        round();
        return { update(dt) { anim.update(dt); cal.rotation.y = Math.sin(performance.now() / 2500) * 0.25; } };
      },
    },
    {
      name: 'เลขนัยสำคัญ', e5: 'ใบงาน 1.2 ข้อ 3, 5, 6',
      goal: 'นับเลขนัยสำคัญ และบันทึกผลการคำนวณให้ถูกหลัก: บวกลบ → ตอบตามทศนิยมที่น้อยที่สุด · คูณหาร → ตอบตามจำนวนเลขนัยสำคัญที่น้อยที่สุด · บวกลบปริมาณที่มีความคลาดเคลื่อน → ความคลาดเคลื่อนรวมกัน',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, runQuiz } = c;
        frame([0, 0.9, 0], 3.2, 0.3);
        const digits = new THREE.Group(); digits.position.y = 0.9; world.add(digits);
        const show = (txt, sig) => {
          digits.clear(); let x = -(txt.length - 1) * 0.17;
          [...txt].forEach((ch, i) => { const isSig = sig && sig[i] === '1'; const l = label(ch, { size: 0.3, bg: isSig ? 'rgba(34,197,94,.9)' : 'rgba(255,255,255,.12)' }); l.position.x = x + i * 0.34; digits.add(l); });
        };
        show('0.3002', null);
        const Q = [
          { q: '0.3002 มีเลขนัยสำคัญกี่ตัว', a: ['4 ตัว', '5 ตัว', '3 ตัว', '1 ตัว'], ok: 0, why: 'เลข 0 หน้าตัวเลขไม่นับ แต่ 0 ที่อยู่ระหว่างตัวเลขนับ: 3 0 0 2', d: ['0.3002', '001111'] },
          { q: '3.1415 มีเลขนัยสำคัญกี่ตัว', a: ['5 ตัว', '4 ตัว', '3 ตัว', '6 ตัว'], ok: 0, why: 'ตัวเลขที่ไม่ใช่ศูนย์นับทุกตัว', d: ['3.1415', '101111'] },
          { q: '0.000000870 มีเลขนัยสำคัญกี่ตัว', a: ['3 ตัว', '2 ตัว', '9 ตัว', '10 ตัว'], ok: 0, why: 'เขียนเป็น 8.70 × 10⁻⁷ นับ 8 7 0 (ศูนย์หลังทศนิยมท้ายตัวเลขนับ)', d: ['8.70×10⁻⁷', '1011000000'] },
          { q: '6.02 × 10²³ มีเลขนัยสำคัญกี่ตัว', a: ['3 ตัว', '5 ตัว', '2 ตัว', '26 ตัว'], ok: 0, why: 'ไม่นับส่วน 10 ยกกำลัง', d: ['6.02×10²³', '1011000000'] },
          { q: 'วัดเส้นผ่านศูนย์กลางเส้นผมด้วยไมโครมิเตอร์ได้ 3.004 mm มีเลขนัยสำคัญกี่ตัว', a: ['4 ตัว', '3 ตัว', '2 ตัว', '1 ตัว'], ok: 0, d: ['3.004', '10111'] },
          { q: 'แท่งไม้ยาว 7.50 cm ต่อกับแท่งไม้ยาว 3.268 cm ได้ความยาวรวมเท่าใด (ตามหลักเลขนัยสำคัญ)', a: ['10.77 cm', '10.768 cm', '10.8 cm', '11 cm'], ok: 0, why: 'บวกลบ: ตอบตามทศนิยมน้อยที่สุด (2 ตำแหน่งจาก 7.50) 10.768 ≈ 10.77', d: ['10.77', '11011'] },
          { q: 'บีกเกอร์ใส่น้ำ 200.0 g เทน้ำออกเหลือ 125.6 g มวลน้ำที่เทออกเท่าใด', a: ['74.4 g', '74.40 g', '74 g', '74.400 g'], ok: 0, why: '200.0 − 125.6 = 74.4 (ทศนิยม 1 ตำแหน่ง)', d: ['74.4', '1101'] },
          { q: 'สี่เหลี่ยมกว้าง 3.2 cm ยาว 4.56 cm มีพื้นที่เท่าใด (ตามหลักเลขนัยสำคัญ)', a: ['15 cm²', '14.592 cm²', '14.6 cm²', '14.59 cm²'], ok: 0, why: 'คูณหาร: ตอบตามจำนวนเลขนัยสำคัญที่น้อยที่สุด (3.2 มี 2 ตัว) 14.592 ≈ 15', d: ['15', '11'] },
          { q: 'A = 7.2 ± 0.2 m และ B = 2.4 ± 0.3 m จงหา A + B', a: ['9.6 ± 0.5 m', '9.6 ± 0.1 m', '9.6 ± 0.06 m', '4.8 ± 0.5 m'], ok: 0, why: 'บวกหรือลบ: ค่าความคลาดเคลื่อนนำมารวมกันเสมอ 0.2 + 0.3 = 0.5' },
          { q: 'A = 7.2 ± 0.2 m และ B = 2.4 ± 0.3 m จงหา A − B', a: ['4.8 ± 0.5 m', '4.8 ± 0.1 m', '9.6 ± 0.5 m', '4.8 ± 0.3 m'], ok: 0, why: 'ลบกันก็ยังรวมความคลาดเคลื่อน 0.2 + 0.3 = 0.5' },
        ];
        let qi = 0;
        const q = runQuiz(body, Q, { time: 35, title: 'ข้อ',
          onAnswer: (right, i) => { const d = Q[i]; if (d && d.d) show(d.d[0], d.d[1]); },
          onEnd: (s, n) => finish(s >= 9 ? 3 : s >= 6 ? 2 : 1, `ตอบถูก ${s}/${n} ข้อ`) });
        const obs = new MutationObserver(() => { const t = body.querySelector('h2')?.textContent; const d = Q.find((x) => x.q === t); if (d && d.d && d !== obs.last) { obs.last = d; show(d.d[0], null); } });
        obs.observe(body, { childList: true, subtree: true });
        return { update(dt, t) { digits.position.y = 0.9 + Math.sin(t * 2) * 0.03; }, dispose() { obs.disconnect(); q.stop(); } };
      },
    },
    {
      name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล',
      goal: 'ทบทวนเรื่องการวัดทั้งหมด ตอบให้ถูกเพื่อทำลายคริสตัลบอส!',
      build: (c) => bossStage(c, [
        { q: 'หน่วยฐานของมวลในระบบ SI คือข้อใด', a: ['กิโลกรัม (kg)', 'กรัม (g)', 'นิวตัน (N)', 'ปอนด์'], ok: 0 },
        { q: '"แท่งไม้มีน้ำหนัก 0.20 kg" บันทึกถูกต้องหรือไม่', a: ['ไม่ถูก ควรเป็น "แท่งไม้มีมวล 0.20 kg" เพราะ kg เป็นหน่วยของมวล', 'ถูกต้องแล้ว', 'ไม่ถูก ต้องเขียนเป็นกรัม', 'ไม่ถูก ต้องเขียนเป็นนิวตันกิโลกรัม'], ok: 0 },
        { q: 'เวอร์เนียร์ในบทนี้ (50 ช่อง) อ่านละเอียดได้ถึงเท่าใด', a: ['0.002 cm', '0.1 cm', '0.01 m', '1 mm'], ok: 0 },
        { q: 'ความแม่น (accuracy) หมายถึงข้อใด', a: ['วัดได้ค่าใกล้เคียงค่าจริงมากที่สุด', 'วัดซ้ำแล้วได้ค่าเดิมทุกครั้ง', 'วัดได้เร็วที่สุด', 'เครื่องมือมีราคาแพง'], ok: 0 },
        { q: 'ความเที่ยง (precision) หมายถึงข้อใด', a: ['วัดซ้ำหลายครั้งแล้วได้ค่าเดิมหรือใกล้เคียงกัน', 'วัดได้ตรงกับค่าจริง', 'ใช้หน่วย SI', 'ไม่มีความคลาดเคลื่อน'], ok: 0 },
        { q: '101,050 มีเลขนัยสำคัญกี่ตัว', a: ['5 หรือ 6 ตัว (กำกวม ควรเขียนเป็นสัญกรณ์วิทยาศาสตร์)', '6 ตัวเสมอ', '4 ตัว', '3 ตัว'], ok: 0 },
        { q: 'ข้อใดเขียนในรูปสัญกรณ์วิทยาศาสตร์ถูกต้อง', a: ['3.0 × 10⁸ m/s', '30 × 10⁷ m/s', '0.3 × 10⁹ m/s', '300 000 000 m/s'], ok: 0 },
      ]),
    },
  ],
};

// =====================================================================================
// บทที่ 1.3 การทดลองทางฟิสิกส์
// =====================================================================================
const G = 9.8;
const L3 = {
  title: 'การทดลองทางฟิสิกส์',
  stages: [
    {
      name: 'จับเวลาลูกตก', e5: 'ใบงาน 1.3 ข้อ 1',
      goal: 'ปล่อยลูกบอลจากที่สูง 20 m แล้วกด "หยุด!" ทันทีที่ลูกบอลถึงพื้น ทำ 6 ครั้ง แล้วรายงานผลเป็น ค่าเฉลี่ย ± ความคลาดเคลื่อนของค่าเฉลี่ย โดย Δx̄ = (ค่ามากสุด − ค่าน้อยสุด) / 2',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, h, shuffle, toast } = c;
        frame([0, 1.0, 0], 3.4, 0.4);
        const HS = 0.1; // 1 m = 0.1 หน่วย
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.5, 20 * HS, 0.5), mat(0x6b7bb5)); tower.position.set(-0.4, 10 * HS, 0); world.add(tower);
        for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.01), mat(0xffe9a8, { emissive: 0x664400 })); w.position.set(-0.4 + (i % 2 ? 0.1 : -0.1), 0.25 + i * 0.27, 0.255); world.add(w); }
        const ground = new THREE.Mesh(new THREE.CircleGeometry(2, 40), mat(0x3f7a4a)); ground.rotation.x = -Math.PI / 2; world.add(ground);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 12), mat(0xff7a1a)); world.add(ball);
        const tl = label('20 m', { size: 0.14 }); tl.position.set(0.15, 20 * HS, 0); world.add(tl);
        const T = Math.sqrt(2 * 20 / G); // 2.02 s
        let state = 'idle', t0 = 0, data = [], clockEl;
        const reset = () => { ball.position.set(-0.1, 20 * HS + 0.06, 0); };
        reset();
        const ui = h('div'); body.replaceChildren(ui);
        const draw = () => {
          clockEl = h('div', { style: 'font-size:36px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums' }, '0.00 s');
          ui.replaceChildren(
            h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ครั้งที่ ${Math.min(data.length + 1, 6)}/6`), h('span', { class: 'chip' }, 'นาฬิกาจับเวลา')), clockEl,
            h('button', { class: 'btn pri big', id: 'dropBtn', style: 'min-height:70px;font-size:22px', onclick: press }, data.length >= 6 ? 'ครบ 6 ครั้งแล้ว' : '▶ ปล่อยลูกบอล'),
            h('table', { class: 'tb', style: 'margin-top:8px' }, h('tr', {}, h('th', {}, 'ครั้งที่'), ...[1, 2, 3, 4, 5, 6].map((i) => h('th', {}, i))), h('tr', {}, h('td', {}, 't (s)'), ...[0, 1, 2, 3, 4, 5].map((i) => h('td', {}, data[i] != null ? data[i].toFixed(2) : '–')))),
            data.length >= 6 ? h('button', { class: 'btn ok big', style: 'margin-top:10px', onclick: analyze }, 'วิเคราะห์ผล →') : null);
        };
        function press() {
          if (data.length >= 6) return;
          const b = ui.querySelector('#dropBtn');
          if (state === 'idle') { reset(); state = 'drop'; t0 = performance.now(); Sound.whoosh(); b.textContent = '✋ หยุด!'; b.classList.remove('pri'); b.style.background = '#e23d5a'; }
          else if (state === 'drop' || state === 'landed') {
            const t = (performance.now() - t0) / 1000; state = 'idle'; data.push(+t.toFixed(2)); Sound.tap();
            if (Math.abs(t - T) > 0.6) toast('ค่านี้ต่างจากค่าอื่นมาก ลองกดให้ตรงจังหวะที่ลูกบอลถึงพื้น', 2200);
            draw();
          }
        }
        function analyze() {
          const n = data.length, mean = data.reduce((a, b) => a + b, 0) / n, d = (Math.max(...data) - Math.min(...data)) / 2;
          const dR = d < 0.095 ? +d.toFixed(2) : +d.toFixed(1), dec = d < 0.095 ? 2 : 1, mR = +mean.toFixed(dec);
          const right = `${mR.toFixed(dec)} ± ${dR.toFixed(dec)} s`;
          const opts = shuffle([right, `${mR.toFixed(dec)} ± ${(Math.max(...data) - Math.min(...data)).toFixed(dec)} s`, `${(data.reduce((a, b) => a + b, 0)).toFixed(dec)} ± ${dR.toFixed(dec)} s`, `${data[0].toFixed(dec)} ± ${dR.toFixed(dec)} s`].filter((v, i, a) => a.indexOf(v) === i));
          ui.replaceChildren(h('div', { class: 'card' }, h('div', {}, `x̄ = (${data.map((x) => x.toFixed(2)).join(' + ')}) / ${n} = ${mean.toFixed(3)} s`), h('div', { class: 'mut' }, 'Δx̄ = (ค่ามากสุด − ค่าน้อยสุด) / 2')),
            h('h3', {}, 'ข้อใดเป็นการรายงานผลที่ถูกต้อง?'),
            ...opts.map((o) => h('button', { class: 'opt', onclick: (e) => { if (o === right) { Sound.ok(); e.currentTarget.classList.add('right'); const err = Math.abs(mean - T); setTimeout(() => finish(err < 0.15 ? 3 : 2, `ผลของเรา ${right} · ค่าตามทฤษฎี t = √(2h/g) ≈ ${T.toFixed(2)} s · ตัวอย่างในใบงาน 1.3 ได้ 2.0 ± 0.2 s`), 700); } else { Sound.bad(); e.currentTarget.classList.add('wrong'); toast('ลองคำนวณใหม่: x̄ คือผลรวมหารจำนวนครั้ง และ Δx̄ คือ (มากสุด − น้อยสุด)/2', 3000); } } }, o)));
        }
        draw();
        return { update(dt) {
          if (state === 'drop') { const t = (performance.now() - t0) / 1000; const y = 20 - 0.5 * G * t * t; if (y <= 0) { ball.position.y = 0.06; if (!this.hit) { this.hit = true; Sound.thud(0.4); } } else { this.hit = false; ball.position.y = y * HS + 0.06; } if (clockEl) clockEl.textContent = `${t.toFixed(2)} s`; if (t > 5) { state = 'idle'; toast('ช้าเกินไป ลองใหม่'); draw(); } }
        } };
      },
    },
    {
      name: 'ลากเส้นกราฟ', e5: 'ขั้นสำรวจ–อธิบาย',
      goal: 'ข้อมูลจากตาราง 1.1 (ความเร็วกับเวลา ±0.4 m/s) ลากจุดปลายทั้งสองของเส้นตรงให้ผ่านแถบความคลาดเคลื่อนให้ได้มากที่สุด แล้วหาความชันและจุดตัดแกนตั้ง',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, h, runQuiz } = c;
        frame([0, 0.5, 0], 2.6, 0.8);
        const D = [[1, 2.9], [2, 3.7], [3, 4.9], [4, 6.0], [5, 6.8], [6, 8.0]];
        // ฉาก 3 มิติ: แท่งข้อมูลยกขึ้นจากโต๊ะ
        const g = new THREE.Group(); g.position.set(-0.9, 0, 0); world.add(g);
        D.forEach(([t, v], i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, v * 0.12, 0.14), mat(0x2f7bff, { emissive: 0x0a2a66 })); b.position.set(t * 0.28, v * 0.06, 0); g.add(b); const e = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8 * 0.12, 0.02), new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.6 })); e.position.set(t * 0.28, v * 0.12, 0.09); g.add(e); });
        const xs = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.01, 0.4), mat(0x2a3570)); xs.position.set(0.9, 0, 0); g.add(xs);
        // กราฟ SVG ที่ลากได้
        const W = 340, Hh = 260, ml = 40, mb = 30, X = (t) => ml + t * (W - ml - 10) / 7, Y = (v) => Hh - mb - v * (Hh - mb - 10) / 10;
        const NS = 'http://www.w3.org/2000/svg'; const el = (n, a) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
        const svg = el('svg', { viewBox: `0 0 ${W} ${Hh}`, style: 'width:100%;max-width:460px;background:#0d1330;border-radius:14px;touch-action:none', role: 'img', 'aria-label': 'กราฟความเร็วกับเวลา' });
        for (let t = 0; t <= 7; t++) { svg.append(el('line', { x1: X(t), x2: X(t), y1: Y(0), y2: Y(10), stroke: '#ffffff18' })); const tx = el('text', { x: X(t), y: Hh - 10, 'text-anchor': 'middle', fill: '#a9b3d9', 'font-size': 12 }); tx.textContent = t; svg.append(tx); }
        for (let v = 0; v <= 10; v += 2) { svg.append(el('line', { x1: X(0), x2: X(7), y1: Y(v), y2: Y(v), stroke: '#ffffff18' })); const tx = el('text', { x: ml - 6, y: Y(v) + 4, 'text-anchor': 'end', fill: '#a9b3d9', 'font-size': 12 }); tx.textContent = v; svg.append(tx); }
        const ax = el('text', { x: W - 8, y: Hh - 22, 'text-anchor': 'end', fill: '#fff', 'font-size': 12 }); ax.textContent = 't (s)'; svg.append(ax);
        const ay = el('text', { x: ml + 4, y: 14, fill: '#fff', 'font-size': 12 }); ay.textContent = 'v (m/s)'; svg.append(ay);
        const bars = D.map(([t, v]) => { const b = el('line', { x1: X(t), x2: X(t), y1: Y(v - 0.4), y2: Y(v + 0.4), stroke: '#ffc83d', 'stroke-width': 3 }); svg.append(b); svg.append(el('circle', { cx: X(t), cy: Y(v), r: 3.5, fill: '#fff' })); return b; });
        let p0 = 3.0, p7 = 7.0; // ค่า v ที่ t=0 และ t=7
        const line = el('line', { stroke: '#22c55e', 'stroke-width': 3 }); svg.append(line);
        const hA = el('circle', { r: 12, fill: '#ff7a1a', stroke: '#fff', 'stroke-width': 2, style: 'cursor:grab' }), hB = el('circle', { r: 12, fill: '#ff7a1a', stroke: '#fff', 'stroke-width': 2, style: 'cursor:grab' });
        svg.append(hA, hB);
        const extra = el('g', {}); svg.append(extra);
        const info = h('div', { class: 'card', style: 'font-size:15px' });
        const hits = () => D.filter(([t, v]) => { const y = p0 + (p7 - p0) * t / 7; return Math.abs(y - v) <= 0.4 + 1e-9; }).length;
        const redraw = () => {
          line.setAttribute('x1', X(0)); line.setAttribute('y1', Y(p0)); line.setAttribute('x2', X(7)); line.setAttribute('y2', Y(p7));
          hA.setAttribute('cx', X(0)); hA.setAttribute('cy', Y(p0)); hB.setAttribute('cx', X(7)); hB.setAttribute('cy', Y(p7));
          const m = (p7 - p0) / 7, n = hits();
          bars.forEach((b, i) => { const [t, v] = D[i]; const y = p0 + m * t; b.setAttribute('stroke', Math.abs(y - v) <= 0.4 ? '#22c55e' : '#ffc83d'); });
          info.replaceChildren(h('div', {}, `เส้นผ่านแถบความคลาดเคลื่อน ${n}/6 จุด`), h('div', {}, `ความชัน = Δv/Δt = ${m.toFixed(2)} m/s² · ตัดแกนตั้งที่ v = ${p0.toFixed(2)} m/s`));
          go.disabled = n < 6;
        };
        let drag = null;
        const toV = (e) => { const r = svg.getBoundingClientRect(); const y = (e.clientY - r.top) * Hh / r.height; return Math.max(0, Math.min(10, (Hh - mb - y) * 10 / (Hh - mb - 10))); };
        hA.addEventListener('pointerdown', (e) => { drag = 'a'; svg.setPointerCapture(e.pointerId); });
        hB.addEventListener('pointerdown', (e) => { drag = 'b'; svg.setPointerCapture(e.pointerId); });
        svg.addEventListener('pointermove', (e) => { if (!drag) return; const v = toV(e); if (drag === 'a') p0 = v; else p7 = v; redraw(); });
        svg.addEventListener('pointerup', () => { if (drag) Sound.tap(); drag = null; });
        const go = h('button', { class: 'btn pri big', disabled: true, onclick: () => ask() }, 'ผ่านครบ 6 จุดแล้ว → ตอบคำถาม');
        const out = h('div');
        body.replaceChildren(h('p', { class: 'mut' }, 'ลากวงกลมสีส้มที่ปลายเส้น ขึ้น–ลง'), svg, info,
          h('button', { class: 'btn', style: 'width:100%;margin:6px 0', onclick: () => { extra.replaceChildren(el('line', { x1: X(0), y1: Y(1.32), x2: X(7), y2: Y(1.32 + 1.18 * 7), stroke: '#60a5fa', 'stroke-dasharray': '6 4', 'stroke-width': 2 }), el('line', { x1: X(0), y1: Y(2.44), x2: X(7), y2: Y(2.44 + 0.86 * 7), stroke: '#c084fc', 'stroke-dasharray': '6 4', 'stroke-width': 2 })); toast('เส้นประฟ้า: ความชันมากที่สุด (ตัดแกน 1.30) · เส้นประม่วง: ความชันน้อยที่สุด (ตัดแกน 2.40)', 4000); } }, '👀 แสดงเส้นความชันมากสุด/น้อยสุด (ตามแผน)'),
          go, out);
        const toast = c.toast;
        redraw();
        const ask = () => runQuiz(out, [
          { q: 'จากข้อมูลตาราง 1.1 ความชันของกราฟประมาณเท่าใด', a: ['1.0 m/s²', '1.8 m/s²', '5.3 m/s²', '0.5 m/s²'], ok: 0, why: 'เส้นตรงที่เหมาะสมมีความชันประมาณ 1.0 m/s² (จากเส้นมากสุด 1.18 และน้อยสุด 0.86)' },
          { q: 'ความชันของกราฟความเร็วกับเวลา บอกปริมาณใด', a: ['ความเร่ง', 'การกระจัด', 'มวล', 'อัตราเร็วเฉลี่ย'], ok: 0 },
          { q: 'จุดตัดแกนตั้งของกราฟนี้ (ประมาณ 1.8 m/s) มีความหมายว่าอย่างไร', a: ['ความเร็วของวัตถุที่เวลา t = 0', 'ความเร่งของวัตถุ', 'ระยะทางทั้งหมด', 'ความคลาดเคลื่อนของการวัด'], ok: 0 },
          { q: 'ทำไมต้องลากเส้นผ่านแถบความคลาดเคลื่อน แทนการลากผ่านทุกจุดพอดี', a: ['เพราะค่าที่วัดได้มีความคลาดเคลื่อน ค่าจริงอยู่ที่ใดก็ได้ในแถบนั้น', 'เพื่อให้กราฟสวยงาม', 'เพราะจุดข้อมูลผิดทั้งหมด', 'ไม่จำเป็นต้องลากเส้นตรง'], ok: 0 },
        ], { onEnd: (s, n) => finish(s === n ? 3 : s >= 3 ? 2 : 1, `ได้ความสัมพันธ์ v ≈ (1.0 ± 0.2)t + 1.8 m/s · ตอบถูก ${s}/${n}`) });
        return { update(dt, t) { g.rotation.y = Math.sin(t * 0.6) * 0.35; } };
      },
    },
    {
      name: 'ทำให้เป็นเส้นตรง', e5: 'ใบงาน 1.3 ข้อ 2',
      goal: 'ลูกตุ้มอย่างง่าย T = 2π√(l/g) ไม่เป็นเส้นตรงถ้าเขียนกราฟ T กับ l ลองเลือกแกนนอนที่ทำให้ได้กราฟเส้นตรง แล้วใช้ความชันหาค่า g',
      build(c) {
        const { THREE, world, body, finish, frame, label, mat, h, toast } = c;
        frame([0, 0.8, 0], 2.6, 0.2);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.1), mat(0x9aa6c8)); stand.position.y = 1.7; world.add(stand);
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.7, 0.05), mat(0x9aa6c8)); pole.position.set(-0.6, 0.85, 0); world.add(pole);
        const piv = new THREE.Group(); piv.position.y = 1.68; world.add(piv);
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), mat(0xffffff)); piv.add(str);
        const bob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 12), mat(0xe23d5a, { metalness: 0.4 })); piv.add(bob);
        let l = 0.5, amp = 0.25, tt = 0; const pts = [];
        const setL = (v) => { l = v; str.scale.y = l * 1.5; str.position.y = -l * 0.75; bob.position.y = -l * 1.5; };
        setL(0.5);
        const ui = h('div'); body.replaceChildren(ui);
        const slider = h('input', { type: 'range', min: 20, max: 100, step: 10, value: 50, style: 'width:100%', 'aria-label': 'ความยาวเชือก' });
        const plotBox = h('div');
        const NS = 'http://www.w3.org/2000/svg'; const el = (n, a) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
        let mode = null;
        const plot = () => {
          if (pts.length < 2) return plotBox.replaceChildren(h('p', { class: 'mut' }, 'วัดอย่างน้อย 4 ความยาวก่อน'));
          const fx = mode === 'l' ? (p) => p.l : mode === 'l2' ? (p) => p.l * p.l : (p) => Math.sqrt(p.l);
          const xs = pts.map(fx), ys = pts.map((p) => p.T), xmax = Math.max(...xs) * 1.1, ymax = 2.2;
          const W = 320, Hh = 200, X = (x) => 36 + x / xmax * (W - 46), Y = (y) => Hh - 24 - y / ymax * (Hh - 34);
          const svg = el('svg', { viewBox: `0 0 ${W} ${Hh}`, style: 'width:100%;max-width:440px;background:#0d1330;border-radius:12px' });
          svg.append(el('line', { x1: 36, y1: Y(0), x2: W - 6, y2: Y(0), stroke: '#a9b3d9' }), el('line', { x1: 36, y1: Y(0), x2: 36, y2: 8, stroke: '#a9b3d9' }));
          const lx = el('text', { x: W - 8, y: Hh - 6, 'text-anchor': 'end', fill: '#fff', 'font-size': 12 }); lx.textContent = mode === 'l' ? 'l (m)' : mode === 'l2' ? 'l² (m²)' : '√l (m^½)'; svg.append(lx);
          const ly = el('text', { x: 40, y: 14, fill: '#fff', 'font-size': 12 }); ly.textContent = 'T (s)'; svg.append(ly);
          const order = pts.map((p, i) => [xs[i], ys[i]]).sort((a, b) => a[0] - b[0]);
          svg.append(el('polyline', { points: [[0, 0], ...order].map(([x, y]) => `${X(x)},${Y(y)}`).join(' '), fill: 'none', stroke: mode === 'sq' ? '#22c55e' : '#f87171', 'stroke-width': 2.5 }));
          order.forEach(([x, y]) => svg.append(el('circle', { cx: X(x), cy: Y(y), r: 4, fill: '#ffc83d' })));
          plotBox.replaceChildren(svg, h('p', {}, mode === 'sq' ? '✅ เป็นเส้นตรงผ่านจุดกำเนิด! T = (2π/√g)·√l เทียบกับ y = mx + c จะได้ m = 2π/√g และ c = 0' : '❌ ยังโค้งอยู่ ลองแกนอื่น'));
          if (mode === 'sq') {
            const m = pts.reduce((a, p) => a + p.T * Math.sqrt(p.l), 0) / pts.reduce((a, p) => a + p.l, 0);
            const gg = (2 * Math.PI / m) ** 2;
            plotBox.append(h('div', { class: 'card' }, `ความชัน m ≈ ${m.toFixed(3)} s/m^½`), h('h3', {}, 'จาก m = 2π/√g ค่า g ที่ได้ประมาณเท่าใด?'),
              ...['9.8 m/s²', '2.0 m/s²', '6.3 m/s²', '19.6 m/s²'].map((o, i) => h('button', { class: 'opt', onclick: (e) => { if (i === 0) { Sound.ok(); e.currentTarget.classList.add('right'); setTimeout(() => finish(tries <= 1 ? 3 : 2, `g = (2π/m)² ≈ ${gg.toFixed(2)} m/s² · เปลี่ยนสมการที่ไม่เป็นเส้นตรงให้อยู่ในรูป y = mx + c แล้วหาค่าจากความชันได้`), 700); } else { Sound.bad(); e.currentTarget.classList.add('wrong'); } } }, o)));
          }
        };
        let tries = 0;
        const draw = () => {
          ui.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, `ความยาวเชือก l = ${(l).toFixed(2)} m`), h('span', { class: 'chip' }, `วัดแล้ว ${pts.length} ค่า`)), slider,
            h('button', { class: 'btn pri', style: 'width:100%;margin-top:6px', onclick: measure }, '⏱️ วัดคาบ T (เฉลี่ยจาก 10 รอบ)')),
            h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'l (m)'), h('th', {}, 'T (s)')), ...pts.map((p) => h('tr', {}, h('td', {}, p.l.toFixed(2)), h('td', {}, p.T.toFixed(2))))),
            pts.length >= 4 ? h('div', {}, h('h3', {}, 'เลือกแกนนอนของกราฟ (แกนตั้งคือ T)'), h('div', { class: 'grid3' }, ...[['l', 'l'], ['l2', 'l²'], ['sq', '√l']].map(([k, t]) => h('button', { class: 'btn' + (mode === k ? ' ok' : ''), onclick: () => { mode = k; tries++; Sound.tap(); draw(); } }, t)))) : null,
            mode ? plotBox : null);
          if (mode) plot();
        };
        slider.oninput = () => { setL(slider.value / 100); draw(); };
        function measure() {
          if (pts.find((p) => Math.abs(p.l - l) < 1e-6)) return toast('ความยาวนี้วัดแล้ว ลองเปลี่ยนความยาว');
          const T = 2 * Math.PI * Math.sqrt(l / G) * (1 + (Math.random() - 0.5) * 0.02);
          pts.push({ l, T }); pts.sort((a, b) => a.l - b.l); Sound.coin(); draw();
        }
        draw();
        return { update(dt) { tt += dt; piv.rotation.z = amp * Math.cos(Math.sqrt(G / l) * tt); } };
      },
    },
    {
      name: 'บอสท้ายบท', boss: true, e5: 'ขั้นประเมินผล',
      goal: 'ทบทวนการทดลองและการวิเคราะห์กราฟ ตอบให้ถูกเพื่อทำลายคริสตัลบอส!',
      build: (c) => bossStage(c, [
        { q: 'วัดเวลาการตก 6 ครั้งได้ 2.2, 2.1, 1.9, 2.1, 1.8, 2.0 s ควรรายงานผลอย่างไร', a: ['2.0 ± 0.2 s', '2.0 ± 0.4 s', '12.1 ± 0.2 s', '2.2 ± 0.1 s'], ok: 0, why: 'x̄ = 12.1/6 = 2.02 ≈ 2.0 s และ Δx̄ = (2.2 − 1.8)/2 = 0.2 s' },
        { q: 'ความชันของกราฟเส้นตรงหาได้จากข้อใด', a: ['Δy / Δx', 'Δx / Δy', 'y × x', 'พื้นที่ใต้กราฟ'], ok: 0 },
        { q: 'กราฟความเร็วกับเวลา ความชันเท่ากับ 0.5 m/s² หมายความว่าอย่างไร', a: ['วัตถุมีความเร่ง 0.5 m/s²', 'วัตถุมีความเร็วคงตัว 0.5 m/s', 'วัตถุหยุดนิ่ง', 'วัตถุเคลื่อนที่ได้ 0.5 m'], ok: 0 },
        { q: 'สมการ T = 2π√(l/g) ควรเขียนกราฟระหว่างปริมาณใดจึงได้เส้นตรง', a: ['T กับ √l', 'T กับ l', 'T กับ l²', 'T² กับ g'], ok: 0 },
        { q: 'สมการเส้นตรงทั่วไปคือข้อใด', a: ['y = mx + c', 'y = mx²', 'y = m/x', 'y = c'], ok: 0 },
        { q: 'การทำการทดลองซ้ำหลายครั้งแล้วหาค่าเฉลี่ย มีประโยชน์อย่างไร', a: ['ลดผลของความคลาดเคลื่อนแบบสุ่ม ทำให้ผลน่าเชื่อถือขึ้น', 'ทำให้ไม่มีความคลาดเคลื่อนเลย', 'ทำให้ได้ค่าที่มากขึ้น', 'ไม่มีประโยชน์'], ok: 0 },
      ]),
    },
  ],
};

// ---------- จัดลำดับด่านตามขั้น 5E และเวลาในแผนการจัดการเรียนรู้ที่ 1–3
const pick = (L, name, e5) => { const st = L.stages.find((x) => x.name === name); if (!st) throw new Error('ไม่พบด่าน ' + name); return e5 ? { ...st, e5 } : st; };
const SPEED = (bank, key) => ({ name: 'แข่งความไว 60 วินาที', e5: 'เกมแข่งขันเดี่ยว · 5 นาที', goal: 'ทุกคนเล่นพร้อมกันบนมือถือของตัวเอง ตอบให้ได้มากที่สุดใน 60 วินาที แล้วเทียบคะแนนกันในห้อง', build: (c) => speedRun(c, bank, { key }) });
const TEAM = (bank) => ({ name: 'ศึกชิงแชมป์กลุ่ม', e5: 'เกมแข่งขันกลุ่ม · 10–15 นาที', goal: 'ครูฉายจอนี้หน้าห้อง แบ่งกลุ่ม 2–6 กลุ่ม กลุ่มที่กดกริ่งก่อนได้สิทธิ์ตอบ หอคอยคะแนนของแต่ละกลุ่มจะสูงขึ้นแบบ 3 มิติ', build: (c) => teamBattle(c, bank, { rounds: 10 }) });
const BOSS = (L, e5) => ({ ...L.stages.find((x) => x.boss), e5 });
L1.stages = [
  P1_DISCUSS,
  pick(L1, 'กล่องปริศนา', 'ขั้นที่ 2 สำรวจและค้นหา · 50 นาที'),
  P1_MATCH,
  pick(L1, 'กล่องจำลอง', 'ขั้นที่ 4 ขยายความรู้ · 35 นาที'),
  pick(L1, 'ฟิสิกส์ 2 ยุค', 'ขั้นที่ 4 ขยายความรู้ · ใบงาน 1.1 ข้อ 5'),
  pick(L1, 'วิทยาศาสตร์คืออะไร', 'ขั้นที่ 4 ขยายความรู้ · ใบงาน 1.1 ข้อ 2–3'),
  SPEED(BANK1, '1-1'), TEAM(BANK1),
  BOSS(L1, 'ขั้นที่ 5 ประเมินผล · 15 นาที'),
];
L2.stages = [
  pick(L2, 'คืบใครคืบมัน', 'ขั้นที่ 1 สร้างความสนใจ · 15 นาที'),
  P2_DISCUSS,
  pick(L2, 'เวอร์เนียร์ 3 มิติ', 'ขั้นที่ 2 สำรวจและค้นหา · 45 นาที'),
  P2_MICRO,
  pick(L2, 'หน่วยฐาน SI', 'ขั้นที่ 3 อธิบายและลงข้อสรุป · 40 นาที'),
  pick(L2, 'คำนำหน้าหน่วย', 'ขั้นที่ 3 อธิบาย · ใบงาน 1.2 ข้อ 1'),
  P2_DENSITY,
  P2_THAI,
  pick(L2, 'เลขนัยสำคัญ', 'ขั้นที่ 4 ขยายความรู้ · ใบงาน 1.2 ข้อ 3, 5, 6'),
  SPEED(BANK2, '1-2'), TEAM(BANK2),
  BOSS(L2, 'ขั้นที่ 5 ประเมินผล · 15 นาที'),
];
L3.stages = [
  P3_DISCUSS, P3_RULER,
  pick(L3, 'ลากเส้นกราฟ', 'ขั้นที่ 2–3 สำรวจ อธิบาย และลงข้อสรุป · 85 นาที'),
  pick(L3, 'จับเวลาลูกตก', 'ขั้นที่ 4 ขยายความรู้ · 25 นาที (ใบงาน 1.3 ข้อ 1)'),
  pick(L3, 'ทำให้เป็นเส้นตรง', 'ขั้นที่ 4 ขยายความรู้ · ใบงาน 1.3 ข้อ 2'),
  SPEED(BANK3, '1-3'), TEAM(BANK3),
  BOSS(L3, 'ขั้นที่ 5 ประเมินผล · 25 นาที (ก่อนทำแบบทดสอบหลังเรียน)'),
];
export const LESSONS = [L1, L2, L3];
