// โหมดแข่งขันและห้องอภิปราย ใช้ร่วมกันทุกแผน
// discuss: ครูฉายขึ้นจอ อภิปรายทีละประเด็นพร้อมจับเวลา
// teamBattle: แข่งตอบคำถามเป็นกลุ่ม (ฉายจอเดียว ครูกดให้คะแนน) มีหอคอยคะแนน 3 มิติและแท่นรับรางวัล
// speedRun: แข่งเดี่ยว 60 วินาที ตอบถูกต่อเนื่องได้คอมโบ บันทึกสถิติสูงสุดของเครื่อง
import { Sound, Voice } from './app.js';

const TEAM_COL = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0x14b8a6];
const TEAM_CSS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6'];
const ABCD = ['ก', 'ข', 'ค', 'ง', 'จ'];
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function tweens() {
  const L = [];
  return { add(d, f, done) { L.push({ t: 0, d, f, done }); }, update(dt) { for (let i = L.length - 1; i >= 0; i--) { const a = L[i]; a.t = Math.min(a.d, a.t + dt); a.f(a.t / a.d); if (a.t >= a.d) { L.splice(i, 1); a.done && a.done(); } } } };
}

// ---------- ห้องอภิปราย (ขั้นสร้างความสนใจ / อธิบายและลงข้อสรุป)
export function discuss(c, { topic, items, minutes = 2, icon = '💬' }) {
  const { THREE, world, body, finish, frame, label, mat, h } = c;
  frame([0, 0.9, 0], 3.0, 0.5);
  const A = tweens();
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 3), mat(0x60a5fa, { metalness: 0.3, roughness: 0.12, emissive: 0x1e3a8a, emissiveIntensity: 0.5 }));
  orb.position.y = 0.95; world.add(orb);
  const rings = [0, 1, 2].map((k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62 + k * 0.14, 0.012, 8, 80), mat([0xfbbf24, 0xf472b6, 0x34d399][k], { emissive: [0xfbbf24, 0xf472b6, 0x34d399][k], emissiveIntensity: 0.8 })); r.position.y = 0.95; r.rotation.x = 1.1 + k * 0.5; world.add(r); return r; });
  let i = 0, left = minutes * 60, run = false, tag = null, seen = new Set();
  const setTag = (t) => { if (tag) world.remove(tag); tag = label(t, { size: 0.15 }); tag.position.set(0, 1.85, 0); world.add(tag); };
  const clock = h('div', { class: 'chip', style: 'font-size:22px;padding:6px 14px' }, fmt(left));
  const ui = h('div'); body.replaceChildren(ui);
  const draw = () => {
    const it = items[i]; seen.add(i); setTag(`${icon} ประเด็น ${i + 1}/${items.length}`);
    A.add(0.5, (k) => orb.scale.setScalar(0.6 + 0.4 * Math.sin(k * Math.PI / 2)));
    const ans = h('div', { class: 'card', style: 'display:none;border-color:#22c55e' }, h('b', {}, '💡 แนวคำตอบ: '), it.hint);
    ui.replaceChildren(
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, topic), clock),
      h('h2', { class: 'pop', style: 'font-size:22px;line-height:1.45' }, it.q),
      h('div', { class: 'grid2' },
        h('button', { class: 'btn', onclick: () => { run = !run; Sound.tap(); } }, '⏯ เริ่ม/หยุดเวลา'),
        h('button', { class: 'btn', onclick: () => { Voice.say(it.q); } }, '🔊 อ่านคำถาม')),
      h('button', { class: 'btn', style: 'width:100%;margin-top:8px', onclick: () => { ans.style.display = 'block'; Sound.ok(); } }, '👀 เปิดแนวคำตอบ'), ans,
      h('div', { class: 'grid2', style: 'margin-top:10px' },
        h('button', { class: 'btn', disabled: i === 0, onclick: () => { i--; left = minutes * 60; run = false; draw(); } }, '← ก่อนหน้า'),
        i + 1 < items.length ? h('button', { class: 'btn pri', onclick: () => { i++; left = minutes * 60; run = false; draw(); } }, 'ประเด็นถัดไป →')
          : h('button', { class: 'btn pri', onclick: () => finish(3, `อภิปรายครบ ${items.length} ประเด็น`) }, '✅ จบการอภิปราย')));
  };
  draw();
  let acc = 0;
  return { update(dt, t) { A.update(dt); orb.rotation.y += dt * 0.4; rings.forEach((r, k) => { r.rotation.z += dt * (0.3 + k * 0.2) * (k % 2 ? -1 : 1); });
    if (run && left > 0) { left -= dt; acc += dt; if (acc > 0.25) { acc = 0; clock.textContent = fmt(Math.max(0, left)); clock.style.background = left < 15 ? '#ef4444' : ''; } if (left <= 0) { run = false; Sound.bad(); c.toast('หมดเวลาอภิปรายประเด็นนี้', 2000); } } } };
}

