// ด่านเพิ่มของหน่วยที่ 1 ให้ครบทุกขั้นในแผนที่ 1–3 + คลังคำถามสำหรับเกมแข่งขัน
import { Sound } from './app.js';
import { discuss } from './arena.js';

const svgNS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, txt) => { const e = document.createElementNS(svgNS, n); for (const [x, y] of Object.entries(a)) e.setAttribute(x, y); if (txt != null) e.textContent = txt; return e; };
const ease = (t) => t * t * (3 - 2 * t);
function tw() { const L = []; return { get busy() { return L.length > 0; }, add(d, f, done) { L.push({ t: 0, d, f, done }); }, update(dt) { for (let i = L.length - 1; i >= 0; i--) { const a = L[i]; a.t = Math.min(a.d, a.t + dt); a.f(a.t / a.d); if (a.t >= a.d) { L.splice(i, 1); a.done && a.done(); } } } }; }
const num = (s) => parseFloat(String(s).replace(',', '.').replace(/\s/g, ''));
const stars3 = (pts, max) => (pts >= max * 0.8 ? 3 : pts >= max * 0.5 ? 2 : 1);

// ===================== แผนที่ 1 =====================
export const P1_DISCUSS = {
  name: 'ห้องอภิปราย: ความรู้มาจากไหน', e5: 'ขั้นที่ 1 สร้างความสนใจ · 25 นาที',
  goal: 'อภิปรายที่มาของความรู้ทางวิทยาศาสตร์ตั้งแต่อดีตถึงปัจจุบัน ตามประเด็นในแผน (ครูฉายขึ้นจอ เปิดเวลาประเด็นละ 3 นาที ตอบอย่างอิสระ)',
  build: (c) => discuss(c, { topic: 'ที่มาของความรู้ทางวิทยาศาสตร์', minutes: 3, icon: '🔭', items: [
    { q: 'ความรู้ ทฤษฎี หลักการ หรือกฎทางวิทยาศาสตร์ที่นักเรียนรู้จักมีอะไรบ้าง', hint: 'เช่น กฎการเคลื่อนที่ของนิวตัน กฎความโน้มถ่วงสากล ทฤษฎีสัมพันธภาพของไอน์สไตน์ หลักของอาร์คิมิดีส กฎของโอห์ม' },
    { q: 'นักวิทยาศาสตร์มีวิธีการในการได้มาซึ่งความรู้ ทฤษฎี หลักการ หรือกฎทางวิทยาศาสตร์อย่างไร', hint: 'การสังเกต การตั้งสมมติฐาน การทดลอง การเก็บข้อมูลมาวิเคราะห์ การสร้างแบบจำลองทางความคิด แล้วลงข้อสรุป (วิธีการทางวิทยาศาสตร์)' },
    { q: 'ความรู้ ทฤษฎี หลักการ หรือกฎทางวิทยาศาสตร์ มีการเปลี่ยนแปลงและพัฒนาอย่างไร', hint: 'ความรู้เปลี่ยนได้เมื่อมีหลักฐานใหม่ เช่น จากแนวคิดของอริสโตเติล → กาลิเลโอ → นิวตัน → ไอน์สไตน์ หรือแบบจำลองอะตอมที่พัฒนาต่อเนื่อง' },
    { q: 'ความรู้ทางวิทยาศาสตร์ มีผลต่อการแสวงหาความรู้ใหม่ในสาขาอื่น และการพัฒนาเทคโนโลยีอย่างไร', hint: 'เช่น ความรู้ไฟฟ้าและแม่เหล็ก → มอเตอร์ เครื่องกำเนิดไฟฟ้า; ฟิสิกส์ควอนตัม → ทรานซิสเตอร์ คอมพิวเตอร์ มือถือ; รังสีเอกซ์ → การแพทย์' },
  ] }),
};

export const P1_MATCH = {
  name: 'ถอดรหัสกล่องปริศนา', e5: 'ขั้นที่ 3 อธิบายและลงข้อสรุป · 25 นาที',
  goal: 'เปรียบเทียบกิจกรรมกล่องปริศนากับการได้มาซึ่งความรู้ทางวิทยาศาสตร์ แตะการ์ดซ้ายแล้วแตะคู่ทางขวาให้ครบ',
  build(c) {
    const { THREE, world, body, finish, frame, label, mat, h, runMatch, starsFromMiss } = c;
    frame([0, 0.8, 0], 3.0, 0.5);
    const A = tw();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.45), mat(0xb8c2cc, { metalness: 0.85, roughness: 0.3 })); box.position.y = 0.8; world.add(box);
    const q = label('❓', { size: 0.3, bg: null }); q.position.set(0, 0.8, 0.3); world.add(q);
    const tags = ['การสังเกต', 'การจำแนกประเภท', 'การตั้งสมมติฐาน', 'การตีความหมายข้อมูลและลงข้อสรุป', 'การสร้างแบบจำลอง'].map((t, k) => { const l = label(t, { size: 0.1 }); world.add(l); l.userData.a = k / 5 * Math.PI * 2; l.visible = false; return l; });
    let shown = 0;
    const ui = h('div'); body.replaceChildren(ui);
    runMatch(ui, [
      ['ของที่อยู่ในกล่องปริศนา', 'ความรู้และคำอธิบายปรากฏการณ์ธรรมชาติที่ต้องการค้นพบ'],
      ['ยก เขย่า พลิก เอียงกล่อง แล้วจดเสียงและน้ำหนัก', 'การสังเกต'],
      ['แบ่งของเป็นพวกที่กลิ้งได้ กับพวกที่กลิ้งไม่ได้', 'การจำแนกประเภท'],
      ['คิดว่า "ข้างในน่าจะเป็นลูกแก้ว"', 'การตั้งสมมติฐาน'],
      ['นำผลการสังเกตมาแปลความหมายแล้วสรุปว่าคืออะไร', 'การตีความหมายข้อมูลและลงข้อสรุป'],
      ['สร้างกล่องใบใหม่ใส่ของที่คิดว่าใช่ แล้วทดสอบเทียบ', 'การสร้างแบบจำลอง'],
    ], { prompt: 'กิจกรรมกล่องปริศนาเปรียบได้กับอะไรในการค้นหาความรู้ทางวิทยาศาสตร์?', onEnd: (miss) => {
      ui.replaceChildren(h('div', { class: 'card', style: 'border-color:#22c55e' }, h('b', {}, '📌 ข้อสรุปตามแผน: '), 'กิจกรรมกล่องปริศนาเปรียบได้กับการได้มาซึ่งความรู้ทางวิทยาศาสตร์ ของในกล่องคือความรู้ที่นักวิทยาศาสตร์ต้องการค้นพบ วิธีที่ใช้รวบรวมข้อมูล เช่น ยก เขย่า พลิก เอียง แล้วนำผลมาตีความหมายและลงข้อสรุป เปรียบได้กับกระบวนการทางวิทยาศาสตร์ ได้แก่ การสังเกต การจำแนกประเภท การตั้งสมมติฐาน การตีความหมายข้อมูลและลงข้อสรุป และการสร้างแบบจำลอง'),
        h('button', { class: 'btn pri big', onclick: () => finish(starsFromMiss(miss, 0, 2), `จับคู่ครบ 6 คู่ พลาด ${miss} ครั้ง`) }, 'บันทึกผล ✅'));
    } });
    const obs = new MutationObserver(() => { const n = ui.querySelectorAll('.done,.ok').length; if (n > shown) { shown = n; tags.forEach((t, k) => { if (k < Math.min(5, Math.floor(n / 2))) t.visible = true; }); Sound.tap(); } });
    obs.observe(ui, { subtree: true, attributes: true, childList: true });
    return { update(dt, t) { A.update(dt); box.rotation.y += dt * 0.5; tags.forEach((l) => { const a = l.userData.a + t * 0.4; l.position.set(Math.cos(a) * 1.1, 0.8 + Math.sin(a * 2) * 0.15, Math.sin(a) * 0.5); }); }, dispose() { obs.disconnect(); } };
  },
};

