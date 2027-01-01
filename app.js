/* Mi Rutina — PWA de entrenamiento · vanilla JS, sin dependencias */
(() => {
  'use strict';

  const P = window.PROGRAM;
  const KEY = 'mirutina.v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? NaN : n; };
  const fmtKg = (n) => (Math.round(n * 100) / 100).toString().replace('.', ',');

  const ICON = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/></svg>'
  };

  /* =================== Persistencia =================== */
  const defaults = () => ({
    v: 1,
    history: {},      // { "Nombre ejercicio": [{ sid, date, ts, sets:[{kg,reps,done,pr}] }] }
    sessions: [],     // [{ sid, dayId, date, start, end, finisher }]
    runs: [],         // [{ date, ts, protocol, km, time, hr, rpe, notes }]
    tests: [],        // [{ date, fiveK, vdot }]
    warmup: {},       // { sid: [índices completados] }
    prefs: { bg: 0, variants: {}, rest: 90 }
  });

  let S = load();
  function load() {
    let s;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* vacío o corrupto */ }
    const d = defaults();
    if (!s || typeof s !== 'object') return d;
    s = Object.assign(d, s, { prefs: Object.assign(d.prefs, s.prefs || {}) });
    // Limpieza: borradores sin series completadas de días anteriores
    const t = today();
    for (const name in s.history) {
      s.history[name] = s.history[name].filter((e) => e.date === t || e.sets.some((x) => x.done));
      if (!s.history[name].length) delete s.history[name];
    }
    for (const sid in s.warmup) if (!sid.startsWith(t)) delete s.warmup[sid];
    return s;
  }
  let saveTimer;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 120); };
  function saveNow() {
    clearTimeout(saveTimer);
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('⚠️ No se pudo guardar. Exporta una copia de seguridad.'); }
  }
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  /* =================== Fechas y formato =================== */
  function today(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  function relDay(s) {
    const diff = Math.round((parseDate(today()) - parseDate(s)) / 864e5);
    if (diff === 0) return 'hoy';
    if (diff === 1) return 'ayer';
    if (diff < 7) return `hace ${diff} días`;
    return parseDate(s).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  }
  const longDate = (s) => parseDate(s).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
  }
  function parseTime(str) { // "22:30", "1:02:10" o "45" (min)
    str = String(str || '').trim().replace(',', '.');
    if (!str) return NaN;
    if (!str.includes(':')) return num(str) * 60;
    const p = str.split(':').map(Number);
    if (p.some(isNaN)) return NaN;
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
  }
  function weekStart(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }

  /* =================== Audio / vibración / wake lock =================== */
  let AC;
  function audio() {
    if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  function unlockAudio() {
    const ac = audio(); if (!ac) return;
    const b = ac.createBuffer(1, 1, 22050), src = ac.createBufferSource();
    src.buffer = b; src.connect(ac.destination); src.start(0);
  }
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, unlockAudio, { once: true, passive: true }));
  function beep(freq = 880, dur = 0.14, vol = 0.3, delay = 0) {
    const ac = audio(); if (!ac) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* iOS no soporta */ } };
  const chimeDone = () => { beep(880, 0.18, 0.35); beep(880, 0.18, 0.35, 0.25); beep(1320, 0.35, 0.35, 0.5); buzz([200, 100, 200]); };
  const chimePR = () => { [660, 880, 1100, 1320].forEach((f, i) => beep(f, 0.16, 0.3, i * 0.11)); buzz([80, 60, 80, 60, 160]); };

  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
      else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { /* no soportado */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (TM.active || R.active)) keepAwake(true); });

  /* =================== Toast =================== */
  let toastT;
  function toast(msg, ms = 2600) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }

  /* =================== Fondos =================== */
  let bgLoadToken = 0;
  function applyBg(i) {
    const list = P.backgrounds, b = list[((i % list.length) + list.length) % list.length];
    $('#bg').style.background = b.g;
    const next = $('#bg-next'), token = ++bgLoadToken;
    next.classList.remove('show');
    const img = new Image();
    img.onload = () => { if (token !== bgLoadToken) return; next.style.backgroundImage = `url("${b.img}")`; requestAnimationFrame(() => next.classList.add('show')); };
    img.onerror = () => { /* sin red: se queda el degradado artístico */ };
    img.src = b.img;
  }
  $('#btn-bg').addEventListener('click', () => {
    S.prefs.bg = (S.prefs.bg + 1) % P.backgrounds.length; save(); applyBg(S.prefs.bg);
    toast(`Fondo ${S.prefs.bg + 1}/${P.backgrounds.length}`, 1200);
  });

  /* =================== Modelo de entrenamiento =================== */
  const dayById = (id) => P.days.find((d) => d.id === id);
  const sidFor = (dayId) => `${today()}_${dayId}`;
  const variantIdx = (ex) => S.prefs.variants[ex.id] || 0;
  const exName = (ex) => ex.variants[variantIdx(ex) % ex.variants.length];
  const doneSets = (e) => (e ? e.sets.filter((s) => s.done) : []);
  const score = (s) => (s.kg > 0 ? s.kg * (1 + s.reps / 30) : s.reps / 1000); // e1RM (Epley); peso corporal por reps
  const e1rm = (s) => (s.reps === 1 ? s.kg : s.kg * (1 + s.reps / 30));

  function getEntry(name, sid, create) {
    let arr = S.history[name];
    if (!arr) { if (!create) return null; arr = S.history[name] = []; }
    let e = arr.find((x) => x.sid === sid);
    if (!e && create) { e = { sid, date: today(), ts: Date.now(), sets: [] }; arr.push(e); }
    return e || null;
  }
  function lastEntry(name, excludeSid) {
    const arr = (S.history[name] || []).filter((e) => e.sid !== excludeSid && e.sets.some((s) => s.done));
    return arr.sort((a, b) => b.ts - a.ts)[0] || null;
  }
  function bestSet(name, excludeSid) {
    let best = null;
    for (const e of S.history[name] || []) {
      if (e.sid === excludeSid) continue;
      for (const s of doneSets(e)) if (!best || score(s) > score(best.s)) best = { s, date: e.date };
    }
    return best;
  }
  function ensureSession(dayId) {
    const sid = sidFor(dayId);
    let s = S.sessions.find((x) => x.sid === sid);
    if (!s) { s = { sid, dayId, date: today(), start: Date.now(), end: null }; S.sessions.push(s); save(); }
    return s;
  }
  const M37 = [3, 4, 5, 6, 7];
  function rowCount(ex, entry) { return Math.max(ex.scheme === '37' ? 10 : ex.sets, entry ? entry.sets.length : 0); }
  function restAfter(ex, i) {
    if (ex.scheme !== '37') return ex.rest;
    if (i % 5 !== 4) return 15;
    return i === 4 ? 150 : 90;
  }
  function suggestion(ex, last) {
    const inc = ex.lower ? 5 : 2.5;
    if (!last) return { txt: ex.scheme === '37' ? 'Primera vez: usa ~70 % de tu 1RM (un peso que moverías 12-15 veces).' : 'Primera vez: elige un peso que te deje a RPE 8 (2 reps en recámara).', kg: null };
    const ds = doneSets(last);
    const topKg = Math.max(...ds.map((s) => s.kg));
    if (ex.scheme === '37') {
      const ok = ds.length >= 10 && ds.slice(0, 10).every((s, i) => s.reps >= M37[i % 5]);
      return ok
        ? { txt: `🔼 Completaste los 2 bloques: sube a ${fmtKg(topKg + inc)} kg hoy.`, kg: topKg + inc, up: true }
        : { txt: `🎯 Mantén ${fmtKg(topKg)} kg hasta completar los 2 bloques sin fallar.`, kg: topKg };
    }
    const work = ds.filter((s) => s.kg === topKg);
    const allTop = ds.length >= ex.sets && work.length >= ex.sets && work.every((s) => s.reps >= ex.reps[1]);
    if (topKg === 0) return { txt: allTop ? '🔼 Rango completado: añade lastre o una variante más difícil.' : `🎯 Suma 1 rep por serie (objetivo ${ex.reps[1]}).`, kg: null };
    return allTop
      ? { txt: `🔼 Completaste ${ex.sets}×${ex.reps[1]}: sube a ${fmtKg(topKg + inc)} kg (o la siguiente mancuerna).`, kg: topKg + inc, up: true }
      : { txt: `🎯 Mantén ${fmtKg(topKg)} kg y suma 1 rep por serie (objetivo ${ex.reps[1]} reps).`, kg: topKg };
  }
  function fmtSets(sets) {
    if (!sets.length) return '—';
    const same = sets.every((s) => s.kg === sets[0].kg);
    return same ? `${fmtKg(sets[0].kg)} kg × ${sets.map((s) => s.reps).join('·')}` : sets.map((s) => `${fmtKg(s.kg)}×${s.reps}`).join(' ');
  }

  /* =================== Router =================== */
  let curDayId = null;
  const view = $('#view');
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    window.scrollTo(0, 0);
    curDayId = null;
    $('#btn-back').hidden = !h;
    if (dayById(h)) { curDayId = h; renderDay(dayById(h)); }
    else if (h === 'run') renderRun();
    else if (h === 'history') renderHistory();
    else renderHome();
  }
  window.addEventListener('hashchange', route);
  $('#btn-back').addEventListener('click', () => { location.hash = ''; });
  $('#btn-menu').addEventListener('click', () => { location.hash = '#/history'; });
  const setHead = (t, s) => { $('#title').textContent = t; $('#subtitle').textContent = s; };

  /* =================== HOME =================== */
  function activityDates() {
    const set = new Set();
    S.sessions.forEach((s) => { if (s.end || sessionSetCount(s) > 0) set.add(s.date); });
    S.runs.forEach((r) => set.add(r.date));
    return set;
  }
  function sessionSetCount(sess) {
    const day = dayById(sess.dayId); if (!day) return 0;
    let n = 0;
    day.exercises.forEach((ex) => ex.variants.forEach((v) => { n += doneSets(getEntry(v, sess.sid)).length; }));
    return n;
  }
  function sessionVolume(sess) {
    const day = dayById(sess.dayId); if (!day) return 0;
    let v = 0;
    day.exercises.forEach((ex) => ex.variants.forEach((name) => doneSets(getEntry(name, sess.sid)).forEach((s) => { v += s.kg * s.reps; })));
    return v;
  }
  const realSessions = () => S.sessions.filter((s) => s.end || sessionSetCount(s) > 0);

  function renderHome() {
    const h = new Date().getHours();
    setHead(h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches', 'Recomposición · VO2max');
    const sess = realSessions().sort((a, b) => b.start - a.start);
    const lastGym = sess[0];
    const order = P.days.map((d) => d.id);
    const nextId = lastGym ? order[(order.indexOf(lastGym.dayId) + 1) % order.length] : order[0];
    const ws = weekStart(), dates = activityDates();
    const weekDays = Array.from({ length: 7 }, (_, i) => { const d = new Date(ws); d.setDate(d.getDate() + i); return today(d); });
    const thisWeek = weekDays.filter((d) => dates.has(d)).length;
    const runThisWeek = S.runs.some((r) => parseDate(r.date) >= ws);
    const vdot = S.tests.length ? S.tests[S.tests.length - 1].vdot : null;
    const lastOf = (id) => sess.find((s) => s.dayId === id);
    const lastRun = S.runs.slice().sort((a, b) => b.ts - a.ts)[0];

    view.innerHTML = `
      <section class="glass hero fade-in">
        <div class="small muted">Esta semana</div>
        <div class="big num">${Math.min(thisWeek, 7)}<span class="muted" style="font-size:20px"> / 4 sesiones</span></div>
        <div class="week">${weekDays.map((d, i) => `<div class="${dates.has(d) ? 'on' : ''} ${d === today() ? 'today' : ''}"><i></i>${'LMXJVSD'[i]}</div>`).join('')}</div>
        <div class="stats">
          <div class="stat"><b class="num">${sess.length}</b><span>Sesiones gym</span></div>
          <div class="stat"><b class="num">${S.runs.length}</b><span>Carreras</span></div>
          <div class="stat"><b class="num">${vdot ? vdot.toFixed(1) : '—'}</b><span>VO2max est.</span></div>
        </div>
      </section>

      <div class="section-title">Gimnasio · 45-50 min</div>
      ${P.days.map((d) => {
        const l = lastOf(d.id);
        return `<button class="glass day-card" data-go="#/${d.id}">
          <div class="day-badge" style="background:${d.color}">${d.name.slice(-1)}</div>
          <div class="grow" style="min-width:0">
            ${d.id === nextId ? '<div class="next-tag">▶ Toca hoy</div>' : ''}
            <h3>${esc(d.title)}</h3>
            <div class="meta">${esc(d.focus)}${l ? ` · ${relDay(l.date)}` : ''}</div>
          </div>
          <div class="chev">›</div>
        </button>`;
      }).join('')}

      <div class="section-title">Cardio · VO2max</div>
      <button class="glass day-card" data-go="#/run">
        <div class="day-badge" style="background:#67e8f9">🏃</div>
        <div class="grow" style="min-width:0">
          ${!runThisWeek ? '<div class="next-tag" style="color:#67e8f9">Pendiente esta semana</div>' : '<div class="next-tag" style="color:#67e8f9">✓ Hecho esta semana</div>'}
          <h3>Running · ${esc(P.runs[S.runs.length % P.runs.length].name)}</h3>
          <div class="meta">Intervalos guiados${lastRun ? ` · ${relDay(lastRun.date)}` : ''}</div>
        </div>
        <div class="chev">›</div>
      </button>

      <details class="glass card" style="margin-top:8px">
        <summary style="font-weight:700;cursor:pointer;list-style:none">📘 Claves de la recomposición</summary>
        <ul class="small muted" style="padding-left:18px;margin:10px 0 0;display:grid;gap:6px">
          <li><b style="color:var(--text)">Orden semanal ideal:</b> Día 1 · Día 2 · Running · Día 3, con al menos 1 día de descanso entre sesiones intensas de pierna y el running.</li>
          <li><b style="color:var(--text)">Doble progresión:</b> completa todas las series en el tope del rango → sube carga. La app te lo indica en cada ejercicio.</li>
          <li><b style="color:var(--text)">Proteína:</b> 1,8-2,2 g/kg/día repartida en 3-5 tomas. Es el factor nº1 para ganar músculo en déficit.</li>
          <li><b style="color:var(--text)">Déficit moderado:</b> 300-500 kcal/día. Más agresivo sacrifica músculo y rendimiento en las series.</li>
          <li><b style="color:var(--text)">Finisher:</b> úsalo 1-2 días/semana como máximo; si la fuerza cae 2 sesiones seguidas, quítalo.</li>
          <li><b style="color:var(--text)">Descarga:</b> cada 6-8 semanas, una semana con la mitad de series y RPE 6.</li>
          <li><b style="color:var(--text)">Sueño y NEAT:</b> 7-9 h y 8-10k pasos diarios multiplican los resultados.</li>
        </ul>
      </details>`;
  }

  /* =================== DÍA DE GIMNASIO =================== */
  const wuOpen = {};
  function renderDay(day) {
    setHead(day.title, `${day.name} · 45-50 min`);
    const sid = sidFor(day.id);
    const sess = S.sessions.find((s) => s.sid === sid);
    view.innerHTML = `
      <section class="glass card fade-in" id="wu">${warmupInner(day)}</section>
      <div class="section-title">Bloque principal <span class="pill">30-35 min</span>
        <button class="pill accent" data-act="rest-manual" style="margin-left:6px">⏱ Descanso</button></div>
      ${day.exercises.map((ex) => `<section class="glass card fade-in" id="ex-${ex.id}">${exInner(day, ex)}</section>`).join('')}
      <button class="btn hot block" data-act="finisher" style="min-height:66px;font-size:18px;margin-top:6px">🔥 Finisher CrossFit / Conditioning</button>
      <div class="small faint" style="text-align:center;margin-top:6px">Opcional · máx. 20 min · genera un WOD aleatorio</div>
      <div id="fin-result">${sess && sess.finisher ? finisherResultHTML(sess.finisher) : ''}</div>
      <button class="btn primary block" data-act="finish-session" style="margin-top:18px">✓ Finalizar sesión</button>`;
  }

  function warmupInner(day) {
    const sid = sidFor(day.id), done = S.warmup[sid] || [];
    const total = day.warmup.reduce((a, s) => a + s.t, 0);
    const allDone = done.length >= day.warmup.length;
    const open = wuOpen[sid] ?? !allDone;
    return `
      <button class="collapse-head" data-act="wu-toggle">
        <div class="grow"><h3>${allDone ? '✅ ' : '🔥 '}Calentamiento · ${fmt(total)}</h3>
        <div class="small muted">Movilidad dinámica + activación · ${done.length}/${day.warmup.length}</div></div>
        <span class="muted" style="font-size:20px">${open ? '▾' : '▸'}</span>
      </button>
      <div class="progress"><i style="width:${(done.length / day.warmup.length) * 100}%"></i></div>
      ${open ? `
        <button class="btn primary block" data-act="wu-start" style="margin-top:12px">▶ Iniciar calentamiento guiado (${fmt(total)})</button>
        <ul class="wu-list">${day.warmup.map((s, i) => `
          <li class="wu-item ${done.includes(i) ? 'done' : ''}" data-act="wu-check" data-i="${i}">
            <div class="wu-check">${done.includes(i) ? ICON.check : ''}</div>
            <div class="grow"><div class="wu-name">${esc(s.n)}</div><div class="wu-desc">${esc(s.d)}</div></div>
            <div class="wu-time num">${fmt(s.t)}</div>
          </li>`).join('')}</ul>` : ''}`;
  }

  function exInner(day, ex) {
    const sid = sidFor(day.id), name = exName(ex);
    const entry = getEntry(name, sid), last = lastEntry(name, sid);
    const prPrev = bestSet(name, sid);
    const curDone = doneSets(entry);
    let pr = prPrev;
    curDone.forEach((s) => { if (!pr || score(s) > score(pr.s)) pr = { s, date: today() }; });
    const sug = suggestion(ex, last);
    const lastDs = doneSets(last);
    const n = rowCount(ex, entry);
    const is37 = ex.scheme === '37';

    const presc = is37
      ? `<span class="m37-tag">MÉTODO 3/7</span> 2 bloques · 3-4-5-6-7 reps · 15 s entre mini-series · 2:30 entre bloques <button class="pill" data-act="info37">?</button>`
      : `${ex.ss ? `<span class="ss-tag">${ex.ss}</span>` : ''}<span class="num">${ex.sets} × ${ex.reps[0]}-${ex.reps[1]}</span> · RPE ${ex.rpe} · ⏱ ${fmt(ex.rest)}${ex.note ? ` · ${esc(ex.note)}` : ''}`;

    let rows = '';
    for (let i = 0; i < n; i++) {
      const s = (entry && entry.sets[i]) || {};
      const ref = lastDs[i] || lastDs[lastDs.length - 1];
      const phKg = sug.kg != null ? fmtKg(sug.kg) : ref ? fmtKg(ref.kg) : 'kg';
      const phReps = is37 ? M37[i % 5] : ref ? ref.reps : 'reps';
      const label = is37 ? `${M37[i % 5]}<small>B${Math.floor(i / 5) + 1}</small>` : s.pr ? '🏆' : i + 1;
      rows += `
        <div class="set-row ${s.done ? 'done' : ''} ${s.pr ? 'pr' : ''}" data-row="${i}">
          <div class="set-n num">${label}</div>
          <input class="inp" type="text" inputmode="decimal" autocomplete="off" data-f="kg" data-ex="${ex.id}" data-i="${i}" value="${s.kg !== undefined && s.kg !== '' ? esc(String(s.kg).replace('.', ',')) : ''}" placeholder="${phKg}" aria-label="Kilos serie ${i + 1}">
          <input class="inp" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-f="reps" data-ex="${ex.id}" data-i="${i}" value="${s.reps !== undefined && s.reps !== '' ? esc(s.reps) : ''}" placeholder="${phReps}" aria-label="Repeticiones serie ${i + 1}">
          <button class="chk" data-act="check" data-ex="${ex.id}" data-i="${i}" aria-label="Serie ${i + 1} completada">${ICON.check}</button>
        </div>`;
      if (is37 && i === 4) rows += '<div class="small faint" style="text-align:center">— 2:30 de descanso —</div>';
    }

    return `
      <div class="ex-head">
        <div class="grow" style="min-width:0">
          <h3 data-act="ex-history" data-name="${esc(name)}" style="cursor:pointer">${esc(name)}</h3>
          <div class="ex-presc">${presc}</div>
        </div>
        <button class="swap-btn" data-act="swap" data-ex="${ex.id}" aria-label="Cambiar variante">${ICON.swap}<span class="num">${variantIdx(ex) % ex.variants.length + 1}/${ex.variants.length}</span></button>
      </div>
      <div class="memory">
        <div><div class="lbl">Última sesión</div><div class="val num">${last ? fmtSets(lastDs) : '—'}</div><div class="sub">${last ? relDay(last.date) : 'Sin registros'}</div></div>
        <div class="pr"><div class="lbl">🏆 Récord (PR)</div><div class="val num">${pr ? `${fmtKg(pr.s.kg)} kg × ${pr.s.reps}` : '—'}</div><div class="sub">${pr ? (pr.s.kg > 0 ? `e1RM ${Math.round(e1rm(pr.s))} kg · ${relDay(pr.date)}` : relDay(pr.date)) : 'Aún sin PR'}</div></div>
      </div>
      <div class="hint">${esc(sug.txt)}</div>
      <div class="sets">
        <div class="set-row labels"><span>${is37 ? 'Reps' : 'Serie'}</span><span>Kg</span><span>Reps</span><span>✓</span></div>
        ${rows}
      </div>
      <div class="ex-foot">
        <button class="btn sm" data-act="add-set" data-ex="${ex.id}">＋ Serie</button>
        <button class="btn sm" data-act="ex-history" data-name="${esc(name)}">📈 Historial</button>
      </div>`;
  }
  function rerenderEx(exId) {
    const day = dayById(curDayId); if (!day) return;
    const ex = day.exercises.find((e) => e.id === exId);
    const el = $(`#ex-${exId}`); if (el && ex) el.innerHTML = exInner(day, ex);
  }

  function checkSet(exId, i) {
    const day = dayById(curDayId), ex = day.exercises.find((e) => e.id === exId);
    const name = exName(ex), sid = sidFor(day.id);
    const entry = getEntry(name, sid, true);
    while (entry.sets.length <= i) entry.sets.push({ kg: '', reps: '', done: false });
    const s = entry.sets[i];
    if (s.done) { s.done = false; s.pr = false; save(); rerenderEx(exId); return; }
    const row = $(`#ex-${exId} [data-row="${i}"]`);
    const kIn = row.querySelector('[data-f=kg]'), rIn = row.querySelector('[data-f=reps]');
    const kg = num(kIn.value !== '' ? kIn.value : kIn.placeholder);
    const reps = parseInt(rIn.value !== '' ? rIn.value : rIn.placeholder, 10);
    if (!reps || reps < 0) { toast('Añade las repeticiones'); rIn.focus(); return; }
    if (document.activeElement) document.activeElement.blur();
    s.kg = isNaN(kg) ? 0 : kg; s.reps = reps; s.done = true; s.ts = Date.now(); entry.ts = Date.now();

    const prev = bestSet(name, sid);
    const others = doneSets(entry).filter((x) => x !== s);
    const bestOther = others.reduce((b, x) => (!b || score(x) > score(b) ? x : b), null);
    if (prev && score(s) > score(prev.s) && (!bestOther || score(s) > score(bestOther))) {
      s.pr = true;
      toast(`🏆 ¡Nuevo PR! ${fmtKg(s.kg)} kg × ${s.reps}${s.kg > 0 ? ` (e1RM ${Math.round(e1rm(s))} kg)` : ''}`, 3500);
      chimePR();
    } else buzz(30);
    ensureSession(day.id);
    save();
    rerenderEx(exId);
    const lbl = ex.scheme === '37' ? (i % 5 === 4 ? (i === 4 ? 'Fin bloque 1 · descanso largo' : 'Fin del 3/7') : 'Mini-serie ✓ · 15 s') : `${name} · serie ${i + 1} ✓`;
    startRest(restAfter(ex, i), lbl);
  }

  function onSetInput(t) {
    const day = dayById(curDayId); if (!day) return;
    const ex = day.exercises.find((e) => e.id === t.dataset.ex); if (!ex) return;
    const i = +t.dataset.i, f = t.dataset.f;
    const entry = getEntry(exName(ex), sidFor(day.id), true);
    while (entry.sets.length <= i) entry.sets.push({ kg: '', reps: '', done: false });
    const s = entry.sets[i];
    if (s.done) { const v = f === 'kg' ? num(t.value) : parseInt(t.value, 10); if (!isNaN(v)) s[f] = v; }
    else s[f] = t.value.trim();
    save();
  }

  /* =================== Temporizador de descanso =================== */
  const R = { end: 0, dur: 0, int: null, active: false, doneAt: 0, last: null, label: '' };
  const restbar = $('#restbar');
  function startRest(sec, label) {
    R.dur = sec * 1000; R.end = Date.now() + R.dur; R.doneAt = 0; R.last = null; R.active = true;
    if (label) R.label = label;
    $('#rb-lbl').textContent = R.label || 'Descanso';
    restbar.classList.add('show'); restbar.classList.remove('done');
    document.body.classList.add('resting');
    $$('#rb-presets button').forEach((b) => b.classList.toggle('sel', +b.dataset.s === sec));
    clearInterval(R.int); R.int = setInterval(restTick, 200); restTick();
    keepAwake(true);
  }
  function restTick() {
    const rem = R.end - Date.now();
    if (rem <= 0) {
      if (!R.doneAt) {
        R.doneAt = Date.now(); restbar.classList.add('done');
        $('#rb-time').textContent = '¡YA!'; $('#rb-lbl').textContent = 'A por la siguiente serie 💪';
        $('#rb-bar').style.width = '100%'; chimeDone();
      }
      if (Date.now() - R.doneAt > 7000) stopRest();
      return;
    }
    const s = Math.ceil(rem / 1000);
    $('#rb-time').textContent = fmt(s);
    $('#rb-bar').style.width = `${(1 - rem / R.dur) * 100}%`;
    if (s <= 3 && s !== R.last) beep(660, 0.1, 0.25);
    R.last = s;
  }
  function stopRest() {
    clearInterval(R.int); R.active = false;
    restbar.classList.remove('show', 'done'); document.body.classList.remove('resting');
    if (!TM.active) keepAwake(false);
  }
  $('#rb-skip').addEventListener('click', stopRest);
  $('#rb-add').addEventListener('click', () => {
    if (R.doneAt) startRest(15); else { R.end += 15000; R.dur += 15000; restTick(); }
  });
  $('#rb-presets').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S.prefs.rest = +b.dataset.s; save(); startRest(+b.dataset.s);
  });

  /* =================== Temporizador a pantalla completa =================== */
  const TM = { active: false, phases: [], i: 0, end: 0, rem: 0, paused: false, int: null, opts: null, last: null, results: [] };
  const KIND = { prep: 'Prepárate', warm: 'Calentamiento', cool: 'Vuelta a la calma', work: 'Trabajo', rec: 'Recupera', rest: 'Descanso' };
  function tmOpen(opts) {
    TM.opts = opts; TM.phases = opts.phases; TM.results = []; TM.paused = false; TM.active = true;
    $('#tm-title').textContent = opts.title;
    $('#timer').classList.add('show');
    document.body.style.overflow = 'hidden';
    tmStart(0);
    clearInterval(TM.int); TM.int = setInterval(tmTick, 200);
    keepAwake(true);
  }
  function tmStart(i) {
    TM.i = i; const p = TM.phases[i];
    TM.rem = p.t * 1000; TM.end = Date.now() + TM.rem; TM.last = null; TM.paused = false;
    $('#tm-play').textContent = 'Pausa';
    $('#timer').className = `overlay show ${p.k}`;
    $('#tm-kind').className = `tm-kind ${p.k}`; $('#tm-kind').textContent = p.kind || KIND[p.k] || p.k;
    $('#tm-name').textContent = p.n; $('#tm-desc').textContent = p.d || '';
    const nx = TM.phases[i + 1];
    $('#tm-next').textContent = nx ? `Siguiente: ${nx.n} · ${fmt(nx.t)}` : 'Última fase';
    $('#tm-skip').textContent = p.up ? '✓ Fin' : '⏭';
    if (i > 0) { if (p.k === 'work') { beep(1100, 0.35, 0.35); buzz(300); } else { beep(700, 0.3, 0.3); buzz(150); } }
    if (TM.opts.onPhase) TM.opts.onPhase(i);
    tmTick();
  }
  function tmTick() {
    if (!TM.active) return;
    const p = TM.phases[TM.i];
    const rem = TM.paused ? TM.rem : TM.end - Date.now();
    if (rem <= 0 && !TM.paused) { tmNext(); return; }
    const s = Math.ceil(rem / 1000);
    const elapsed = p.t - rem / 1000;
    $('#tm-clock').textContent = p.up ? fmt(Math.floor(elapsed)) : fmt(s);
    $('#tm-ring').style.width = `${Math.min(100, (elapsed / p.t) * 100)}%`;
    const restTotal = TM.phases.slice(TM.i + 1).reduce((a, x) => a + x.t, 0) + rem / 1000;
    $('#tm-total').textContent = p.up ? `Time cap ${fmt(p.t)} · fase ${TM.i + 1}/${TM.phases.length}` : `Quedan ${fmt(restTotal)} · fase ${TM.i + 1}/${TM.phases.length}`;
    if (!TM.paused && s <= 3 && s !== TM.last && !p.up) beep(660, 0.1, 0.28);
    TM.last = s;
  }
  function tmNext() {
    const p = TM.phases[TM.i];
    const rem = TM.paused ? TM.rem : Math.max(0, TM.end - Date.now());
    TM.results[TM.i] = p.t - rem / 1000;
    if (TM.i + 1 < TM.phases.length) tmStart(TM.i + 1); else tmFinish(true);
  }
  function tmFinish(completed) {
    clearInterval(TM.int); TM.active = false;
    $('#timer').classList.remove('show'); document.body.style.overflow = '';
    if (!R.active) keepAwake(false);
    if (completed) chimeDone();
    const o = TM.opts; TM.opts = null;
    if (o && o.onDone) o.onDone({ completed, results: TM.results.slice(), lastIndex: TM.i });
  }
  $('#tm-play').addEventListener('click', () => {
    if (TM.paused) { TM.end = Date.now() + TM.rem; TM.paused = false; $('#tm-play').textContent = 'Pausa'; }
    else { TM.rem = TM.end - Date.now(); TM.paused = true; $('#tm-play').textContent = '▶ Seguir'; }
    tmTick();
  });
  $('#tm-skip').addEventListener('click', tmNext);
  $('#tm-prev').addEventListener('click', () => {
    const p = TM.phases[TM.i], rem = TM.paused ? TM.rem : TM.end - Date.now();
    tmStart(p.t * 1000 - rem > 3000 || TM.i === 0 ? TM.i : TM.i - 1);
  });
  $('#tm-close').addEventListener('click', () => { if (confirm('¿Salir del temporizador?')) tmFinish(false); });

  /* =================== Calentamiento guiado =================== */
  function startWarmup() {
    const day = dayById(curDayId), sid = sidFor(day.id);
    ensureSession(day.id);
    const phases = [{ k: 'prep', t: 10, n: 'Prepárate', d: `Primero: ${day.warmup[0].n}` },
      ...day.warmup.map((s, i) => ({ k: i === day.warmup.length - 1 ? 'work' : 'warm', kind: `Calentamiento ${i + 1}/${day.warmup.length}`, t: s.t, n: s.n, d: s.d }))];
    tmOpen({
      title: `Calentamiento · ${day.title}`,
      phases,
      onPhase: (i) => {
        if (i < 2) return;
        const set = new Set(S.warmup[sid] || []);
        for (let k = 0; k < i - 1; k++) set.add(k);
        S.warmup[sid] = [...set]; save();
      },
      onDone: ({ completed }) => {
        if (completed) { S.warmup[sid] = day.warmup.map((_, i) => i); wuOpen[sid] = false; save(); toast('✅ Calentamiento completado. ¡A por el bloque principal!'); }
        if (curDayId === day.id) $('#wu').innerHTML = warmupInner(day);
      }
    });
  }

  /* =================== Finisher (WOD aleatorio) =================== */
  const isCardio = (m) => m.cat === 'cardio';
  function movesFor(filterFn, n) {
    const cats = shuffle(['cardio', 'lower', 'push', 'pull', 'core']);
    const out = [];
    for (const c of cats) {
      if (out.length >= n) break;
      const pool = P.moves.filter((m) => m.cat === c && filterFn(m) && !out.includes(m));
      if (pool.length) out.push(pick(pool));
    }
    return out;
  }
  const amt = (m, where = 'mid') => {
    const [a, b] = m.r; const v = where === 'low' ? a : where === 'high' ? b : Math.round((a + b) / 2);
    const rounded = m.u === 'saltos' || m.u === 'm' ? Math.round(v / 10) * 10 : v;
    return `${rounded}${m.u === 'reps' ? '' : ` ${m.u}`}`;
  };
  const prep = (d) => ({ k: 'prep', t: 10, n: 'Prepárate', d });

  function genWod() {
    const type = pick(['EMOM', 'AMRAP', 'TABATA', 'FORTIME']);
    if (type === 'EMOM') {
      const k = pick([2, 3, 4]);
      const mins = pick({ 2: [10, 12, 14, 16], 3: [12, 15, 18], 4: [12, 16, 20] }[k]);
      const mv = movesFor(() => true, k);
      return {
        type: 'EMOM', title: `EMOM ${mins}′`, sub: `Cada minuto, al minuto · ${mins} min`, minutes: mins,
        items: mv.map((m, i) => ({ a: amt(m, 'low'), n: `${m.n}`, pre: `Min ${i + 1}` })),
        note: `Rota los ${k} ejercicios cada minuto (${mins / k} vueltas). Termina cada bloque en ~40 s para descansar 20 s; si no llegas, baja reps.`,
        score: 'Reps totales / notas',
        phases: () => [prep(`Min 1: ${amt(mv[0], 'low')} ${mv[0].n}`), ...Array.from({ length: mins }, (_, i) => {
          const m = mv[i % k]; return { k: 'work', kind: `Minuto ${i + 1}/${mins}`, t: 60, n: `${amt(m, 'low')} ${m.n}`, d: `Siguiente: ${amt(mv[(i + 1) % k], 'low')} ${mv[(i + 1) % k].n}` };
        })]
      };
    }
    if (type === 'AMRAP') {
      const mins = pick([8, 10, 12, 14, 15]);
      const mv = movesFor(() => true, pick([3, 4]));
      return {
        type: 'AMRAP', title: `AMRAP ${mins}′`, sub: `Máximas rondas posibles en ${mins} min`, minutes: mins,
        items: mv.map((m) => ({ a: amt(m), n: m.n })),
        note: 'Ritmo sostenible desde el minuto 1 (RPE 8), sin parar a mitad de ronda. Apunta rondas + reps sueltas.',
        score: 'Rondas + reps (ej. 6+12)',
        phases: () => [prep('Ritmo constante, respira'), { k: 'work', kind: 'AMRAP', t: mins * 60, n: mv.map((m) => `${amt(m)} ${m.n}`).join(' · '), d: 'Cuenta tus rondas' }]
      };
    }
    if (type === 'TABATA') {
      const blocks = pick([2, 3, 4]);
      const mv = movesFor((m) => m.u !== 'm', blocks);
      const mins = blocks * 4 + (blocks - 1);
      return {
        type: 'TABATA', title: `Tabata ×${blocks}`, sub: `${blocks} bloques de 8×(20″ on / 10″ off) · ${mins} min`, minutes: mins,
        items: mv.map((m, i) => ({ a: `B${i + 1}`, n: m.tab || m.n })),
        note: '20 s a máxima intensidad, 10 s de descanso, 8 rondas por bloque. 1 min entre bloques. Score = reps de tu peor ronda en cada bloque.',
        score: 'Peor ronda de cada bloque',
        phases: () => [prep(`Bloque 1: ${mv[0].tab || mv[0].n}`), ...mv.flatMap((m, b) => [
          ...Array.from({ length: 8 }, (_, r) => [
            { k: 'work', kind: `Bloque ${b + 1} · Ronda ${r + 1}/8`, t: 20, n: m.tab || m.n, d: '¡A tope!' },
            { k: 'rest', t: 10, n: 'Descanso', d: r < 7 ? `Ronda ${r + 2}: ${m.tab || m.n}` : 'Fin del bloque' }
          ]).flat(),
          ...(b < blocks - 1 ? [{ k: 'rec', t: 60, n: 'Descanso entre bloques', d: `Siguiente: ${mv[b + 1].tab || mv[b + 1].n}` }] : [])
        ])]
      };
    }
    // FOR TIME
    if (Math.random() < 0.5) {
      const mv = movesFor((m) => (m.u === 'reps' || m.u === 'cal') && !/comba|carry/i.test(m.n), pick([2, 3]));
      const cap = mv.length === 2 ? 10 : 14;
      return {
        type: 'FOR TIME', title: '21-15-9', sub: `Por tiempo · time cap ${cap} min`, minutes: cap,
        items: mv.map((m) => ({ a: '21-15-9', n: `${m.n}${m.u === 'cal' ? ' (cal)' : ''}` })),
        note: `Completa 21 reps de cada ejercicio, luego 15 y luego 9, lo más rápido posible con técnica limpia. Pulsa "✓ Fin" al terminar.`,
        score: 'Tiempo final',
        phases: () => [prep('3, 2, 1… ¡YA!'), { k: 'work', kind: 'For Time', up: true, t: cap * 60, n: mv.map((m) => m.n).join(' · '), d: '21 → 15 → 9' }]
      };
    }
    const rounds = pick([4, 5]);
    const mv = movesFor(() => true, 3);
    const cap = rounds === 4 ? 15 : 18;
    return {
      type: 'FOR TIME', title: `${rounds} rondas`, sub: `Por tiempo · time cap ${cap} min`, minutes: cap,
      items: mv.map((m) => ({ a: amt(m), n: m.n })),
      note: `${rounds} rondas completas lo más rápido posible. Pulsa "✓ Fin" al terminar. Si llegas al time cap, anota las reps completadas.`,
      score: 'Tiempo final',
      phases: () => [prep('Sal controlado la 1ª ronda'), { k: 'work', kind: 'For Time', up: true, t: cap * 60, n: `${rounds} rondas: ${mv.map((m) => `${amt(m)} ${m.n}`).join(' · ')}`, d: 'Lo más rápido posible' }]
    };
  }

  let curWod = null;
  function openFinisher(reroll = true) {
    if (reroll || !curWod) curWod = genWod();
    const w = curWod;
    openSheet(`
      <div class="grab"></div>
      <div class="small muted" style="text-transform:uppercase;letter-spacing:.12em;font-weight:700">Finisher · ${esc(w.type)}</div>
      <div id="wod-body" class="spin">
        <div class="wod-type" style="margin-top:6px">${esc(w.title)}</div>
        <div class="muted" style="margin-top:4px">${esc(w.sub)}</div>
        <ul class="wod-list">${w.items.map((it) => `<li>${it.pre ? `<span class="faint small" style="min-width:44px">${it.pre}</span>` : ''}<b>${esc(it.a)}</b><span>${esc(it.n)}</span></li>`).join('')}</ul>
        <div class="wod-note">💡 ${esc(w.note)}</div>
      </div>
      <div class="grid2" style="margin-top:14px">
        <button class="btn" data-act="wod-reroll">🎲 Otro WOD</button>
        <button class="btn hot" data-act="wod-start">▶ Empezar</button>
      </div>
      <div class="field" style="margin-top:14px">
        <label>Resultado (${esc(w.score)})</label>
        <input class="inp" id="wod-score" type="text" autocomplete="off" placeholder="Opcional">
      </div>
      <button class="btn primary block" data-act="wod-save" style="margin-top:10px">Guardar finisher</button>
      <button class="btn ghost block" data-act="sheet-close" style="margin-top:6px">Cerrar</button>`);
  }
  function startWod() {
    const w = curWod; closeSheet();
    tmOpen({
      title: `${w.title} · ${w.type}`,
      phases: w.phases(),
      onDone: ({ completed, results }) => {
        openFinisher(false);
        const sc = $('#wod-score');
        if (sc && w.type === 'FOR TIME' && results[1] != null) sc.value = fmt(results[1]);
        if (completed || results.length > 1) toast('🔥 ¡Finisher hecho! Anota tu resultado');
      }
    });
  }
  function saveWod() {
    const w = curWod, day = dayById(curDayId); if (!w || !day) return;
    const sess = ensureSession(day.id);
    sess.finisher = { type: w.type, title: w.title, sub: w.sub, items: w.items, score: ($('#wod-score').value || '').trim(), ts: Date.now() };
    save(); closeSheet();
    $('#fin-result').innerHTML = finisherResultHTML(sess.finisher);
    toast('💾 Finisher guardado');
  }
  function finisherResultHTML(f) {
    return `<div class="glass card" style="margin-top:12px">
      <div class="row"><div class="grow"><div class="small muted">Finisher de hoy</div><b>${esc(f.title)}</b> <span class="muted small">${esc(f.type)}</span></div>
      ${f.score ? `<span class="pill accent num">${esc(f.score)}</span>` : ''}</div>
      <div class="small muted" style="margin-top:6px">${f.items.map((i) => `${esc(i.a)} ${esc(i.n)}`).join(' · ')}</div></div>`;
  }

  function finishSession() {
    const day = dayById(curDayId), sid = sidFor(day.id);
    const sess = S.sessions.find((s) => s.sid === sid);
    if (!sess || sessionSetCount(sess) === 0) { toast('Aún no has completado ninguna serie'); return; }
    sess.end = Date.now(); save(); stopRest();
    let prs = 0;
    day.exercises.forEach((ex) => ex.variants.forEach((v) => { prs += doneSets(getEntry(v, sid)).filter((s) => s.pr).length; }));
    const mins = Math.round((sess.end - sess.start) / 60000);
    openSheet(`
      <div class="grab"></div>
      <h2>💪 ¡Sesión completada!</h2>
      <div class="muted">${esc(day.title)}</div>
      <div class="stats">
        <div class="stat"><b class="num">${mins}′</b><span>Duración</span></div>
        <div class="stat"><b class="num">${sessionSetCount(sess)}</b><span>Series</span></div>
        <div class="stat"><b class="num">${Math.round(sessionVolume(sess)).toLocaleString('es-ES')}</b><span>Kg volumen</span></div>
      </div>
      ${prs ? `<div class="hint" style="margin-top:12px;background:rgba(250,204,21,.12);border-color:rgba(250,204,21,.35);color:#fef08a">🏆 ${prs} ${prs === 1 ? 'nuevo récord' : 'nuevos récords'} hoy</div>` : ''}
      ${sess.finisher ? `<div class="small muted" style="margin-top:10px">🔥 Finisher: ${esc(sess.finisher.title)} ${sess.finisher.score ? `· ${esc(sess.finisher.score)}` : ''}</div>` : ''}
      <p class="small muted">Recuerda: proteína en las próximas horas y mañana descanso o running suave según tu semana.</p>
      <button class="btn primary block" data-act="go-home">Volver al inicio</button>`);
  }

  /* =================== RUNNING =================== */
  let runSel = null;
  function vdotFrom5k(sec) {
    const t = sec / 60, v = 5000 / t;
    const vo2 = -4.6 + 0.182258 * v + 0.000104 * v * v;
    const pct = 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
    return vo2 / pct;
  }
  function paceAt(vdot, frac) { // s/km a un % del VDOT
    const vo2 = vdot * frac, a = 0.000104, b = 0.182258, c = -4.6 - vo2;
    const v = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); // m/min
    return 60000 / v;
  }
  const pace = (s) => `${fmt(s)}/km`;

  function renderRun() {
    setHead('Running · VO2max', '1 sesión/semana · intervalos guiados');
    const suggested = P.runs[S.runs.length % P.runs.length];
    if (!runSel) runSel = suggested.id;
    const r = P.runs.find((x) => x.id === runSel);
    const ph = r.phases(), total = ph.reduce((a, p) => a + p.t, 0);
    const work = ph.filter((p) => p.k === 'work').reduce((a, p) => a + p.t, 0);
    const lastT = S.tests[S.tests.length - 1];
    const vd = lastT ? lastT.vdot : null;
    const runs = S.runs.slice().sort((a, b) => b.ts - a.ts);

    view.innerHTML = `
      <div class="run-tabs fade-in">${P.runs.map((x) => `<button class="${x.id === runSel ? 'sel' : ''}" data-act="run-sel" data-id="${x.id}">${x.id === suggested.id ? '▶ ' : ''}${esc(x.name)}</button>`).join('')}</div>
      <section class="glass card fade-in" style="margin-top:12px">
        ${r.id === suggested.id ? '<div class="next-tag" style="color:var(--cyan);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase">Toca hoy según tu rotación</div>' : ''}
        <h3 style="margin:2px 0 2px;font-size:22px">${esc(r.name)}</h3>
        <div class="muted small">${esc(r.tag)}</div>
        <div class="phase-strip">${ph.map((p) => `<i class="${p.k}" style="flex:${p.t}"></i>`).join('')}</div>
        <dl class="kv num"><dt>Duración total</dt><dd>${fmt(total)}</dd><dt>Tiempo de calidad</dt><dd>${fmt(work)}</dd></dl>
        <button class="btn primary block" data-act="run-start" style="margin-top:14px;background:var(--cyan);box-shadow:0 8px 24px -8px rgba(103,232,249,.6)">▶ Iniciar sesión guiada</button>
        <div style="margin-top:14px;display:grid;gap:10px" class="small">
          <div><b>🎯 Intensidad</b><div class="muted">${esc(r.intensity)}</div></div>
          <div><b>🧠 Por qué funciona</b><div class="muted">${esc(r.why)}</div></div>
          <div><b>📈 Progresión</b><div class="muted">${esc(r.progression)}</div></div>
        </div>
      </section>

      <section class="glass card">
        <h3 style="margin:0 0 4px">⏱ Tus ritmos</h3>
        <div class="small muted">Introduce tu mejor 5K reciente (o haz un test cada 6-8 semanas). Calcula tu VO2max estimado (VDOT de Daniels) y tus ritmos de entrenamiento.</div>
        <div class="row" style="margin-top:10px">
          <div class="field grow"><label>Tiempo 5K (mm:ss)</label><input class="inp" id="fivek" type="text" inputmode="text" placeholder="${lastT ? fmt(lastT.fiveK) : '24:30'}" value="${lastT ? fmt(lastT.fiveK) : ''}"></div>
          <button class="btn" data-act="save-5k" style="align-self:flex-end">Guardar</button>
        </div>
        <div id="paces">${vd ? pacesHTML(vd) : ''}</div>
        ${S.tests.length > 1 ? `<div class="small muted" style="margin-top:10px">Evolución VO2max est.</div>${sparkline(S.tests.map((t) => t.vdot))}<div class="small faint">${S.tests.slice(-6).map((t) => `${relDay(t.date)}: ${t.vdot.toFixed(1)}`).join(' · ')}</div>` : ''}
      </section>

      <section class="glass card" id="run-log">
        <h3 style="margin:0 0 10px">📝 Registrar carrera</h3>
        <div class="grid2">
          <div class="field"><label>Distancia (km)</label><input class="inp" id="r-km" inputmode="decimal" placeholder="8,5"></div>
          <div class="field"><label>Tiempo total</label><input class="inp" id="r-time" inputmode="text" placeholder="${fmt(total)}"></div>
          <div class="field"><label>FC media (ppm)</label><input class="inp" id="r-hr" inputmode="numeric" pattern="[0-9]*" placeholder="155"></div>
          <div class="field"><label>RPE global (1-10)</label><input class="inp" id="r-rpe" inputmode="numeric" pattern="[0-9]*" placeholder="8"></div>
        </div>
        <div class="field" style="margin-top:10px"><label>Notas</label><textarea class="inp" id="r-notes" placeholder="Ritmos de los intervalos, sensaciones…"></textarea></div>
        <button class="btn primary block" data-act="run-save" style="margin-top:12px">Guardar carrera</button>
      </section>

      <div class="section-title">Historial de carreras</div>
      <section class="glass card">${runs.length ? runs.slice(0, 12).map(runItemHTML).join('') : '<div class="empty">Aún no hay carreras registradas</div>'}</section>`;
  }
  function pacesHTML(vd) {
    const E1 = paceAt(vd, 0.74), E2 = paceAt(vd, 0.64);
    return `<div class="memory" style="grid-template-columns:1fr 1fr;margin-top:12px">
      <div class="pr"><div class="lbl">VO2max est.</div><div class="val num">${vd.toFixed(1)}</div><div class="sub">ml/kg/min (VDOT)</div></div>
      <div><div class="lbl">Fácil / rodaje</div><div class="val num">${fmt(E1)}-${fmt(E2)}</div><div class="sub">RPE 3-4 · recuperaciones</div></div>
      <div><div class="lbl">Umbral (T)</div><div class="val num">${pace(paceAt(vd, 0.88))}</div><div class="sub">RPE 7 · tramos 3-4′ fartlek</div></div>
      <div><div class="lbl">Intervalos (I)</div><div class="val num">${pace(paceAt(vd, 0.975))}</div><div class="sub">RPE 8-9 · 4×4 / 5×3′</div></div>
      <div><div class="lbl">Repeticiones (R)</div><div class="val num">${pace(paceAt(vd, 1.06))}</div><div class="sub">RPE 9 · 30/30 y 1-2′</div></div>
      <div><div class="lbl">FCmáx aprox.</div><div class="val">Test</div><div class="sub">Pico en el 4.º intervalo 4×4</div></div>
    </div>`;
  }
  function runItemHTML(r) {
    const p = P.runs.find((x) => x.id === r.protocol);
    const pc = r.km && r.time ? ` · ${pace(r.time / r.km)}` : '';
    return `<div class="hist-item"><div class="row"><div class="grow"><div class="t">${esc(p ? p.name : r.protocol)}</div>
      <div class="small muted num">${longDate(r.date)}${r.km ? ` · ${fmtKg(r.km)} km` : ''}${r.time ? ` · ${fmt(r.time)}` : ''}${pc}</div></div>
      ${r.rpe ? `<span class="pill">RPE ${r.rpe}</span>` : ''}${r.hr ? `<span class="pill">♥ ${r.hr}</span>` : ''}</div>
      ${r.notes ? `<div class="small faint" style="margin-top:4px">${esc(r.notes)}</div>` : ''}</div>`;
  }
  function startRun() {
    const r = P.runs.find((x) => x.id === runSel);
    const phases = [prep('Pon el reloj en marcha'), ...r.phases()];
    tmOpen({
      title: r.name, phases,
      onDone: ({ completed, results }) => {
        const t = results.reduce((a, x) => a + (x || 0), 0) - (results[0] || 0);
        if (location.hash === '#/run') {
          const el = $('#r-time'); if (el && t > 60) el.value = fmt(t);
          $('#run-log').scrollIntoView({ behavior: 'smooth' });
        }
        if (completed) toast('🏃 ¡Sesión terminada! Registra tus datos');
      }
    });
  }
  function saveRun() {
    const km = num($('#r-km').value), time = parseTime($('#r-time').value);
    const hr = parseInt($('#r-hr').value, 10), rpe = parseInt($('#r-rpe').value, 10);
    if (isNaN(km) && isNaN(time)) { toast('Añade al menos distancia o tiempo'); return; }
    S.runs.push({ date: today(), ts: Date.now(), protocol: runSel, km: isNaN(km) ? null : km, time: isNaN(time) ? null : time, hr: isNaN(hr) ? null : hr, rpe: isNaN(rpe) ? null : Math.min(10, Math.max(1, rpe)), notes: $('#r-notes').value.trim() });
    save(); runSel = null; toast('💾 Carrera guardada'); renderRun();
  }
  function save5k() {
    const sec = parseTime($('#fivek').value);
    if (isNaN(sec) || sec < 600 || sec > 3600) { toast('Formato mm:ss (entre 10:00 y 60:00)'); return; }
    const vdot = vdotFrom5k(sec);
    const last = S.tests[S.tests.length - 1];
    if (last && last.date === today()) { last.fiveK = sec; last.vdot = vdot; } else S.tests.push({ date: today(), fiveK: sec, vdot });
    save(); toast(`VO2max estimado: ${vdot.toFixed(1)} ml/kg/min`); renderRun();
  }

  /* =================== HISTORIAL Y COPIA DE SEGURIDAD =================== */
  let histTab = 'sessions';
  function renderHistory() {
    setHead('Historial', 'Datos guardados en este iPhone');
    const names = Object.keys(S.history).filter((n) => S.history[n].some((e) => e.sets.some((s) => s.done)));
    let body = '';
    if (histTab === 'sessions') {
      const ss = realSessions().sort((a, b) => b.start - a.start);
      body = ss.length ? ss.map((s) => {
        const d = dayById(s.dayId);
        return `<div class="hist-item"><div class="row"><div class="grow"><div class="t">${esc(d ? d.title : s.dayId)}</div>
          <div class="small muted num">${longDate(s.date)}${s.end ? ` · ${Math.round((s.end - s.start) / 60000)} min` : ''}</div></div>
          <span class="pill num">${sessionSetCount(s)} series</span><span class="pill num">${Math.round(sessionVolume(s)).toLocaleString('es-ES')} kg</span></div>
          ${s.finisher ? `<div class="small faint" style="margin-top:4px">🔥 ${esc(s.finisher.title)}${s.finisher.score ? ` · ${esc(s.finisher.score)}` : ''}</div>` : ''}</div>`;
      }).join('') : '<div class="empty">Aún no hay sesiones. ¡La primera es la más importante!</div>';
    } else if (histTab === 'exercises') {
      body = names.length ? names.sort().map((n) => {
        const b = bestSet(n, null), l = lastEntry(n, null);
        return `<button class="hist-item" style="width:100%;text-align:left;display:block" data-act="ex-history" data-name="${esc(n)}">
          <div class="row"><div class="grow"><div class="t">${esc(n)}</div><div class="small muted">Última: ${l ? `${fmtSets(doneSets(l))} · ${relDay(l.date)}` : '—'}</div></div>
          ${b ? `<span class="pill gold num">🏆 ${fmtKg(b.s.kg)}×${b.s.reps}</span>` : ''}</div></button>`;
      }).join('') : '<div class="empty">Sin ejercicios registrados</div>';
    } else {
      const runs = S.runs.slice().sort((a, b) => b.ts - a.ts);
      body = runs.length ? runs.map(runItemHTML).join('') : '<div class="empty">Sin carreras registradas</div>';
    }
    view.innerHTML = `
      <section class="glass card fade-in">
        <h3 style="margin:0 0 4px">💾 Copia de seguridad</h3>
        <div class="small muted">Safari puede borrar datos de webs que no usas en semanas. Exporta una copia cada cierto tiempo y guárdala en Archivos / iCloud.</div>
        <div class="grid2" style="margin-top:12px">
          <button class="btn" data-act="export">⬇️ Exportar JSON</button>
          <button class="btn" data-act="import">⬆️ Importar JSON</button>
        </div>
      </section>
      <div class="seg">
        <button class="${histTab === 'sessions' ? 'sel' : ''}" data-act="htab" data-t="sessions">Sesiones</button>
        <button class="${histTab === 'exercises' ? 'sel' : ''}" data-act="htab" data-t="exercises">Ejercicios</button>
        <button class="${histTab === 'runs' ? 'sel' : ''}" data-act="htab" data-t="runs">Running</button>
      </div>
      <section class="glass card">${body}</section>
      <button class="btn ghost block small" data-act="wipe" style="color:var(--danger);margin-top:20px">Borrar todos los datos</button>`;
  }

  function sparkline(vals) {
    if (vals.length < 2) return '';
    const w = 300, h = 100, pad = 8, min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
    const pts = vals.map((v, i) => [pad + (i / (vals.length - 1)) * (w - 2 * pad), h - pad - ((v - min) / span) * (h - 2 * pad)]);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const last = pts[pts.length - 1];
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#bef264" stop-opacity=".35"/><stop offset="1" stop-color="#bef264" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L${last[0]},${h} L${pts[0][0]},${h} Z" fill="url(#sg)"/>
      <path d="${d}" fill="none" stroke="#bef264" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="#bef264"/></svg>`;
  }

  function openExHistory(name) {
    const entries = (S.history[name] || []).filter((e) => e.sets.some((s) => s.done)).sort((a, b) => a.ts - b.ts);
    const best = bestSet(name, null);
    const series = entries.map((e) => Math.max(...doneSets(e).map((s) => (s.kg > 0 ? e1rm(s) : s.reps))));
    openSheet(`
      <div class="grab"></div>
      <h2>${esc(name)}</h2>
      <div class="muted small">${entries.length} sesiones registradas</div>
      ${best ? `<div class="memory" style="margin-top:12px"><div class="pr"><div class="lbl">🏆 Récord</div><div class="val num">${fmtKg(best.s.kg)} kg × ${best.s.reps}</div><div class="sub">${longDate(best.date)}</div></div>
        <div><div class="lbl">e1RM estimado</div><div class="val num">${best.s.kg > 0 ? `${Math.round(e1rm(best.s))} kg` : '—'}</div><div class="sub">Fórmula de Epley</div></div></div>` : ''}
      ${series.length > 1 ? `<div class="small muted">Progresión (mejor e1RM por sesión)</div>${sparkline(series)}` : ''}
      <div style="margin-top:8px">${entries.length ? entries.slice().reverse().map((e) => `
        <div class="hist-item"><div class="t small">${longDate(e.date)}</div>
        <div class="hist-sets">${doneSets(e).map((s) => `<span class="pill ${s.pr ? 'gold' : ''} num">${fmtKg(s.kg)} × ${s.reps}</span>`).join('')}</div></div>`).join('') : '<div class="empty">Aún no hay registros de este ejercicio</div>'}</div>
      <button class="btn block" data-act="sheet-close" style="margin-top:14px">Cerrar</button>`);
  }

  async function exportData() {
    saveNow();
    const payload = JSON.stringify({ app: 'mi-rutina', version: 1, exportedAt: new Date().toISOString(), data: S }, null, 2);
    const fname = `mi-rutina-backup-${today()}.json`;
    const blob = new Blob([payload], { type: 'application/json' });
    try {
      const file = new File([blob], fname, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Copia de seguridad Mi Rutina' });
        toast('✅ Copia exportada'); return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = fname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('✅ Copia descargada');
  }
  $('#import-file').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const j = JSON.parse(rd.result);
        const data = j && j.data ? j.data : j;
        if (!data || typeof data.history !== 'object') throw new Error('formato');
        const n = Object.keys(data.history).length;
        if (!confirm(`Se restaurará una copia con ${n} ejercicios y ${(data.sessions || []).length} sesiones.\n\nEsto REEMPLAZA los datos actuales. ¿Continuar?`)) return;
        localStorage.setItem(KEY, JSON.stringify(data));
        S = load(); saveNow(); applyBg(S.prefs.bg); toast('✅ Copia restaurada'); route();
      } catch (err) { toast('❌ Archivo no válido'); }
      finally { e.target.value = ''; }
    };
    rd.readAsText(f);
  });

  /* =================== Hoja modal =================== */
  const sheetWrap = $('#sheet-wrap');
  function openSheet(html) { $('#sheet').innerHTML = html; sheetWrap.classList.add('show'); document.body.style.overflow = 'hidden'; }
  function closeSheet() { sheetWrap.classList.remove('show'); document.body.style.overflow = ''; }
  sheetWrap.addEventListener('click', (e) => { if (e.target === sheetWrap) closeSheet(); });

  /* =================== Delegación de eventos =================== */
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) { location.hash = go.dataset.go; return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, day = dayById(curDayId);
    switch (act) {
      case 'check': checkSet(el.dataset.ex, +el.dataset.i); break;
      case 'swap': {
        const ex = day.exercises.find((x) => x.id === el.dataset.ex);
        S.prefs.variants[ex.id] = (variantIdx(ex) + 1) % ex.variants.length; save(); rerenderEx(ex.id);
        buzz(15); break;
      }
      case 'add-set': {
        const ex = day.exercises.find((x) => x.id === el.dataset.ex);
        const entry = getEntry(exName(ex), sidFor(day.id), true);
        const n = rowCount(ex, entry);
        while (entry.sets.length < n + 1) entry.sets.push({ kg: '', reps: '', done: false });
        save(); rerenderEx(ex.id); break;
      }
      case 'ex-history': openExHistory(el.dataset.name); break;
      case 'info37': openSheet(`<div class="grab"></div><h2>Método 3/7</h2>
        <div class="small muted" style="display:grid;gap:10px;margin-top:8px">
          <p style="margin:0">Protocolo de alta densidad (Stasinaki et al., 2018) que consigue más hipertrofia que un 8×6 clásico en menos tiempo.</p>
          <p style="margin:0"><b style="color:var(--text)">Carga:</b> ~70 % del 1RM (un peso que moverías 12-15 reps).</p>
          <p style="margin:0"><b style="color:var(--text)">Bloque:</b> 5 mini-series de 3, 4, 5, 6 y 7 reps con solo 15 s de descanso entre ellas (25 reps).</p>
          <p style="margin:0"><b style="color:var(--text)">Repite:</b> descansa 2:30 y haz un segundo bloque igual.</p>
          <p style="margin:0"><b style="color:var(--text)">Progresión:</b> si completas las 50 reps sin fallar, sube carga la próxima sesión.</p>
          <p style="margin:0">El temporizador de 15 s arranca solo al marcar cada mini-serie.</p></div>
        <button class="btn block" data-act="sheet-close" style="margin-top:14px">Entendido</button>`); break;
      case 'rest-manual': startRest(S.prefs.rest || 90, 'Descanso'); break;
      case 'wu-toggle': { const sid = sidFor(day.id), all = (S.warmup[sid] || []).length >= day.warmup.length; wuOpen[sid] = !(wuOpen[sid] ?? !all); $('#wu').innerHTML = warmupInner(day); break; }
      case 'wu-check': {
        const sid = sidFor(day.id), i = +el.dataset.i, set = new Set(S.warmup[sid] || []);
        set.has(i) ? set.delete(i) : set.add(i); S.warmup[sid] = [...set];
        ensureSession(day.id); save(); buzz(15); $('#wu').innerHTML = warmupInner(day); break;
      }
      case 'wu-start': startWarmup(); break;
      case 'finisher': openFinisher(true); break;
      case 'wod-reroll': openFinisher(true); buzz(20); break;
      case 'wod-start': startWod(); break;
      case 'wod-save': saveWod(); break;
      case 'finish-session': finishSession(); break;
      case 'go-home': closeSheet(); location.hash = ''; break;
      case 'sheet-close': closeSheet(); break;
      case 'run-sel': runSel = el.dataset.id; renderRun(); break;
      case 'run-start': startRun(); break;
      case 'run-save': saveRun(); break;
      case 'save-5k': save5k(); break;
      case 'htab': histTab = el.dataset.t; renderHistory(); break;
      case 'export': exportData(); break;
      case 'import': $('#import-file').click(); break;
      case 'wipe':
        if (confirm('¿Borrar TODO el historial? Exporta antes una copia.') && confirm('Última confirmación: esto no se puede deshacer.')) {
          localStorage.removeItem(KEY); S = defaults(); saveNow(); applyBg(0); toast('Datos borrados'); route();
        }
        break;
    }
  });
  view.addEventListener('input', (e) => { if (e.target.dataset.f) onSetInput(e.target); });
  // Enter en kg → salta a reps; en reps → marca serie
  view.addEventListener('keydown', (e) => {
    const t = e.target; if (e.key !== 'Enter' || !t.dataset.f) return;
    e.preventDefault();
    if (t.dataset.f === 'kg') t.parentElement.querySelector('[data-f=reps]').focus();
    else checkSet(t.dataset.ex, +t.dataset.i);
  });

  /* =================== Arranque =================== */
  applyBg(S.prefs.bg);
  route();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