// ---------- ศึกชิงแชมป์กลุ่ม
export function teamBattle(c, bank, { rounds = 10, seconds = 20, title = 'ศึกชิงแชมป์' } = {}) {
  const { THREE, world, body, finish, frame, label, mat, h, shuffle, confetti } = c;
  frame([0, 0.7, 0], 3.4, 0.9);
  const A = tweens();
  const stage = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.1, 64), mat(0x1f2937, { metalness: 0.6, roughness: 0.35 })); stage.position.y = 0.05; world.add(stage);
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.02, 8, 96), mat(0xfbbf24, { emissive: 0xfbbf24, emissiveIntensity: 1.2 })); ringL.rotation.x = Math.PI / 2; ringL.position.y = 0.1; world.add(ringL);
  const crown = new THREE.Group(); const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.08, 6, 1, true), mat(0xfbbf24, { metalness: 1, roughness: 0.2, side: THREE.DoubleSide })); crown.add(cb);
  for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), mat(0xfbbf24, { metalness: 1, roughness: 0.2 })); sp.position.set(Math.cos(k / 6 * Math.PI * 2) * 0.12, 0.08, Math.sin(k / 6 * Math.PI * 2) * 0.12); crown.add(sp); }
  crown.visible = false; world.add(crown);
  let teams = [], towers = [], qs = [], qi = 0, timer = null;
  const ui = h('div'); body.replaceChildren(ui);
  const layout = () => {
    towers.forEach((t) => { world.remove(t.g); }); towers = [];
    const n = teams.length;
    teams.forEach((tm, k) => {
      const g = new THREE.Group(); const x = (k - (n - 1) / 2) * (3.4 / Math.max(n, 2)) * 0.9; g.position.set(x, 0.1, 0);
      const col = mat(TEAM_COL[k], { metalness: 0.25, roughness: 0.25, emissive: TEAM_COL[k], emissiveIntensity: 0.15 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1, 0.34), col); bar.scale.y = 0.02; bar.position.y = 0.01; g.add(bar);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), mat(0xffffff, { emissive: TEAM_COL[k], emissiveIntensity: 0.9 })); g.add(cap);
      world.add(g); towers.push({ g, bar, cap, h: 0.02, lab: null });
      setLab(k);
    });
  };
  const setLab = (k) => { const t = towers[k]; if (t.lab) t.g.remove(t.lab); t.lab = label(`${teams[k].name} ${teams[k].score}`, { size: 0.11, bg: TEAM_CSS[k] }); t.lab.position.y = t.h + 0.32; t.g.add(t.lab); };
  const grow = (k) => {
    const t = towers[k], target = 0.1 + teams[k].score / Math.max(40, rounds * 15) * 1.6, h0 = t.h;
    A.add(0.7, (q) => { t.h = h0 + (target - h0) * (1 - (1 - q) ** 3); t.bar.scale.y = t.h; t.bar.position.y = t.h / 2; t.cap.position.y = t.h + 0.1; if (t.lab) t.lab.position.y = t.h + 0.32; });
    setLab(k); lead();
  };
  const lead = () => { const best = Math.max(...teams.map((t) => t.score)); const ks = teams.map((t, k) => (t.score === best && best > 0 ? k : -1)).filter((k) => k >= 0); crown.visible = ks.length === 1; if (ks.length === 1) crown.userData.k = ks[0]; };
  // ตั้งค่าทีม
  const setup = () => {
    let n = 4;
    const names = h('div');
    const draw = () => { names.replaceChildren(...Array.from({ length: n }, (_, k) => h('input', { class: 'in', value: teams[k] ? teams[k].name : `กลุ่ม ${k + 1}`, style: `border-left:8px solid ${TEAM_CSS[k]};margin:4px 0`, 'data-k': k }))); };
    teams = []; draw();
    ui.replaceChildren(h('h2', {}, `🏆 ${title}`), h('p', { class: 'mut' }, `ฉายจอนี้ขึ้นหน้าห้อง ครูอ่านคำถาม กลุ่มที่ยกมือหรือกดกริ่งก่อนได้สิทธิ์ตอบ ถูกได้ 10 คะแนน ตอบเร็วภายใน 10 วินาทีโบนัส +5 ตอบผิดเปิดให้กลุ่มอื่นแย่งตอบ · ${Math.min(rounds, bank.length)} ข้อ ข้อละ ${seconds} วินาที`),
      h('div', { class: 'row' }, h('b', {}, 'จำนวนกลุ่ม'), ...[2, 3, 4, 5, 6].map((k) => h('button', { class: 'btn' + (k === n ? ' ok' : ''), onclick: (e) => { n = k; [...e.currentTarget.parentNode.querySelectorAll('button')].forEach((b) => b.classList.remove('ok')); e.currentTarget.classList.add('ok'); draw(); } }, k))),
      names,
      h('button', { class: 'btn pri big', style: 'margin-top:10px', onclick: () => {
        teams = [...names.querySelectorAll('input')].map((el, k) => ({ name: (el.value || `กลุ่ม ${k + 1}`).slice(0, 14), score: 0, right: 0 }));
        qs = shuffle(bank).slice(0, Math.min(rounds, bank.length)).map((q) => ({ ...q, idx: shuffle(q.a.map((_, j) => j)) })); qi = 0;
        layout(); Sound.coin(); ask();
      } }, '🚀 เริ่มการแข่งขัน'));
  };
  const scoreRow = () => h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }, ...teams.map((t, k) => h('span', { class: 'chip', style: `background:${TEAM_CSS[k]};color:#fff` }, `${t.name} ${t.score}`)));
  const ask = () => {
    clearInterval(timer);
    if (qi >= qs.length) return podium();
    const q = qs[qi]; let left = seconds, tried = new Set(), who = null, done = false; const bad = new Set();
    const bar = h('div', { class: 'timer' }, h('i', { style: 'width:100%' }));
    const fb = h('div');
    const opts = q.idx.map((k, j) => h('button', { class: 'opt', disabled: true, onclick: (e) => pick(k, e.currentTarget, j) }, `${ABCD[j]}. ${q.a[k]}`));
    const buzz = h('div', { class: 'grid2' });
    const drawBuzz = () => buzz.replaceChildren(...teams.map((t, k) => h('button', { class: 'btn', disabled: tried.has(k) || done, style: `background:${TEAM_CSS[k]};color:#fff;min-height:52px;opacity:${tried.has(k) ? 0.35 : 1};${who === k ? 'outline:4px solid #fff' : ''}`, onclick: () => { if (done) return; who = k; Sound.tone(880, 0.12, 'square', 0.15); opts.forEach((o, j) => (o.disabled = bad.has(j))); drawBuzz(); fb.replaceChildren(h('div', { class: 'feedback' }, `🔔 ${t.name} ได้สิทธิ์ตอบ เลือกคำตอบได้เลย`)); } }, `🔔 ${t.name}`)));
    const reveal = (msg, ok) => { done = true; clearInterval(timer); opts.forEach((o, j) => { o.disabled = true; if (q.idx[j] === q.ok) o.classList.add('right'); }); drawBuzz();
      fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad') }, msg + (q.why ? ` · ${q.why}` : '')), h('button', { class: 'btn pri big', onclick: () => { qi++; ask(); } }, qi + 1 < qs.length ? 'ข้อต่อไป →' : '🏆 ประกาศผล')); };
    const pick = (k, el, j) => {
      if (done || who == null) return;
      const t = teams[who];
      if (k === q.ok) { const bonus = seconds - left <= 10 ? 5 : 0; t.score += 10 + bonus; t.right++; Sound.ok(); confetti(); grow(who); reveal(`✅ ${t.name} ตอบถูก! +${10 + bonus} คะแนน`, true); }
      else { Sound.bad(); el.classList.add('wrong'); bad.add(j); tried.add(who); who = null; opts.forEach((o) => (o.disabled = true)); drawBuzz();
        if (tried.size >= teams.length || bad.size >= q.a.length - 1) reveal('❌ ไม่มีกลุ่มใดตอบถูก', false); else fb.replaceChildren(h('div', { class: 'feedback bad' }, `❌ ${t.name} ตอบผิด กลุ่มอื่นแย่งตอบได้!`)); }
    };
    ui.replaceChildren(h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'chip' }, `ข้อ ${qi + 1}/${qs.length}`), scoreRow()), bar,
      h('h2', { class: 'pop', style: 'font-size:22px;line-height:1.45' }, q.q), ...opts, h('div', { class: 'mut', style: 'margin-top:8px' }, 'กลุ่มที่กดกริ่งก่อน:'), buzz, fb);
    drawBuzz(); Voice.say(q.q);
    timer = setInterval(() => { left -= 0.25; bar.firstChild.style.width = `${Math.max(0, left / seconds) * 100}%`; if (left <= 5 && left > 0 && Math.abs(left - Math.round(left)) < 0.01) Sound.tone(660, 0.05, 'sine', 0.1);
      if (left <= 0 && !done) reveal('⏰ หมดเวลา!', false); }, 250);
  };
  const podium = () => {
    clearInterval(timer);
    const rank = teams.map((t, k) => ({ ...t, k })).sort((a, b) => b.score - a.score);
    // จัดหอคอยใหม่เป็นแท่นรับรางวัล 2-1-3
    const pos = [0, -0.9, 0.9, -1.7, 1.7, 2.4];
    rank.forEach((r, j) => { const t = towers[r.k]; const x0 = t.g.position.x, x1 = pos[j] ?? 2.4; A.add(1.0, (q) => { t.g.position.x = x0 + (x1 - x0) * q; t.g.position.z = j === 0 ? 0.25 * q : 0; }); });
    crown.visible = rank[0].score > 0; crown.userData.k = rank[0].k;
    confetti(); setTimeout(confetti, 600); Sound.win();
    const medal = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣'];
    ui.replaceChildren(h('h2', {}, `🏆 แชมป์คือ ${rank[0].name}!`),
      h('table', { class: 'tb' }, h('thead', {}, h('tr', {}, h('th', {}, 'อันดับ'), h('th', {}, 'กลุ่ม'), h('th', {}, 'ตอบถูก'), h('th', {}, 'คะแนน'))),
        h('tbody', {}, ...rank.map((r, j) => h('tr', {}, h('td', {}, medal[j]), h('td', { style: `color:${TEAM_CSS[r.k]};font-weight:800` }, r.name), h('td', {}, `${r.right} ข้อ`), h('td', {}, r.score))))),
      h('div', { class: 'grid2', style: 'margin-top:10px' }, h('button', { class: 'btn', onclick: setup }, '↻ แข่งอีกรอบ'), h('button', { class: 'btn pri', onclick: () => finish(3, `แชมป์: ${rank[0].name} ${rank[0].score} คะแนน`) }, '✅ จบการแข่งขัน')));
  };
  setup();
  return { update(dt, t) { A.update(dt); ringL.material.emissiveIntensity = 0.8 + Math.sin(t * 3) * 0.4;
    if (crown.visible && towers[crown.userData.k]) { const tw = towers[crown.userData.k]; crown.position.set(tw.g.position.x, tw.h + 0.62 + Math.sin(t * 3) * 0.04, tw.g.position.z); crown.rotation.y += dt * 1.5; }
    towers.forEach((tw) => { tw.cap.rotation.y += dt; }); }, dispose() { clearInterval(timer); } };
}