export const BANK1 = [
  { q: 'ฟิสิกส์ศึกษาเกี่ยวกับสิ่งใด', a: ['สสาร พลังงาน อันตรกิริยาระหว่างสสารกับพลังงาน และแรงพื้นฐานในธรรมชาติ', 'พฤติกรรมของสิ่งมีชีวิต', 'สังคมและเศรษฐกิจ', 'ตัวเลขอย่างเดียว'], ok: 0 },
  { q: 'วิชาใดเป็นวิทยาศาสตร์กายภาพ', a: ['ดาราศาสตร์', 'สัตววิทยา', 'จิตวิทยา', 'เศรษฐศาสตร์'], ok: 0 },
  { q: 'วิชาใดเป็นวิทยาศาสตร์ชีวภาพ', a: ['จุลชีววิทยา', 'เคมี', 'ธรณีวิทยา', 'ฟิสิกส์'], ok: 0 },
  { q: 'วิชาใดไม่จัดอยู่ในวิทยาศาสตร์ธรรมชาติ', a: ['คณิตศาสตร์', 'ฟิสิกส์', 'เคมี', 'ดาราศาสตร์'], ok: 0 },
  { q: 'ขั้นแรกของวิธีการทางวิทยาศาสตร์คือ', a: ['กำหนดปัญหา', 'ตั้งสมมติฐาน', 'สรุปผล', 'วิเคราะห์ข้อมูล'], ok: 0 },
  { q: 'ลำดับใดถูกต้อง', a: ['กำหนดปัญหา → ตั้งสมมติฐาน → ตรวจสอบ → วิเคราะห์ → สรุป', 'ตั้งสมมติฐาน → กำหนดปัญหา → สรุป → ตรวจสอบ → วิเคราะห์', 'สรุป → วิเคราะห์ → ตรวจสอบ → ตั้งสมมติฐาน → กำหนดปัญหา', 'ตรวจสอบ → สรุป → ตั้งสมมติฐาน → วิเคราะห์ → กำหนดปัญหา'], ok: 0 },
  { q: '"ทฤษฎีสัมพันธภาพ" อยู่ในยุคใด', a: ['ฟิสิกส์ยุคใหม่', 'ฟิสิกส์ดั้งเดิม'], ok: 0 },
  { q: '"การสั่นและคลื่นเสียง" อยู่ในยุคใด', a: ['ฟิสิกส์ดั้งเดิม', 'ฟิสิกส์ยุคใหม่'], ok: 0 },
  { q: '"ปรากฏการณ์โฟโตอิเล็กทริก" อยู่ในยุคใด', a: ['ฟิสิกส์ยุคใหม่', 'ฟิสิกส์ดั้งเดิม'], ok: 0 },
  { q: '"ไฟฟ้าและแม่เหล็ก" อยู่ในยุคใด', a: ['ฟิสิกส์ดั้งเดิม', 'ฟิสิกส์ยุคใหม่'], ok: 0 },
  { q: '"นิวเคลียสของอะตอม" อยู่ในยุคใด', a: ['ฟิสิกส์ยุคใหม่', 'ฟิสิกส์ดั้งเดิม'], ok: 0 },
  { q: '"ความร้อน" อยู่ในยุคใด', a: ['ฟิสิกส์ดั้งเดิม', 'ฟิสิกส์ยุคใหม่'], ok: 0 },
  { q: 'ในกล่องปริศนา การยก เขย่า พลิก เอียงกล่อง เปรียบได้กับ', a: ['การสังเกต', 'การสร้างแบบจำลอง', 'การสรุปผล', 'การกำหนดปัญหา'], ok: 0 },
  { q: 'การสร้างกล่องใบใหม่ใส่ของแล้วทดสอบเทียบ เปรียบได้กับ', a: ['การสร้างแบบจำลอง/การทดลองเทียบเคียงธรรมชาติ', 'การจำแนกประเภท', 'การสังเกต', 'การตั้งชื่อ'], ok: 0 },
  { q: 'เทคโนโลยีคือ', a: ['การนำความรู้ทางวิทยาศาสตร์และศาสตร์อื่นมาประยุกต์เพื่อสนองความต้องการของมนุษย์', 'ความรู้ที่ได้จากธรรมชาติเท่านั้น', 'การท่องจำสูตร', 'กฎที่เปลี่ยนไม่ได้'], ok: 0 },
  { q: 'ความรู้ทางวิทยาศาสตร์เปลี่ยนแปลงได้หรือไม่', a: ['เปลี่ยนได้เมื่อมีหลักฐานใหม่ที่ดีกว่า', 'เปลี่ยนไม่ได้เลย', 'เปลี่ยนตามความเชื่อ', 'เปลี่ยนทุกวัน'], ok: 0 },
  { q: 'ความรู้ฟิสิกส์ควอนตัมนำไปสู่เทคโนโลยีใด', a: ['ทรานซิสเตอร์และคอมพิวเตอร์', 'คันโยก', 'รอก', 'กังหันน้ำ'], ok: 0 },
];

// ===================== แผนที่ 2 =====================
export const P2_DISCUSS = {
  name: 'ห้องอภิปราย: ความคลาดเคลื่อน', e5: 'ขั้นที่ 1 สร้างความสนใจ · 15 นาที',
  goal: 'หลังวัดด้วยคืบและไม้บรรทัดแล้ว ร่วมกันอภิปรายตามประเด็นในแผน ประเด็นละ 2 นาที',
  build: (c) => discuss(c, { topic: 'การวัดและความคลาดเคลื่อน', minutes: 2, icon: '📏', items: [
    { q: 'การวัดปริมาณใด ๆ มีความคลาดเคลื่อนเกิดขึ้นเสมอไปหรือไม่', hint: 'มีเสมอ การวัดทุกครั้งมีความไม่แน่นอน เราลดได้แต่ทำให้เป็นศูนย์ไม่ได้' },
    { q: 'ปัจจัยใดบ้างที่มีผลต่อความคลาดเคลื่อนในการวัด', hint: 'เครื่องมือวัด (ความละเอียด) วิธีการวัด ความสามารถและประสบการณ์ของผู้วัด และสภาพแวดล้อม' },
    { q: 'ยกตัวอย่างผลกระทบที่อาจเกิดขึ้นได้จากความคลาดเคลื่อนในการวัด', hint: 'เช่น ชิ้นส่วนเครื่องจักรประกอบไม่เข้ากัน ยาผิดขนาด ตัดผ้าหรือไม้ผิดขนาด ผลการทดลองผิดพลาด' },
  ] }),
};