// ---------- แข่งความไว 60 วินาที (เดี่ยว)
export function speedRun(c, bank, { seconds = 60, key = 'x' } = {}) {
  const { THREE, world, body, finish, frame, label, mat, h, shuffle, confetti } = c;
  frame([0, 1.0, 0], 3.2, 0.6);
  const A = tweens();
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.1, 32), mat(0x475569, { metalness: 0.7, roughness: 0.3 })); pad.position.y = 0.05; world.add(pad);
  const rocket = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.5, 24), mat(0xf1f5f9, { metalness: 0.4, roughness: 0.2 })); rocket.add(hull);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 24), mat(0xef4444, { metalness: 0.3, roughness: 0.3 })); nose.position.y = 0.36; rocket.add(nose);
  for (let k = 0; k < 3; k++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.12), mat(0xef4444)); const a = k / 3 * Math.PI * 2; fin.position.set(Math.cos(a) * 0.13, -0.2, Math.sin(a) * 0.13); fin.rotation.y = -a; rocket.add(fin); }
  const win = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), mat(0x38bdf8, { metalness: 0.9, roughness: 0.05 })); win.position.set(0, 0.08, 0.11); rocket.add(win);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 16), new THREE.MeshBasicMaterial({ color: 0xffa31a, transparent: true, opacity: 0.85, toneMapped: false })); flame.rotation.x = Math.PI; flame.position.y = -0.4; flame.visible = false; rocket.add(flame);
  rocket.position.y = 0.36; world.add(rocket);
  const stars = new THREE.Group(); world.add(stars);
  for (let k = 0; k < 60; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set((Math.random() - 0.5) * 4, Math.random() * 4 + 0.5, -1 - Math.random()); stars.add(s); }
  const BK = `pq-best-${key}`; let best = 0; try { best = +localStorage.getItem(BK) || 0; } catch (e) {}
  let left = seconds, score = 0, combo = 0, run = false, alt = 0, q = null, pool = [], acc = 0;
  const ui = h('div'); body.replaceChildren(ui);
  const hud = h('div', { class: 'row', style: 'justify-content:space-between' });
  const drawHud = () => hud.replaceChildren(h('span', { class: 'chip', style: 'font-size:20px' }, `⏱ ${Math.ceil(left)}`), h('span', { class: 'chip', style: 'font-size:20px' }, `⭐ ${score}`), h('span', { class: 'chip' }, combo > 1 ? `🔥 คอมโบ x${Math.min(combo, 5)}` : `สถิติ ${best}`));
  const next = () => {
    if (!pool.length) pool = shuffle(bank);
    q = pool.pop(); const idx = shuffle(q.a.map((_, j) => j));
    ui.replaceChildren(hud, h('h2', { class: 'pop', style: 'font-size:20px' }, q.q), ...idx.map((k) => h('button', { class: 'opt', onclick: (e) => {
      if (!run) return;
      if (k === q.ok) { combo++; const p = 10 * Math.min(combo, 5); score += p; Sound.tone(500 + combo * 80, 0.08, 'triangle', 0.15); A.add(0.4, (t) => { rocket.position.y = 0.36 + alt + Math.sin(t * Math.PI / 2) * 0.12; }, () => { alt += 0.12; }); flame.visible = true; }
      else { combo = 0; Sound.bad(); e.currentTarget.classList.add('wrong'); left = Math.max(0, left - 3); c.toast('ผิด! เสียเวลา 3 วินาที', 900); }
      drawHud(); setTimeout(next, k === q.ok ? 120 : 400);
    } }, q.a[k])));
    drawHud();
  };
  const intro = () => {
    ui.replaceChildren(h('h2', {}, '🚀 แข่งความไว 60 วินาที'), h('p', { class: 'mut' }, 'ตอบให้ได้มากที่สุดใน 60 วินาที ตอบถูกติดกันได้คอมโบคูณคะแนนสูงสุด x5 ตอบผิดเสียเวลา 3 วินาที จรวดจะพุ่งสูงตามคะแนน แข่งกับเพื่อนว่าใครได้คะแนนสูงสุด!'),
      h('div', { class: 'card' }, `🏅 สถิติสูงสุดในเครื่องนี้: ${best} คะแนน`),
      h('button', { class: 'btn pri big', onclick: () => { left = seconds; score = 0; combo = 0; alt = 0; rocket.position.y = 0.36; run = true; Sound.coin(); next(); } }, '▶ เริ่ม!'));
  };
  const end = () => {
    run = false; flame.visible = false; const nb = score > best; if (nb) { best = score; try { localStorage.setItem(BK, String(best)); } catch (e) {} confetti(); Sound.win(); }
    ui.replaceChildren(h('h2', {}, nb ? `🎉 สถิติใหม่! ${score} คะแนน` : `หมดเวลา! ได้ ${score} คะแนน`), h('p', { class: 'mut' }, 'บอกคะแนนให้ครูหรือแคปหน้าจอไว้ แข่งกับเพื่อนในห้อง'),
      h('div', { class: 'grid2' }, h('button', { class: 'btn', onclick: intro }, '↻ เล่นอีกครั้ง'), h('button', { class: 'btn pri', onclick: () => finish(score >= 200 ? 3 : score >= 100 ? 2 : 1, `แข่งความไวได้ ${score} คะแนน (สถิติ ${best})`) }, '✅ บันทึกผล')));
  };
  intro();
  return { update(dt, t) { A.update(dt); rocket.rotation.y += dt * 0.6; flame.scale.y = 0.8 + Math.sin(t * 40) * 0.2; stars.position.y = -(alt * 0.6 % 2);
    if (run) { left -= dt; acc += dt; if (acc > 0.5) { acc = 0; drawHud(); } if (left <= 0) end(); }
    if (!run && rocket.position.y > 0.36) rocket.position.y = Math.max(0.36, rocket.position.y - dt * 0.6); }, dispose() { run = false; } };
}