// ไมโครมิเตอร์ 3 มิติ + ภาพขยายสเกล
export const P2_MICRO = {
  name: 'ไมโครมิเตอร์ 3 มิติ', e5: 'ขั้นที่ 2 สำรวจและค้นหา · 45 นาที',
  goal: 'หมุนปลอกหมุนจนแกนวัดแตะวัตถุ (ได้ยินเสียงกริ๊ก) แล้วอ่านค่า: ค่าบนปลอกสเกลหลัก (ช่องละ 0.5 mm) + ขีดบนปลอกหมุนที่ตรงเส้นอ้างอิง × 0.01 mm',
  build(c) {
    const { THREE, world, body, finish, frame, label, mat, h, toast } = c;
    frame([0, 0.6, 0], 1.6, 0.5);
    const A = tw();
    const S = 0.04; // 1 mm = 0.04 หน่วยในฉาก
    const g = new THREE.Group(); g.position.set(-0.35, 0.6, 0); world.add(g);
    const steel = mat(0xd9dee6, { metalness: 0.95, roughness: 0.22 }), paint = mat(0x2563eb, { metalness: 0.2, roughness: 0.35 });
    const fr = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 16, 48, Math.PI), paint); fr.rotation.z = Math.PI; fr.position.set(0.28, 0, 0); g.add(fr);
    const anvil = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 24), steel); anvil.rotation.z = Math.PI / 2; anvil.position.set(-0.04, 0, 0); g.add(anvil);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 32), steel); sleeve.rotation.z = Math.PI / 2; sleeve.position.set(0.85, 0, 0); g.add(sleeve);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 32), paint); hub.rotation.z = Math.PI / 2; hub.position.set(0.57, 0, 0); g.add(hub);
    const mov = new THREE.Group(); g.add(mov);
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 24), steel); spindle.rotation.z = Math.PI / 2; spindle.position.set(0.3, 0, 0); mov.add(spindle);
    const thimble = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.36, 40), mat(0xc0c7d1, { metalness: 0.9, roughness: 0.35 })); thimble.rotation.z = Math.PI / 2; thimble.position.set(1.0, 0, 0); mov.add(thimble);
    const ratchet = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 24), mat(0x9ca3af, { metalness: 0.9, roughness: 0.3 })); ratchet.rotation.z = Math.PI / 2; ratchet.position.set(1.24, 0, 0); mov.add(ratchet);
    for (let k = 0; k < 10; k++) { const kn = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.006, 0.006), mat(0x6b7280)); const a = k / 10 * Math.PI * 2; kn.position.set(1.0, Math.cos(a) * 0.07, Math.sin(a) * 0.07); kn.userData.ns = 1; mov.add(kn); }
    const obj = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 0.2), mat(0xd97706, { metalness: 0.5, roughness: 0.4 })); g.add(obj);
    const ITEMS = [['เส้นลวดทองแดง', 2.47, 0xb87333, 'cyl'], ['เหรียญ', 1.72, 0xd4af37, 'coin'], ['กระดาษ 10 แผ่น', 0.98, 0xf8fafc, 'box'], ['สไลด์แก้ว', 1.12, 0xbfe3ff, 'box'], ['ลูกปืนเม็ดเล็ก', 4.76, 0xcbd5e1, 'ball']];
    let k = 0, pts = 0, tries = 0, gap = 8, touched = false, cur = null;
    const place = (it) => {
      g.remove(obj.userData.m || obj); obj.visible = false;
      const [nm, v, col, sh] = it; let m;
      if (sh === 'cyl') { m = new THREE.Mesh(new THREE.CylinderGeometry(v * S / 2, v * S / 2, 0.5, 20), mat(col, { metalness: 0.9, roughness: 0.3 })); }
      else if (sh === 'coin') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, v * S, 40), mat(col, { metalness: 0.95, roughness: 0.25 })); m.rotation.z = Math.PI / 2; }
      else if (sh === 'ball') { m = new THREE.Mesh(new THREE.SphereGeometry(v * S / 2, 24, 16), mat(col, { metalness: 1, roughness: 0.1 })); }
      else { m = new THREE.Mesh(new THREE.BoxGeometry(v * S, 0.18, 0.18), mat(col, { metalness: sh === 'box' && col === 0xbfe3ff ? 0.1 : 0, roughness: 0.2, transparent: col === 0xbfe3ff, opacity: 0.6 })); }
      if (sh === 'cyl') m.rotation.x = Math.PI / 2;
      m.position.set(v * S / 2, 0, 0); g.add(m); obj.userData.m && g.remove(obj.userData.m); obj.userData.m = m;
    };
    const setGap = (mm) => { gap = mm; mov.position.x = gap * S; thimble.rotation.x = -gap / 0.5 * Math.PI * 2; ratchet.rotation.x = thimble.rotation.x; };
    // ภาพขยายสเกล
    const zoom = (r) => {
      const W = 560, H = 190, px = 26, cx = 360; // ตำแหน่งขอบปลอกหมุน
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': 'ภาพขยายสเกลไมโครมิเตอร์' });
      svg.append(el('rect', { x: 0, y: 0, width: W, height: H, fill: '#eef1f5' }));
      svg.append(el('rect', { x: 0, y: 60, width: cx, height: 70, fill: '#dfe3ea', stroke: '#9aa3af' }));
      svg.append(el('line', { x1: 0, x2: cx, y1: 95, y2: 95, stroke: '#111', 'stroke-width': 2 }));
      for (let hm = 0; hm <= r * 2 + 1e-6; hm++) { const x = cx - (r - hm / 2) * px; if (x < 4) continue; const full = hm % 2 === 0; svg.append(el('line', { x1: x, x2: x, y1: 95, y2: full ? 75 : 115, stroke: '#111', 'stroke-width': 1.6 })); if (full && (hm / 2) % 5 === 0) svg.append(el('text', { x, y: 70, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }, String(hm / 2))); }
      svg.append(el('rect', { x: cx, y: 20, width: 150, height: 150, rx: 10, fill: '#c9ced6', stroke: '#6b7280' }));
      const t = (r * 100) % 50; // ขีดปลอกหมุนที่ตรงเส้นอ้างอิง
      for (let d = -8; d <= 8; d++) { const div = Math.round(t) + d; const y = 95 - (div - t) * 9; if (y < 24 || y > 166) continue; const n = ((div % 50) + 50) % 50; const big = n % 5 === 0; svg.append(el('line', { x1: cx, x2: cx + (big ? 34 : 20), y1: y, y2: y, stroke: '#111', 'stroke-width': 1.5 })); if (big) svg.append(el('text', { x: cx + 40, y: y + 5, 'font-size': 14, 'font-weight': 700 }, String(n))); }
      svg.append(el('text', { x: 8, y: 22, 'font-size': 13, fill: '#555' }, 'mm (บน = ทุก 1 mm, ล่าง = ครึ่งมิลลิเมตร)'));
      return svg;
    };
    const ui = h('div'); body.replaceChildren(ui);
    const zbox = h('div', { style: 'border-radius:12px;overflow:hidden;margin:8px 0;border:2px solid #ffffff33' });
    const round = () => {
      cur = ITEMS[k]; place(cur); tries = 0; touched = false; setGap(cur[1] + 6);
      const sl = h('input', { type: 'range', min: 0, max: 1, step: 0.001, value: 1, style: 'width:100%' });
      const inp = h('input', { class: 'in', inputmode: 'decimal', placeholder: 'ค่าที่อ่านได้ (mm) เช่น 2.47', disabled: true });
      const fb = h('div');
      const read = () => { zbox.replaceChildren(zoom(gap)); };
      sl.oninput = () => { const want = cur[1] + (+sl.value) * 6; const g2 = Math.max(cur[1], want); if (g2 <= cur[1] + 1e-6 && !touched) { touched = true; Sound.tone(2200, 0.03, 'square', 0.12); Sound.tone(2600, 0.03, 'square', 0.1, 0.05); inp.disabled = false; toast('กริ๊ก! แกนวัดแตะวัตถุแล้ว อ่านค่าได้เลย'); } setGap(g2); read(); };
      const check = () => { const x = num(inp.value); if (isNaN(x)) return toast('พิมพ์ตัวเลขก่อน'); tries++;
        const main = Math.floor(cur[1] * 2 + 1e-6) / 2, div = Math.round((cur[1] - main) * 100);
        if (Math.abs(x - cur[1]) < 0.006) { Sound.ok(); const p = tries === 1 ? 3 : tries === 2 ? 2 : 1; pts += p; c.addXP(p, inp);
          fb.replaceChildren(h('div', { class: 'feedback ok' }, `ถูกต้อง! ปลอกสเกลหลัก ${main.toFixed(1)} mm + ขีดที่ ${div} × 0.01 = ${cur[1].toFixed(2)} mm`), h('button', { class: 'btn pri big', onclick: () => { k++; k < ITEMS.length ? round() : finish(stars3(pts, ITEMS.length * 3), `อ่านไมโครมิเตอร์ได้ ${pts}/${ITEMS.length * 3} คะแนน`); } }, k + 1 < ITEMS.length ? 'ชิ้นต่อไป →' : 'ดูผล'));
        } else { Sound.bad(); fb.replaceChildren(h('div', { class: 'feedback bad' }, tries >= 2 ? `ใบ้: ปลอกสเกลหลักอ่านได้ ${main.toFixed(1)} mm แล้วดูขีดบนปลอกหมุนที่ตรงเส้นกลาง` : 'ยังไม่ถูก ดูภาพขยายอีกครั้ง (อย่าลืมเส้นครึ่งมิลลิเมตรด้านล่าง)')); } };
      ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ชิ้นที่ ${k + 1}/${ITEMS.length}: ${cur[0]}`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
        h('div', { class: 'mut' }, '🔧 เลื่อนเพื่อหมุนปลอกหมุน (ซ้ายสุด = แกนวัดแตะวัตถุ)'), sl, zbox,
        h('div', { class: 'row' }, h('div', { style: 'flex:1' }, inp), h('button', { class: 'btn pri', onclick: check }, 'ตรวจ')), fb,
        k === 0 ? h('div', { class: 'card mut' }, 'ไมโครมิเตอร์วัดได้ละเอียด 0.01 mm ปลอกหมุน 1 รอบ = 0.5 mm แบ่งเป็น 50 ขีด') : null);
      read();
    };
    round();
    return { update(dt) { A.update(dt); g.rotation.y = Math.sin(performance.now() / 3000) * 0.3; } };
  },
};

// หาความหนาแน่นของโลหะ
export const P2_DENSITY = {
  name: 'ห้องแล็บความหนาแน่น', e5: 'ขั้นที่ 3 อธิบายและลงข้อสรุป · 40 นาที',
  goal: 'วัดขนาดแท่งโลหะด้วยเวอร์เนียร์ ชั่งมวล แล้วคำนวณความหนาแน่น ρ = m/V ในหน่วย kg/m³ บันทึกตามหลักเลขนัยสำคัญ และเทียบกับค่ามาตรฐาน',
  build(c) {
    const { THREE, world, body, finish, frame, label, table, mat, h, shuffle } = c;
    frame([0, 0.35, 0], 2.0, 0.9);
    world.add(table(2.4, 1.3));
    const A = tw();
    const MET = [
      { n: 'เหล็ก', col: 0x8a9099, std: 7870, dim: [3.02, 2.01, 1.00], m: 47.8 },
      { n: 'อะลูมิเนียม', col: 0xd9dde3, std: 2700, dim: [3.00, 2.02, 1.01], m: 16.5 },
      { n: 'ทองแดง', col: 0xc26b3c, std: 8960, dim: [2.99, 2.00, 1.02], m: 54.6 },
    ];
    const blocks = MET.map((mt, k) => { const b = new THREE.Mesh(new THREE.BoxGeometry(mt.dim[0] * 0.08, mt.dim[2] * 0.08, mt.dim[1] * 0.08), mat(mt.col, { metalness: 1, roughness: mt.n === 'อะลูมิเนียม' ? 0.35 : 0.25 })); b.position.set(-0.6 + k * 0.4, 0.04 + mt.dim[2] * 0.04, 0.3); world.add(b); const l = label(mt.n, { size: 0.08 }); l.position.set(b.position.x, 0.25, 0.3); world.add(l); return b; });
    // เครื่องชั่งดิจิทัล
    const scale = new THREE.Group(); scale.position.set(0.6, 0.04, -0.15); world.add(scale);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.4), mat(0x1f2937, { metalness: 0.3, roughness: 0.4 })); base.position.y = 0.04; scale.add(base);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 40), mat(0xe5e7eb, { metalness: 1, roughness: 0.15 })); pan.position.y = 0.09; scale.add(pan);
    let disp = null; const show = (txt) => { if (disp) scale.remove(disp); disp = label(txt, { size: 0.07, bg: '#0f172a', color: '#4ade80' }); disp.position.set(0, 0.2, 0.22); scale.add(disp); };
    show('0.0 g');
    let k = 0, pts = 0;
    const ui = h('div'); body.replaceChildren(ui);
    const round = () => {
      const mt = MET[k], b = blocks[k]; const from = b.position.clone(), to = new THREE.Vector3(0.6, 0.1 + mt.dim[2] * 0.04, -0.15);
      A.add(0.9, (q) => { b.position.lerpVectors(from, to, ease(q)); b.position.y += Math.sin(q * Math.PI) * 0.25; }, () => { show(`${mt.m.toFixed(1)} g`); Sound.thud(0.2); });
      const V = mt.dim[0] * mt.dim[1] * mt.dim[2]; // cm³
      const rho = mt.m / V * 1000; // kg/m³
      const right = `${(rho / 1000).toFixed(2)} × 10³ kg/m³`;
      const opts = shuffle([right, `${Math.round(rho)}.0 kg/m³`, `${(rho / 1000).toFixed(2)} kg/m³`, `${(rho / 1000 * 1e3 / 1e2).toFixed(1)} × 10² g/cm³`]);
      const fb = h('div');
      ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `แท่งที่ ${k + 1}/3: ${mt.n}`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
        h('table', { class: 'tb' }, h('tbody', {},
          h('tr', {}, h('td', {}, 'กว้าง (เวอร์เนียร์)'), h('td', {}, `${mt.dim[1].toFixed(2)} cm`)), h('tr', {}, h('td', {}, 'ยาว (เวอร์เนียร์)'), h('td', {}, `${mt.dim[0].toFixed(2)} cm`)),
          h('tr', {}, h('td', {}, 'หนา (เวอร์เนียร์)'), h('td', {}, `${mt.dim[2].toFixed(2)} cm`)), h('tr', {}, h('td', {}, 'มวล (เครื่องชั่ง)'), h('td', {}, `${mt.m.toFixed(1)} g`)))),
        h('p', { class: 'mut' }, `V = ${mt.dim[0].toFixed(2)} × ${mt.dim[1].toFixed(2)} × ${mt.dim[2].toFixed(2)} = ${V.toFixed(2)} cm³ (เลขนัยสำคัญ 3 ตัว) · 1 g/cm³ = 1000 kg/m³`),
        h('h3', {}, 'ความหนาแน่นที่บันทึกถูกต้องคือข้อใด?'),
        ...opts.map((o) => h('button', { class: 'opt', onclick: (e) => { if (fb.childNodes.length) return; const ok = o === right; ok ? (Sound.ok(), pts += 3, c.addXP(3, e.currentTarget)) : Sound.bad(); e.currentTarget.classList.add(ok ? 'right' : 'wrong');
          const err = Math.abs(rho - mt.std) / mt.std * 100;
          fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad') }, `${ok ? '✅' : '❌'} ρ = ${mt.m.toFixed(1)} g ÷ ${V.toFixed(2)} cm³ = ${right} (มวลมีเลขนัยสำคัญ 3 ตัว จึงตอบ 3 ตัว)`),
            h('div', { class: 'card' }, `ค่ามาตรฐานของ${mt.n} = ${mt.std.toLocaleString()} kg/m³ · คลาดเคลื่อน ${err.toFixed(1)}% ${err < 3 ? 'ใกล้เคียงค่ามาตรฐาน' : 'ต่างจากค่ามาตรฐาน อาจเพราะความคลาดเคลื่อนในการวัดหรือโลหะไม่บริสุทธิ์'}`),
            h('button', { class: 'btn pri big', onclick: () => { b.position.set(-0.6 + k * 0.4, 0.04 + mt.dim[2] * 0.04, 0.3); show('0.0 g'); k++; k < MET.length ? round() : finish(stars3(pts, 9), `คำนวณความหนาแน่นถูก ${pts / 3}/3 แท่ง`); } }, k + 1 < MET.length ? 'แท่งต่อไป →' : 'ดูผล')); } }, o)), fb);
    };
    round();
    return { update(dt) { A.update(dt); } };
  },
};

// หน่วยไทย + ความแม่น/ความเที่ยง (เป้าปาลูกดอก)
export const P2_THAI = {
  name: 'หน่วยไทย & เป้าแม่น-เที่ยง', e5: 'ขั้นที่ 4 ขยายความรู้ · 35 นาที',
  goal: 'ทบทวนหน่วยวัดของไทย (2 คืบ = 1 ศอก, 4 ศอก = 1 วา, 20 วา = 1 เส้น, 400 เส้น = 1 โยชน์) แล้วจำแนกเป้าปาลูกดอกตามความแม่น (accuracy) และความเที่ยง (precision)',
  build(c) {
    const { THREE, world, body, finish, frame, label, mat, h, runQuiz, runSort } = c;
    frame([0, 0.9, 0], 3.2, 0.3);
    const boards = [];
    const KIND = [[0, 0, 0.03], [0.22, 0.12, 0.03], [0, 0, 0.2], [0.18, -0.1, 0.2]]; // [dx, dy, กระจาย]
    for (let k = 0; k < 4; k++) {
      const g = new THREE.Group(); g.position.set(-1.35 + k * 0.9, 0.95, 0); world.add(g);
      [0.38, 0.29, 0.2, 0.11, 0.04].forEach((r, j) => { const ring = new THREE.Mesh(new THREE.CircleGeometry(r, 48), mat([0x111827, 0xf8fafc, 0xdc2626, 0xf8fafc, 0xdc2626][j], { roughness: 0.7 })); ring.position.z = j * 0.002; g.add(ring); });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.02, 8, 48), mat(0x78350f)); g.add(rim);
      const [dx, dy, sp] = KIND[k];
      for (let d = 0; d < 6; d++) { const dart = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8), mat(0x94a3b8, { metalness: 0.9 })); sh.rotation.x = Math.PI / 2; sh.position.z = 0.07; dart.add(sh); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 4), mat(0x2563eb)); fl.rotation.x = -Math.PI / 2; fl.position.z = 0.15; dart.add(fl);
        const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * sp; dart.position.set(dx + Math.cos(a) * rr, dy + Math.sin(a) * rr, 0.01); g.add(dart); }
      const l = label(`เป้า ${'ABCD'[k]}`, { size: 0.11 }); l.position.set(0, -0.55, 0); g.add(l); boards.push(g);
    }
    const ui = h('div'); body.replaceChildren(ui);
    runQuiz(ui, [
      { q: '1 ศอก เท่ากับกี่คืบ', a: ['2 คืบ', '4 คืบ', '1 คืบ', '8 คืบ'], ok: 0 },
      { q: '1 วา เท่ากับกี่คืบ', a: ['8 คืบ', '4 คืบ', '2 คืบ', '6 คืบ'], ok: 0, why: '1 วา = 4 ศอก = 8 คืบ' },
      { q: '1 เส้น เท่ากับกี่ศอก', a: ['80 ศอก', '20 ศอก', '40 ศอก', '400 ศอก'], ok: 0, why: '1 เส้น = 20 วา = 80 ศอก' },
      { q: '1 โยชน์ เท่ากับกี่วา', a: ['8,000 วา', '400 วา', '2,000 วา', '20 วา'], ok: 0, why: '400 เส้น × 20 วา = 8,000 วา' },
      { q: 'ทำไมปัจจุบันต้องใช้หน่วยสากล (SI) แทนหน่วยไทย', a: ['เพื่อการสื่อสารกับนานาประเทศให้เข้าใจตรงกัน', 'เพราะหน่วยไทยผิด', 'เพราะหน่วยไทยยาวเกินไป', 'เพราะกฎหมายห้ามใช้หน่วยไทย'], ok: 0 },
    ], { title: 'หน่วยไทย', onEnd: (s1) => {
      const more = h('div'); ui.replaceChildren(h('div', { class: 'feedback ok' }, `หน่วยไทยถูก ${s1}/5 · ต่อไปดูเป้าปาลูกดอก 3 มิติด้านบน`), more);
      runSort(more, [
        { t: 'เป้า A: ลูกดอกกลุ่มแน่นตรงกลางเป้า', c: 0 }, { t: 'เป้า B: ลูกดอกกลุ่มแน่นแต่อยู่ห่างกลางเป้า', c: 1 },
        { t: 'เป้า C: ลูกดอกกระจาย แต่เฉลี่ยแล้วอยู่กลางเป้า', c: 2 }, { t: 'เป้า D: ลูกดอกกระจายและห่างกลางเป้า', c: 3 },
      ], ['แม่นและเที่ยง', 'เที่ยงแต่ไม่แม่น', 'แม่นแต่ไม่เที่ยง', 'ไม่แม่นและไม่เที่ยง'], {
        prompt: 'ความแม่น = ใกล้ค่าจริง (กลางเป้า) · ความเที่ยง = วัดซ้ำได้ค่าเดิม (กลุ่มแน่น)',
        onEnd: (ok, n) => finish(s1 + ok >= 8 ? 3 : s1 + ok >= 6 ? 2 : 1, `หน่วยไทย ${s1}/5 · จำแนกเป้า ${ok}/${n}`),
      });
    } });
    return { update(dt, t) { boards.forEach((b, k) => { b.rotation.y = Math.sin(t * 0.6 + k) * 0.25; }); } };
  },
};

export const BANK2 = [
  { q: '15 cm เท่ากับกี่เมตร', a: ['0.15 m', '1.5 m', '0.015 m', '150 m'], ok: 0 },
  { q: '789 g เท่ากับกี่กิโลกรัม', a: ['0.789 kg', '7.89 kg', '78.9 kg', '0.0789 kg'], ok: 0 },
  { q: '201 mm เท่ากับกี่เมตร', a: ['0.201 m', '2.01 m', '20.1 m', '0.0201 m'], ok: 0 },
  { q: '5 min เท่ากับกี่วินาที', a: ['300 s', '500 s', '50 s', '30 s'], ok: 0 },
  { q: '700 mC เท่ากับกี่คูลอมบ์', a: ['0.7 C', '7 C', '70 C', '0.07 C'], ok: 0 },
  { q: '1.2 kA เท่ากับกี่แอมแปร์', a: ['1,200 A', '120 A', '12 A', '0.0012 A'], ok: 0 },
  { q: '2.4 m³ เท่ากับกี่ลูกบาศก์เซนติเมตร', a: ['2.4 × 10⁶ cm³', '2.4 × 10³ cm³', '2.4 × 10² cm³', '240 cm³'], ok: 0 },
  { q: '0.3002 มีเลขนัยสำคัญกี่ตัว', a: ['4 ตัว', '5 ตัว', '3 ตัว', '1 ตัว'], ok: 0 },
  { q: '0.000000870 มีเลขนัยสำคัญกี่ตัว', a: ['3 ตัว', '2 ตัว', '9 ตัว', '10 ตัว'], ok: 0 },
  { q: '6.02 × 10²³ มีเลขนัยสำคัญกี่ตัว', a: ['3 ตัว', '23 ตัว', '26 ตัว', '2 ตัว'], ok: 0 },
  { q: 'แท่งไม้ 7.50 cm ต่อกับ 3.268 cm ยาวรวมเท่าใด (ตามหลักเลขนัยสำคัญ)', a: ['10.77 cm', '10.768 cm', '10.8 cm', '11 cm'], ok: 0, why: 'บวกลบ: ตอบตามทศนิยมน้อยสุด (2 ตำแหน่ง)' },
  { q: 'A = 7.2 ± 0.2 m, B = 2.4 ± 0.3 m แล้ว A + B เท่ากับ', a: ['9.6 ± 0.5 m', '9.6 ± 0.1 m', '4.8 ± 0.5 m', '9.6 ± 0.3 m'], ok: 0 },
  { q: 'A = 7.2 ± 0.2 m, B = 2.4 ± 0.3 m แล้ว A − B เท่ากับ', a: ['4.8 ± 0.5 m', '4.8 ± 0.1 m', '9.6 ± 0.5 m', '4.8 ± 0.2 m'], ok: 0, why: 'บวกหรือลบ ความคลาดเคลื่อนนำมาบวกกันเสมอ' },
  { q: 'หน่วยฐานของมวลในระบบ SI คือ', a: ['กิโลกรัม (kg)', 'กรัม (g)', 'นิวตัน (N)', 'ปอนด์'], ok: 0 },
  { q: 'หน่วยฐานของกระแสไฟฟ้าคือ', a: ['แอมแปร์ (A)', 'โวลต์ (V)', 'วัตต์ (W)', 'โอห์ม (Ω)'], ok: 0 },
  { q: '"น้ำอุณหภูมิ 87 °C" ถ้าเขียนในหน่วยฐาน SI จะเป็น', a: ['360 K', '87 K', '187 K', '273 K'], ok: 0 },
  { q: 'เวอร์เนียร์แคลิเปอร์ในแผนวัดได้ละเอียดช่องละเท่าใด', a: ['0.002 cm', '0.1 cm', '0.01 mm', '1 mm'], ok: 0 },
  { q: 'ไมโครมิเตอร์วัดได้ละเอียดเท่าใด', a: ['0.01 mm', '0.1 mm', '1 mm', '0.1 cm'], ok: 0 },
  { q: 'ลูกดอกกลุ่มแน่นแต่ห่างกลางเป้า แสดงว่า', a: ['เที่ยงแต่ไม่แม่น', 'แม่นแต่ไม่เที่ยง', 'แม่นและเที่ยง', 'ไม่แม่นไม่เที่ยง'], ok: 0 },
  { q: '1 วา เท่ากับกี่ศอก', a: ['4 ศอก', '2 ศอก', '8 ศอก', '20 ศอก'], ok: 0 },
];

// ===================== แผนที่ 3 =====================
export const P3_DISCUSS = {
  name: 'ห้องอภิปราย: ตัวเลขทุกตัวสำคัญเท่ากันไหม', e5: 'ขั้นที่ 1 สร้างความสนใจ · 15 นาที',
  goal: 'อภิปรายกลุ่มตามคำถามในแผน แล้วให้ตัวแทนกลุ่มนำเสนอ (ประเด็นละ 3 นาที)',
  build: (c) => discuss(c, { topic: 'การทดลองและการบันทึกข้อมูล', minutes: 3, icon: '🧪', items: [
    { q: 'การทดลองมีความสำคัญอย่างไร ขณะดำเนินการทดลองสิ่งใดที่มีความสำคัญ', hint: 'การทดลองใช้ตรวจสอบสมมติฐานและหาความสัมพันธ์ของปริมาณ ขณะทดลองต้องควบคุมตัวแปร วัดอย่างระมัดระวัง และบันทึกข้อมูลอย่างถูกต้องตรงไปตรงมา' },
    { q: 'การบันทึกข้อมูลจากเครื่องมือแบบสเกลเป็นข้อมูลเชิงปริมาณ ตัวเลขทุกตัวมีความสำคัญเท่ากันหรือต่างกันอย่างไร', hint: 'ตัวเลขที่อ่านได้จากขีดสเกลเป็นตัวเลขที่แน่นอน ส่วนตัวสุดท้ายเป็นค่าประมาณ (ไม่แน่นอน) ทุกตัวรวมกันเรียกว่าเลขนัยสำคัญ' },
  ] }),
};

// อ่านไม้บรรทัด: ตัวเลขแน่นอน + ตัวเลขประมาณ 1 ตัว
export const P3_RULER = {
  name: 'ตัวเลขตัวสุดท้ายคือค่าประมาณ', e5: 'ขั้นที่ 1 สร้างความสนใจ · เกม',
  goal: 'อ่านความยาวดินสอจากไม้บรรทัดให้มีตัวเลขแน่นอนจากขีดสเกล และประมาณค่าเพิ่ม 1 ตำแหน่ง (ไม้บรรทัดหยาบขีดละ 1 cm / ไม้บรรทัดละเอียดขีดละ 1 mm)',
  build(c) {
    const { THREE, world, body, finish, frame, label, mat, h, shuffle, toast } = c;
    frame([0, 0.3, 0], 1.6, 0.9);
    const A = tw();
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.01, 0.16), mat(0xfde68a, { map: c.tex ? c.tex('wood', 2, 1) : null, roughness: 0.5 })); ruler.position.set(0, 0.005, 0.1); world.add(ruler);
    const pencil = new THREE.Group(); world.add(pencil);
    const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), mat(0xfacc15, { roughness: 0.4 })); pb.rotation.z = Math.PI / 2; pencil.add(pb);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), mat(0xf5d0a9)); tip.rotation.z = -Math.PI / 2; pencil.add(tip);
    const R = shuffle([[8.36, 'mm'], [6.7, 'cm'], [10.24, 'mm'], [4.3, 'cm'], [7.05, 'mm']]);
    let k = 0, pts = 0, tries = 0;
    const SC = 0.1; // 1 cm = 0.1
    const ui = h('div'); body.replaceChildren(ui);
    const svgRuler = (L, kind) => {
      const W = 600, px = 48, X = (cm) => 20 + cm * px;
      const svg = el('svg', { viewBox: `0 0 ${W} 150`, width: '100%', role: 'img', 'aria-label': 'ภาพขยายไม้บรรทัด' });
      svg.append(el('rect', { x: 0, y: 0, width: W, height: 150, fill: '#1e293b' }));
      svg.append(el('rect', { x: 10, y: 70, width: W - 20, height: 70, fill: '#fde68a', rx: 6 }));
      for (let m = 0; m <= 120; m++) { const cm = m / 10; if (kind === 'cm' && m % 10) continue; const big = m % 10 === 0, mid = m % 5 === 0; svg.append(el('line', { x1: X(cm), x2: X(cm), y1: 70, y2: 70 + (big ? 30 : mid ? 20 : 12), stroke: '#111', 'stroke-width': big ? 2 : 1.2 })); if (big) svg.append(el('text', { x: X(cm), y: 122, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 }, String(cm))); }
      svg.append(el('rect', { x: X(0), y: 30, width: L * px - 16, height: 26, fill: '#facc15', stroke: '#a16207' }));
      svg.append(el('polygon', { points: `${X(L) - 16},30 ${X(L)},43 ${X(L) - 16},56`, fill: '#f5d0a9', stroke: '#a16207' }));
      svg.append(el('line', { x1: X(L), x2: X(L), y1: 20, y2: 70, stroke: '#ef4444', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
      return svg;
    };
    const round = () => {
      const [L, kind] = R[k]; tries = 0;
      pencil.position.set(-0.65 + L * SC / 2, 0.04, -0.02); pb.scale.y = L * SC - 0.08; pb.position.x = -0.04; tip.position.x = L * SC / 2 - 0.04;
      A.add(0.5, (q) => { pencil.position.y = 0.3 - 0.26 * ease(q); });
      const right = kind === 'cm' ? L.toFixed(1) : L.toFixed(2);
      const wrong = kind === 'cm' ? [Math.round(L).toFixed(0), L.toFixed(2), (L + 0.3).toFixed(1)] : [L.toFixed(1), L.toFixed(3), (L + 0.05).toFixed(2)];
      const opts = shuffle([right, ...wrong]);
      const fb = h('div');
      ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ข้อ ${k + 1}/${R.length} · ไม้บรรทัด${kind === 'cm' ? 'ขีดละ 1 cm' : 'ขีดละ 1 mm'}`), h('span', { class: 'chip' }, `คะแนน ${pts}`)),
        h('div', { style: 'border-radius:12px;overflow:hidden;margin:8px 0' }, svgRuler(L, kind)),
        h('h3', {}, 'ดินสอยาวกี่เซนติเมตร (บันทึกให้ถูกหลัก)?'),
        ...opts.map((o) => h('button', { class: 'opt', onclick: (e) => { if (fb.dataset.done) return; tries++;
          if (o === right) { fb.dataset.done = 1; Sound.ok(); const p = tries === 1 ? 3 : 1; pts += p; c.addXP(p, e.currentTarget); e.currentTarget.classList.add('right');
            fb.replaceChildren(h('div', { class: 'feedback ok' }, `✅ ${right} cm — ตัวเลข ${kind === 'cm' ? right.split('.')[0] : right.slice(0, -1)} อ่านได้แน่นอนจากขีดสเกล ส่วนตัวสุดท้าย "${right.slice(-1)}" เป็นค่าประมาณ`), h('button', { class: 'btn pri big', onclick: () => { k++; k < R.length ? round() : finish(stars3(pts, R.length * 3), `อ่านไม้บรรทัดได้ ${pts}/${R.length * 3} คะแนน`); } }, k + 1 < R.length ? 'ข้อต่อไป →' : 'ดูผล'));
          } else { Sound.bad(); e.currentTarget.classList.add('wrong'); toast(o.length > right.length ? 'ละเอียดเกินกว่าที่เครื่องมืออ่านได้ (ประมาณได้แค่ 1 ตำแหน่ง)' : 'ยังขาดตัวเลขประมาณ 1 ตำแหน่ง หรืออ่านผิด', 2400); } } }, `${o} cm`)), fb);
    };
    round();
    return { update(dt) { A.update(dt); } };
  },
};

export const BANK3 = [
  { q: 'จับเวลาวัตถุตก 6 ครั้ง ได้ 2.2, 2.1, 1.9, 2.1, 1.8, 2.0 s ค่าเฉลี่ยคือ', a: ['2.0 s', '2.1 s', '1.9 s', '12.1 s'], ok: 0 },
  { q: 'จากข้อมูลเดิม ความคลาดเคลื่อนของค่าเฉลี่ย Δt̄ = (tmax − tmin)/2 เท่ากับ', a: ['0.2 s', '0.4 s', '0.1 s', '0.3 s'], ok: 0 },
  { q: 'รายงานผลการตกแบบเสรีได้ว่า', a: ['2.0 ± 0.2 s', '2.02 ± 0.4 s', '2 s', '2.0 ± 0.4 s'], ok: 0 },
  { q: 'ความชันของกราฟ v–t ในตาราง 1.1 มีค่าประมาณ', a: ['1.0 m/s²', '1.8 m/s²', '0.5 m/s²', '4.4 m/s²'], ok: 0 },
  { q: 'กราฟตาราง 1.1 ตัดแกนตั้งที่ v ประมาณ', a: ['1.8 m/s', '1.0 m/s', '0 m/s', '2.9 m/s'], ok: 0 },
  { q: 'เส้นความชันมากสุด 1.18 และน้อยสุด 0.86 m/s² ความคลาดเคลื่อนของความชันคือ', a: ['0.16 m/s²', '0.32 m/s²', '1.02 m/s²', '0.86 m/s²'], ok: 0 },
  { q: 'สมการความสัมพันธ์ v กับ t ตามแผนคือ', a: ['v = (1.0 ± 0.2)t + (1.8 ± 0.6)', 'v = 1.8t + 1.0', 'v = (1.8 ± 0.6)t', 'v = t²'], ok: 0 },
  { q: 'จาก T = 2π√(l/g) ถ้าต้องการกราฟเส้นตรง ควรเขียนกราฟระหว่าง', a: ['T กับ √l', 'T กับ l', 'T² กับ g', 'l กับ g'], ok: 0 },
  { q: 'กราฟ T กับ √l มีความชันเท่ากับ', a: ['2π/√g', '√g/2π', '2π', 'g'], ok: 0 },
  { q: 'กราฟ v–t ผ่านจุด (2 s, 3 m/s) และ (8 s, 6 m/s) ความเร่งเท่ากับ', a: ['0.5 m/s²', '2 m/s²', '3 m/s²', '0.75 m/s²'], ok: 0, why: 'ใบงาน 1.3 ข้อ 3: (6 − 3)/(8 − 2) = 0.5' },
  { q: 'สมการเส้นตรงทั่วไปคือ', a: ['y = mx + c', 'y = x²', 'y = 1/x', 'y = mx²'], ok: 0 },
  { q: 'ไม้บรรทัดขีดละ 1 mm อ่านความยาวดินสอบันทึกแบบใดถูก', a: ['8.36 cm', '8.4 cm', '8.360 cm', '8 cm'], ok: 0 },
  { q: 'ตัวเลขตัวสุดท้ายของค่าที่อ่านจากสเกลคือ', a: ['ค่าประมาณ (ไม่แน่นอน)', 'ค่าแน่นอน', 'ค่าที่ไม่ต้องบันทึก', 'ค่าศูนย์เสมอ'], ok: 0 },
  { q: 'การเขียนเส้นตรงผ่านข้อมูล ควรทำอย่างไร', a: ['ให้ผ่านข้อมูลรวมแถบคลาดเคลื่อนมากที่สุด', 'ลากผ่านทุกจุดแบบซิกแซก', 'ลากผ่านจุดแรกและจุดสุดท้ายเท่านั้น', 'ลากผ่านจุดกำเนิดเสมอ'], ok: 0 },
];
