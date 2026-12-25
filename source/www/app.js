'use strict';
/* Artikel-Meister – Hamza */
const KEY = 'am_v1';
const INT = [0, 1, 2, 4, 7, 15, 30, 60, 120];
const PERSONA = { der: '🦁 أسد', die: '🔥 نار', das: '💎 زجاج' };
const NATIVE = typeof window.Android !== 'undefined';
const REMOTE = 'https://raw.githubusercontent.com/hamzakarouk1994-collab/artikel-meister/main/';
const APP_VER = '1.2';
const BUILT_AUDIO = new Set(Object.values(window.AUDIO_INDEX || {}));
(function applyPack() {
  try {
    const p = JSON.parse(localStorage.getItem('am_pack'));
    if (p && p.v > (window.DATA_V || 1)) { window.LESSONS = p.lessons; window.VOCAB = p.vocab; window.AUDIO_INDEX = Object.assign({}, window.AUDIO_INDEX, p.audio); window.DATA_V = p.v; }
  } catch (e) {}
})();
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- date helpers ---------------- */
function dstr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function today() { return dstr(new Date()); }
function addDays(s, n) { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d); x.setDate(x.getDate() + n); return dstr(x); }
function daysBetween(a, b) { const p = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); }

/* ---------------- state ---------------- */
let S = load();
function blank() {
  return { cards: {}, custom: [], log: {}, tests: [], set: { perDay: 15, learn: '20:00', review: '08:00', test: '10:00', testDay: 0 }, v: 1 };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.cards) { const b = blank(); s.set = Object.assign(b.set, s.set || {}); s.custom = s.custom || []; s.log = s.log || {}; s.tests = s.tests || []; return s; } } catch (e) {}
  return blank();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function logDay(k, n = 1) { const t = today(); S.log[t] = S.log[t] || { n: 0, r: 0, ok: 0, ko: 0 }; S.log[t][k] = (S.log[t][k] || 0) + n; }

/* ---------------- vocabulary ---------------- */
function allItems() { return window.VOCAB.concat(S.custom); }
let BYID = {};
function reindex() { BYID = {}; allItems().forEach(it => BYID[it.id] = it); }
reindex();
function lessonName(it) { if (it.l == null || it.l < 0) return 'كلماتي'; const L = window.LESSONS[it.l]; return L ? L.n + ' · ' + L.d + ' · ' + L.t : ''; }

function nounHTML(it, withPl = true) {
  let h = `<span class="de c-${it.art}">${esc(it.art)} ${esc(it.w)}</span>`;
  if (withPl) {
    if (it.plOnly) h += ` <span class="sub">(جمع فقط)</span>`;
    else if (it.pf) h += `<div class="pl de">die <span class="c-pl">${esc(it.pf)}</span> <span class="sub">(${esc(it.pl)})</span></div>`;
    else h += ` <span class="sub">(بدون جمع)</span>`;
  }
  return h;
}
function itemHTML(it) {
  if (it.t === 'n') return nounHTML(it);
  if (it.t === 'v') return `<span class="de">${esc(it.w)}</span><div class="pl de">${esc(it.pf)}</div>`;
  return `<span class="de">${esc(it.w)}</span>` + (it.opp ? `<div class="pl de">≠ ${esc(it.opp)}</div>` : '');
}
function speakText(it) {
  if (it.t === 'n') return it.art + ' ' + it.w + (it.pf ? '. die ' + it.pf : '');
  if (it.t === 'v') return it.w + '. ' + it.pf;
  return it.w + (it.opp ? '. ' + it.opp : '');
}
let AUD = null;
function audioSrc(f) {
  if (BUILT_AUDIO.has(f)) return 'audio/' + f + '.ogg';
  if (NATIVE) { try { return Android.packDir() + 'audio/' + f + '.ogg'; } catch (e) {} }
  return REMOTE + 'audio/' + f + '.ogg';
}
function md5h(t) { return window.AUDIO_INDEX ? window.AUDIO_INDEX[t] : null; }
function speak(text) {
  const f = md5h(text);
  if (f) {
    try { if (AUD) AUD.pause(); AUD = new Audio(audioSrc(f)); AUD.play().catch(() => ttsSpeak(text)); return; } catch (e) {}
  }
  ttsSpeak(text);
}
function ttsSpeak(text) {
  if (NATIVE) { try { window.Android.speak(text); } catch (e) {} return; }
  if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
}

/* ---------------- article rules ---------------- */
const DER_WORDS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember', 'Frühling', 'Sommer', 'Herbst', 'Winter', 'Morgen', 'Vormittag', 'Mittag', 'Nachmittag', 'Abend', 'Regen', 'Schnee', 'Wind', 'Norden', 'Süden', 'Osten', 'Westen', 'Wein', 'Sekt'];
const RULES = [
  [w => DER_WORDS.includes(w), 'der', 'الأيام والأشهر والفصول وأوقات اليوم والطقس والاتجاهات ← der'],
  [w => /ung$/.test(w), 'die', '-ung ← دائماً die'],
  [w => /(heit|keit)$/.test(w), 'die', '-heit / -keit ← دائماً die'],
  [w => /schaft$/.test(w), 'die', '-schaft ← دائماً die'],
  [w => /(ion|tät)$/.test(w), 'die', '-ion / -tät ← die'],
  [w => /(chen|lein)$/.test(w), 'das', '-chen / -lein (تصغير) ← دائماً das'],
  [w => /ment$/.test(w), 'das', '-ment ← das (استثناء: der Moment)'],
  [w => /um$/.test(w), 'das', '-um ← das'],
  [w => /nis$/.test(w), 'das', '-nis ← غالباً das'],
  [w => /(ling|ismus|ist)$/.test(w), 'der', '-ling / -ismus / -ist ← der'],
  [w => /(ent|ant)$/.test(w), 'der', '-ent / -ant (أشخاص) ← der'],
  [w => /(or|ich|ig)$/.test(w), 'der', '-or / -ich / -ig ← der'],
  [w => /(ei|ie)$/.test(w), 'die', '-ei / -ie ← die'],
  [w => /(ik|ur)$/.test(w), 'die', '-ik / -ur ← die'],
  [w => /in$/.test(w) && w.length > 5, 'die', '-in (امرأة) ← die'],
  [w => /^Ge/.test(w) && w.length > 5, 'das', 'Ge- (مجموعة) ← غالباً das'],
  [w => /(o|ma)$/.test(w), 'das', '-o / -ma ← غالباً das'],
  [w => /e$/.test(w), 'die', '-e ← die في 9 حالات من 10'],
  [w => /er$/.test(w), 'der', '-er (شخص أو جهاز) ← غالباً der'],
  [w => /en$/.test(w), 'der', '-en (ليس فعلاً) ← غالباً der']
];
function compoundBase(it) {
  let best = null;
  allItems().forEach(o => {
    if (o.t !== 'n' || o.id === it.id || o.w.length < 3 || o.w === it.w) return;
    const b = o.w.toLowerCase();
    if (it.w.toLowerCase().endsWith(b) && it.w.length > b.length + 2 && (!best || b.length > best.w.length)) best = o;
  });
  return best;
}
function ruleHint(it) {
  if (it.t !== 'n' || it.plOnly) return null;
  const cb = compoundBase(it);
  if (cb) {
    const same = cb.art === it.art;
    return { ok: same, text: `كلمة مركّبة: تأخذ أداة آخر جزء ← <span class="de c-${cb.art}">${cb.art} ${esc(cb.w)}</span>` + (same ? '' : ' (هنا استثناء!)') };
  }
  for (const [f, a, t] of RULES) {
    if (f(it.w)) {
      if (a === it.art) return { ok: true, text: t };
      return { ok: false, text: `انتبه: استثناء من القاعدة «${t}» ← هذه الكلمة <span class="de c-${it.art}">${it.art}</span>` };
    }
  }
  return { ok: null, text: `كلمة بدون قاعدة: اصنع صورة ذهنية مع ${PERSONA[it.art]}` };
}
function hintHTML(it) {
  const h = ruleHint(it);
  if (!h) return '';
  return `<div class="hint ${h.ok === false ? 'bad' : ''}">💡 ${h.text}</div>`;
}

/* ---------------- SRS ---------------- */
function card(id) { return S.cards[id]; }
function learned() { return Object.keys(S.cards).filter(id => BYID[id]); }
function dueList() { const t = today(); return learned().filter(id => S.cards[id].due <= t); }
function unseen() { return allItems().filter(it => !S.cards[it.id]); }
function learnedToday() { return (S.log[today()] || {}).n || 0; }
function grade(id, ok) {
  const c = S.cards[id]; if (!c) return;
  if (ok) { c.b = Math.min(c.b + 1, INT.length - 1); c.due = addDays(today(), INT[c.b]); c.r = (c.r || 0) + 1; logDay('ok'); }
  else { c.b = 1; c.due = addDays(today(), 1); c.w = (c.w || 0) + 1; logDay('ko'); }
  c.last = today(); logDay('r'); save();
}

/* ---------------- answer checking ---------------- */
function norm(s) {
  return String(s || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
    .replace(/[.,!?;:"'«»]/g, ' ').replace(/\s+/g, ' ').trim();
}
function stripSich(s) { return norm(s).replace(/^sich /, ''); }
function partizip(pf) { return pf.replace(/^(hat|ist)\s+/, '').replace(/^sich\s+/, ''); }
function auxOf(pf) { return pf.split(' ')[0]; }

/* ---------------- UI shell ---------------- */
let view = 'home';
function setNav(on) {
  const items = [['home', '🏠', 'الرئيسية'], ['words', '📚', 'الكلمات'], ['errors', '⚠️', 'الأخطاء'], ['stats', '📊', 'الإحصائيات'], ['settings', '⚙️', 'الإعدادات']];
  $('#nav').innerHTML = items.map(([k, i, t]) => `<button class="${k === on ? 'on' : ''}" onclick="go('${k}')"><b>${i}</b>${t}</button>`).join('');
  $('#nav').style.display = on ? 'flex' : 'none';
}
function go(v, arg) {
  view = v; window.scrollTo(0, 0);
  ({ home: home, words: words, errors: errors, stats: stats, settings: settings, learn: startLearn, review: startReview, test: startTest, drill: startDrill, add: addWord, detail: detail })[v](arg);
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }
function streak() {
  let n = 0, d = today();
  const act = x => S.log[x] && ((S.log[x].r || 0) + (S.log[x].n || 0)) > 0;
  if (!act(d)) d = addDays(d, -1);
  while (act(d)) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------------- home ---------------- */
function home() {
  setNav('home');
  const due = dueList().length, left = Math.max(0, S.set.perDay - learnedToday()), un = unseen().length;
  const isTestDay = new Date().getDay() === Number(S.set.testDay);
  const lastTest = S.tests.length ? S.tests[S.tests.length - 1] : null;
  const st = streak();
  $('#app').innerHTML = `
  <h1>Artikel-Meister <span style="font-size:20px">🦁🔥💎</span></h1>
  <div class="sub">${st > 0 ? '🔥 ' + st + ' يوم متتالٍ – استمر!' : 'ابدأ سلسلتك اليوم'}</div>
  <div class="card tile" onclick="go('review')"><div class="ic" style="background:#E3F2FD">☀️</div><div><div class="tt">المراجعة</div><div class="sub">الصباح أو منتصف النهار</div></div><div class="num">${due}</div></div>
  <div class="card tile" onclick="go('learn')"><div class="ic" style="background:#FFF3E0">🌙</div><div><div class="tt">جلسة الحفظ</div><div class="sub">${un === 0 ? 'أنهيت كل الكلمات! أضف كلمات جديدة' : left > 0 ? left + ' كلمات جديدة متبقية اليوم' : 'أنهيت حصة اليوم ✓ (يمكنك المتابعة)'}</div></div><div class="num">${Math.min(left || S.set.perDay, un)}</div></div>
  <div class="card tile" onclick="go('test')" style="${isTestDay ? 'border:2px solid var(--gold)' : ''}"><div class="ic" style="background:#FEF3C7">🏆</div><div><div class="tt">الاختبار الشامل</div><div class="sub">${isTestDay ? 'اليوم يوم الاختبار!' : 'كل أحد'}${lastTest ? ' · آخر نتيجة: ' + Math.round(100 * lastTest.score / lastTest.total) + '%' : ''}</div></div></div>
  <div class="card tile" onclick="go('drill')"><div class="ic" style="background:#E0F2F1">🎯</div><div><div class="tt">تمرين den / dem</div><div class="sub">Akkusativ و Dativ في جمل قصيرة</div></div></div>
  <div class="card"><div class="sub">التقدّم الكلّي</div><div class="prog"><div style="width:${Math.round(100 * learned().length / allItems().length)}%"></div></div><div class="sub">${learned().length} من ${allItems().length} كلمة</div></div>`;
}

/* ---------------- learn session (evening) ---------------- */
let L = null;
function startLearn() {
  setNav(null);
  const left = Math.max(0, S.set.perDay - learnedToday());
  const n = left > 0 ? left : S.set.perDay;
  const items = unseen().slice(0, n);
  if (!items.length) { $('#app').innerHTML = `<div class="card">لا توجد كلمات جديدة. أضف كلمات من صفحة «الكلمات».</div><button class="btn" onclick="go('home')">رجوع</button>`; return; }
  L = { items, i: 0, phase: 'show', quiz: [], qi: 0 };
  learnShow();
}
function topBar(title, i, n) {
  return `<div class="top"><b>${title}</b><span class="sub">${i}/${n}</span><button class="x" onclick="go('home')">إنهاء ✕</button></div><div class="prog"><div style="width:${Math.round(100 * i / n)}%"></div></div>`;
}
function barCls(it) { return it.t === 'n' ? 'bar-' + it.art : it.t === 'v' ? 'bar-v' : 'bar-a'; }
function learnShow() {
  const it = L.items[L.i];
  const c = S.cards[it.id] || {};
  speak(speakText(it));
  $('#app').innerHTML = topBar('🌙 كلمات جديدة', L.i, L.items.length) + `
  <div class="card ${barCls(it)}">
    <div class="sub" style="text-align:center">${esc(lessonName(it))}</div>
    <div class="big">${itemHTML(it)}</div>
    <div class="ar">${esc(it.ar)}</div>
    <div style="text-align:center"><button class="speak" onclick="speak(speakText(BYID['${esc(it.id)}']))">🔊</button></div>
    ${it.t === 'n' ? hintHTML(it) + `<div class="persona">صورة الجنس: ${PERSONA[it.art]}</div>` : ''}
    <label>صورتك الذهنية / ملاحظتك (اختياري)</label>
    <textarea id="mn" placeholder="${it.t === 'n' ? 'مثال: ' + PERSONA[it.art] + ' …' : 'جملة أو ملاحظة تساعدك'}">${esc((S.mn || {})[it.id] || '')}</textarea>
  </div>
  <button class="btn" onclick="learnNext()">${L.i + 1 < L.items.length ? 'التالي ←' : 'ابدأ الاختبار السريع ←'}</button>`;
}
function saveMn(id) { const v = ($('#mn') || {}).value; if (v == null) return; S.mn = S.mn || {}; if (v.trim()) S.mn[id] = v.trim(); else delete S.mn[id]; save(); }
function learnNext() {
  saveMn(L.items[L.i].id);
  L.i++;
  if (L.i < L.items.length) return learnShow();
  L.quiz = shuffle(L.items.slice()); L.qi = 0; L.done = 0;
  learnQuiz();
}
function learnQuiz() {
  const it = L.quiz[L.qi];
  $('#app').innerHTML = topBar('✅ تحقّق سريع', L.done, L.items.length) + quizCard(it, 'btn', learnAnswer);
}
function learnAnswer(ok) {
  const it = L.quiz[L.qi];
  if (ok) {
    L.done++;
    if (!S.cards[it.id]) { S.cards[it.id] = { b: 1, due: addDays(today(), 1), added: today(), r: 0, w: 0 }; logDay('n'); save(); }
  } else L.quiz.push(it);
  L.qi++;
  if (L.qi < L.quiz.length) return learnQuiz();
  $('#app').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:54px">🎉</div><h2>أحسنت!</h2><p>حفظت ${L.items.length} كلمات جديدة. ستعود إليك غداً في المراجعة.</p></div>
  <button class="btn" onclick="go('home')">الرئيسية</button><button class="btn sec" onclick="go('learn')">المزيد من الكلمات</button>`;
}

/* ---------------- question cards ---------------- */
let CUR = null;
function quizCard(it, mode, cb) {
  CUR = { it, mode, cb, answered: false };
  let body = '';
  if (it.t === 'n' && mode === 'btn') {
    body = `<div class="prompt">ما الأداة؟</div><div class="big de">${esc(it.w)}</div><div class="ar">${esc(it.ar)}</div>
      <div class="row" style="margin-top:14px">${['der', 'die', 'das'].map(a => `<button class="art ${a}" onclick="ansArt('${a}')">${a}</button>`).join('')}</div>`;
  } else if (it.t === 'n') {
    body = `<div class="prompt">اكتب الأداة + الكلمة${it.pf ? ' ثم الجمع' : ''}</div><div class="ar" style="font-size:26px">${esc(it.ar)}</div>
      <input id="a1" class="de" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="der / die / das …">
      ${it.pf ? `<input id="a2" class="de" dir="ltr" style="margin-top:8px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="die … (Plural)">` : ''}
      <button class="btn" onclick="ansType()">تحقّق</button>`;
  } else if (it.t === 'v') {
    body = `<div class="prompt">اكتب الفعل ثم Perfekt</div><div class="ar" style="font-size:26px">${esc(it.ar)}</div>
      <input id="a1" class="de" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Infinitiv">
      <div class="row" style="margin-top:10px"><button class="art hat" id="bh" onclick="pickAux('hat')">hat</button><button class="art ist" id="bi" onclick="pickAux('ist')">ist</button></div>
      <input id="a2" class="de" dir="ltr" style="margin-top:10px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Partizip II">
      <button class="btn" onclick="ansVerb()">تحقّق</button>`;
  } else {
    body = `<div class="prompt">اكتب الصفة بالألمانية</div><div class="ar" style="font-size:26px">${esc(it.ar)}</div>
      <input id="a1" class="de" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Adjektiv">
      <button class="btn" onclick="ansAdj()">تحقّق</button>`;
  }
  if (it.t !== 'n' && mode === 'btn' && it.t === 'v') { /* verbs in quick quiz: aux buttons only */
    body = `<div class="prompt">hat أم ist ؟</div><div class="big de">${esc(it.w)}</div><div class="ar">${esc(it.ar)}</div>
      <div class="row" style="margin-top:14px"><button class="art hat" onclick="ansAuxOnly('hat')">hat</button><button class="art ist" onclick="ansAuxOnly('ist')">ist</button></div>`;
  }
  if (it.t === 'a' && mode === 'btn') {
    body = `<div class="prompt">هل تتذكر الصفة؟</div><div class="ar" style="font-size:26px">${esc(it.ar)}</div>
      <button class="btn sec" onclick="reveal()">أظهر الجواب</button>`;
  }
  setTimeout(() => { const a = $('#a1'); if (a) a.focus(); }, 60);
  return `<div class="card ${it.t === 'n' ? '' : barCls(it)}" id="qc">${body}<div id="fb"></div></div>`;
}
function feedback(ok, extra = '') {
  if (CUR.answered) return; CUR.answered = true;
  const it = CUR.it;
  speak(speakText(it));
  const mn = (S.mn || {})[it.id];
  $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}">
    <div style="font-size:20px;font-weight:800">${ok ? '✓ صحيح' : '✗ الجواب الصحيح'}</div>
    <div class="big" style="font-size:28px">${itemHTML(it)}</div>${extra}
    ${it.t === 'n' && !ok ? hintHTML(it) : ''}${mn ? `<div class="hint">🧠 ${esc(mn)}</div>` : ''}
  </div><button class="btn" onclick="CUR.cb(${ok})">التالي ←</button>`;
  document.querySelectorAll('#qc button.art, #qc input').forEach(b => b.disabled = true);
  const bt = document.querySelector('#qc > .btn'); if (bt) bt.style.display = 'none';
}
function ansArt(a) {
  const it = CUR.it, ok = a === it.art;
  if (!ok) { const c = S.cards[it.id]; if (c) { c.wa = (c.wa || 0) + 1; save(); } }
  feedback(ok);
}
function ansAuxOnly(a) { feedback(a === auxOf(CUR.it.pf)); }
function reveal() { feedback(true, `<div class="row" style="margin-top:10px"><button class="btn sec" onclick="CUR.answered=true;CUR.cb(false)">لم أتذكر</button></div>`); }
function ansType() {
  const it = CUR.it;
  const v1 = norm($('#a1').value), want1 = norm(it.art + ' ' + it.w);
  let ok = v1 === want1;
  const artOk = v1.split(' ')[0] === it.art;
  let extra = '';
  if (it.pf) {
    const v2 = norm($('#a2').value).replace(/^die /, '');
    const okPl = v2 === norm(it.pf);
    if (!okPl) extra += `<div class="sub">الجمع: <span class="de c-pl">die ${esc(it.pf)}</span></div>`;
    ok = ok && okPl;
  }
  if (!artOk) { const c = S.cards[it.id]; if (c) { c.wa = (c.wa || 0) + 1; save(); } extra = '<div class="sub">❗ خطأ في الأداة</div>' + extra; }
  feedback(ok, extra);
}
let AUX = null;
function pickAux(a) { AUX = a; $('#bh').style.opacity = a === 'hat' ? 1 : .35; $('#bi').style.opacity = a === 'ist' ? 1 : .35; }
function ansVerb() {
  const it = CUR.it;
  const ok = stripSich($('#a1').value) === stripSich(it.w) && AUX === auxOf(it.pf) && norm($('#a2').value) === norm(partizip(it.pf));
  AUX = null;
  feedback(ok);
}
function ansAdj() { const it = CUR.it; feedback(norm($('#a1').value) === norm(it.w)); }

/* ---------------- review session ---------------- */
let R = null;
function startReview(ids) {
  setNav(null);
  const list = ids || shuffle(dueList());
  if (!list.length) {
    $('#app').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:54px">☀️</div><h2>لا مراجعة اليوم</h2><p>كل كلماتك في أمان. ${unseen().length ? 'جلسة الحفظ تنتظرك في المساء.' : ''}</p></div><button class="btn" onclick="go('home')">الرئيسية</button>`;
    return;
  }
  R = { q: list.map(id => ({ id, again: false })), i: 0, total: list.length, done: 0, ok: 0, practice: !!ids };
  reviewQ();
}
function modeFor(it) { if (it.t === 'n') return Math.random() < 0.5 ? 'btn' : 'type'; return 'type'; }
function reviewQ() {
  const e = R.q[R.i], it = BYID[e.id];
  if (!it) { R.i++; return R.i < R.q.length ? reviewQ() : reviewEnd(); }
  $('#app').innerHTML = topBar('☀️ المراجعة', R.done, R.total) + quizCard(it, e.again ? 'btn' : modeFor(it), reviewAnswer);
}
function reviewAnswer(ok) {
  const e = R.q[R.i];
  if (!e.again) { if (!R.practice) grade(e.id, ok); else { logDay('r'); logDay(ok ? 'ok' : 'ko'); if (!ok) { const c = S.cards[e.id]; if (c) { c.w = (c.w || 0) + 1; } } save(); } R.done++; if (ok) R.ok++; }
  if (!ok) R.q.push({ id: e.id, again: true });
  R.i++;
  if (R.i < R.q.length) return reviewQ();
  reviewEnd();
}
function reviewEnd() {
  const p = R.total ? Math.round(100 * R.ok / R.total) : 0;
  $('#app').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:54px">${p >= 90 ? '🏅' : p >= 70 ? '👍' : '💪'}</div><h2>${p}% صحيح</h2><p>راجعت ${R.total} كلمة، والأخطاء عادت إليك حتى أجبت صحيحاً.</p></div><button class="btn" onclick="go('home')">الرئيسية</button>`;
}

/* ---------------- Sunday cumulative test ---------------- */
let T = null;
function startTest() {
  setNav(null);
  const ids = learned();
  if (ids.length < 5) { $('#app').innerHTML = `<div class="card">احفظ بعض الكلمات أولاً، ثم عد للاختبار.</div><button class="btn" onclick="go('home')">رجوع</button>`; return; }
  const wk = addDays(today(), -7);
  const recent = shuffle(ids.filter(id => (S.cards[id].added || '') > wk));
  const old = shuffle(ids.filter(id => (S.cards[id].added || '') <= wk));
  let pick = recent.slice(0, 30); pick = pick.concat(old.slice(0, 40 - pick.length));
  if (pick.length < 40) pick = pick.concat(recent.slice(30, 30 + 40 - pick.length));
  T = { q: shuffle(pick), i: 0, score: 0, wrong: [] };
  $('#app').innerHTML = `<div class="card"><h2>🏆 الاختبار الشامل</h2><p>${T.q.length} سؤالاً من كل الكلمات منذ البداية: ${Math.min(recent.length, 30)} من هذا الأسبوع والباقي من القديمة.</p><p class="sub">الأسماء بالكتابة: الأداة + الكلمة. الأفعال: Perfekt. لا تلميحات أثناء الاختبار.</p></div><button class="btn gold" onclick="testQ()">ابدأ</button><button class="btn sec" onclick="go('home')">لاحقاً</button>`;
}
function testQ() {
  const it = BYID[T.q[T.i]];
  $('#app').innerHTML = topBar('🏆 الاختبار', T.i, T.q.length) + quizCard(it, 'type', testAnswer);
  const a2 = $('#a2'); if (a2 && it.t === 'n') { a2.remove(); CUR.noPl = true; }
}
function testAnswer(ok) {
  const id = T.q[T.i];
  if (ok) T.score++; else { T.wrong.push(id); const c = S.cards[id]; if (c) { c.b = 1; c.due = today(); c.w = (c.w || 0) + 1; } }
  logDay('r'); logDay(ok ? 'ok' : 'ko'); save();
  T.i++;
  if (T.i < T.q.length) return testQ();
  S.tests.push({ d: today(), score: T.score, total: T.q.length }); save();
  const p = Math.round(100 * T.score / T.q.length);
  $('#app').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:54px">${p >= 90 ? '🏆' : '📈'}</div><h2>${T.score} / ${T.q.length} (${p}%)</h2><p>${p >= 90 ? 'ممتاز! وصلت إلى هدف 90%.' : 'الهدف 90%. الكلمات الخاطئة أضيفت إلى مراجعة اليوم.'}</p></div>
  ${T.wrong.length ? `<div class="card list"><b>الكلمات الخاطئة</b>${T.wrong.map(id => `<div class="it">${itemHTML(BYID[id]).replace(/<div[^>]*>.*?<\/div>/g, '')}<span class="m">${esc(BYID[id].ar)}</span></div>`).join('')}</div>` : ''}
  <button class="btn" onclick="go('home')">الرئيسية</button>`;
}
// in test, nouns: check article+word only
const _ansType = ansType;
ansType = function () {
  if (CUR && CUR.noPl) { const it = CUR.it; const v1 = norm($('#a1').value); const ok = v1 === norm(it.art + ' ' + it.w); if (v1.split(' ')[0] !== it.art) { const c = S.cards[it.id]; if (c) { c.wa = (c.wa || 0) + 1; } } feedback(ok); return; }
  _ansType();
};

/* ---------------- den / dem drill ---------------- */
let D = null;
const AKK = { der: 'den', die: 'die', das: 'das' }, DAT = { der: 'dem', die: 'der', das: 'dem' };
function startDrill() {
  setNav(null);
  const pool = learned().map(id => BYID[id]).filter(it => it && it.t === 'n' && !it.plOnly);
  if (pool.length < 4) { $('#app').innerHTML = `<div class="card">احفظ بعض الأسماء أولاً.</div><button class="btn" onclick="go('home')">رجوع</button>`; return; }
  D = { q: shuffle(pool).slice(0, 10).map(it => ({ it, c: Math.random() < .5 ? 'akk' : 'dat' })), i: 0, ok: 0 };
  drillQ();
}
function drillQ() {
  const { it, c } = D.q[D.i];
  const s = c === 'akk' ? ['Ich suche', '.'] : ['Das Handy liegt neben', '.'];
  CUR = { it, answered: false };
  $('#app').innerHTML = topBar('🎯 den / dem', D.i, D.q.length) + `<div class="card">
    <div class="prompt">${c === 'akk' ? 'Akkusativ (suchen + Akk)' : 'Dativ (wo? neben + Dat)'}</div>
    <div class="sent de">${s[0]} <span class="blank">&nbsp;</span> ${esc(it.w)}${s[1]}</div><div class="ar">${esc(it.ar)}</div>
    <div class="row">${['den', 'dem', 'der'].map(a => `<button class="art ${a === 'der' ? 'der2' : a}" onclick="drillAns('${a}')">${a}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px">${['die', 'das'].map(a => `<button class="art ${a}2" onclick="drillAns('${a}')">${a}</button>`).join('')}</div>
    <div id="fb"></div></div>`;
}
function drillAns(a) {
  if (CUR.answered) return; CUR.answered = true;
  const { it, c } = D.q[D.i]; const right = (c === 'akk' ? AKK : DAT)[it.art]; const ok = a === right;
  if (ok) D.ok++;
  speak((c === 'akk' ? 'Ich suche ' : 'Das Handy liegt neben ') + right + ' ' + it.w);
  $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}"><b>${ok ? '✓ صحيح' : '✗ الصحيح: ' + right}</b>
    <div class="de" style="margin-top:6px"><span class="c-${it.art}">${it.art} ${esc(it.w)}</span> → ${c === 'akk' ? 'Akk' : 'Dat'}: <b>${right} ${esc(it.w)}</b></div>
    <div class="sub" style="margin-top:6px">${c === 'akk' ? 'في Akkusativ يتغيّر المذكّر فقط: der → den' : 'في Dativ: der/das → dem • die → der'}</div></div>
    <button class="btn" onclick="drillNext()">التالي ←</button>`;
  document.querySelectorAll('#app button.art').forEach(b => b.disabled = true);
}
function drillNext() {
  D.i++;
  if (D.i < D.q.length) return drillQ();
  logDay('r', 0);
  $('#app').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:54px">🎯</div><h2>${D.ok} / ${D.q.length}</h2></div><button class="btn" onclick="go('drill')">جولة أخرى</button><button class="btn sec" onclick="go('home')">الرئيسية</button>`;
}

/* ---------------- words list ---------------- */
let WF = { q: '', l: 'all' };
function words() {
  setNav('words');
  const opts = `<option value="all">كل الدروس</option><option value="mine">كلماتي</option>` + window.LESSONS.map((L, i) => `<option value="${i}">${L.n} · ${esc(L.t)}</option>`).join('');
  $('#app').innerHTML = `<h1>الكلمات</h1>
  <button class="btn gold" onclick="go('add')">+ إضافة كلمة</button>
  <div class="card"><input id="q" placeholder="بحث بالألمانية أو العربية" value="${esc(WF.q)}" oninput="WF.q=this.value;wordsList()"><select id="lf" style="margin-top:8px" onchange="WF.l=this.value;wordsList()">${opts}</select></div>
  <div class="card list" id="wl"></div>`;
  $('#lf').value = WF.l; wordsList();
}
function wordsList() {
  const q = norm(WF.q);
  let arr = allItems();
  if (WF.l === 'mine') arr = arr.filter(it => it.l == null || it.l < 0);
  else if (WF.l !== 'all') arr = arr.filter(it => String(it.l) === WF.l);
  if (q) arr = arr.filter(it => norm(it.w).includes(q) || String(it.ar).includes(WF.q.trim()));
  const show = arr.slice(0, 300);
  $('#wl').innerHTML = (show.map(it => {
    const c = S.cards[it.id];
    const tag = c ? (c.b >= 5 ? '⭐' : '✓') : '·';
    const w = it.t === 'n' ? `<span class="de c-${it.art}">${it.art} ${esc(it.w)}</span>` : `<span class="de">${esc(it.w)}</span>`;
    return `<div class="it" onclick="go('detail','${esc(it.id)}')"><span>${tag}</span><span class="w">${w}</span><span class="m">${esc(it.ar)}</span></div>`;
  }).join('') || '<div class="sub">لا نتائج</div>') + (arr.length > 300 ? `<div class="sub">… و${arr.length - 300} أخرى</div>` : '');
}
function detail(id) {
  setNav('words');
  const it = BYID[id]; const c = S.cards[id];
  $('#app').innerHTML = `<div class="top"><button class="x" onclick="go('words')">→ رجوع</button></div>
  <div class="card ${barCls(it)}"><div class="sub" style="text-align:center">${esc(lessonName(it))}</div><div class="big">${itemHTML(it)}</div><div class="ar">${esc(it.ar)}</div>
  <div style="text-align:center"><button class="speak" onclick="speak(speakText(BYID['${esc(id)}']))">🔊</button></div>
  ${hintHTML(it)}
  <label>صورتك الذهنية / ملاحظتك</label><textarea id="mn">${esc((S.mn || {})[id] || '')}</textarea>
  <button class="btn sec" onclick="saveMn('${esc(id)}');toast('حُفظت')">حفظ الملاحظة</button></div>
  <div class="card sub">${c ? `محفوظة منذ ${c.added} · المستوى ${c.b}/8 · المراجعة القادمة ${c.due} · صحيح ${c.r || 0} · خطأ ${c.w || 0}` : 'لم تُحفظ بعد'}</div>
  ${!c ? `<button class="btn" onclick="S.cards['${esc(id)}']={b:1,due:addDays(today(),1),added:today(),r:0,w:0};logDay('n');save();toast('أضيفت إلى المراجعة');go('detail','${esc(id)}')">أضفها إلى المراجعة الآن</button>` : ''}
  ${it.l == null || it.l < 0 ? `<button class="btn sec" style="color:var(--die)" onclick="delCustom('${esc(id)}')">حذف هذه الكلمة</button>` : ''}`;
}
function delCustom(id) { if (!confirm('حذف الكلمة نهائياً؟')) return; S.custom = S.custom.filter(x => x.id !== id); delete S.cards[id]; save(); reindex(); go('words'); }
function addWord() {
  setNav('words');
  $('#app').innerHTML = `<div class="top"><b>إضافة كلمة</b><button class="x" onclick="go('words')">إلغاء</button></div>
  <div class="card">
  <label>النوع</label><select id="t" onchange="addFields()"><option value="n">اسم</option><option value="v">فعل</option><option value="a">صفة</option></select>
  <div id="ff"></div>
  <label>المعنى بالعربية</label><input id="ar">
  <button class="btn" onclick="saveWord()">حفظ</button></div>`;
  addFields();
}
function addFields() {
  const t = $('#t').value;
  $('#ff').innerHTML = t === 'n' ? `<label>الأداة</label><div class="row">${['der', 'die', 'das'].map(a => `<button class="art ${a}" id="ad-${a}" onclick="NA='${a}';['der','die','das'].forEach(x=>$('#ad-'+x).style.opacity=x==='${a}'?1:.35)">${a}</button>`).join('')}</div>
    <label>الكلمة (بحرف كبير)</label><input id="w" class="de" dir="ltr" placeholder="Tisch">
    <label>الجمع كاملاً (اتركه فارغاً إن لم يوجد)</label><input id="p" class="de" dir="ltr" placeholder="Tische">`
    : t === 'v' ? `<label>الفعل (Infinitiv)</label><input id="w" class="de" dir="ltr" placeholder="fahren"><label>Perfekt</label><input id="p" class="de" dir="ltr" placeholder="ist gefahren">`
      : `<label>الصفة</label><input id="w" class="de" dir="ltr" placeholder="schnell"><label>الضد (اختياري)</label><input id="p" class="de" dir="ltr" placeholder="langsam">`;
  NA = null;
}
let NA = null;
function saveWord() {
  const t = $('#t').value, w = $('#w').value.trim(), p = $('#p').value.trim(), ar = $('#ar').value.trim();
  if (!w || !ar) return toast('أكمل الكلمة والمعنى');
  let it = { t, w, ar, l: -1, id: 'c:' + Date.now() };
  if (t === 'n') { if (!NA) return toast('اختر الأداة'); it.art = NA; it.w = w.charAt(0).toUpperCase() + w.slice(1); if (p) { it.pf = p.replace(/^die\s+/i, ''); it.pl = '…'; } }
  if (t === 'v') { if (!/^(hat|ist) /.test(p)) return toast('اكتب Perfekt مثل: hat gemacht'); it.pf = p; }
  if (t === 'a' && p) it.opp = p;
  S.custom.push(it); save(); reindex(); toast('أضيفت ✓'); go('detail', it.id);
}

/* ---------------- errors ---------------- */
function errors() {
  setNav('errors');
  const arr = learned().filter(id => (S.cards[id].w || 0) > 0).sort((a, b) => (S.cards[b].w || 0) - (S.cards[a].w || 0));
  $('#app').innerHTML = `<h1>سجل الأخطاء</h1><div class="sub">الكلمات التي أخطأت فيها، الأصعب أولاً. كلمة أخطأت فيها 3 مرات تحتاج صورة ذهنية أقوى.</div>
  ${arr.length ? `<button class="btn gold" onclick="startReview(shuffle(${JSON.stringify(arr.slice(0, 30)).replace(/"/g, '&quot;')}))">تدرّب على أصعب ${Math.min(30, arr.length)} كلمة</button>` : ''}
  <div class="card list">${arr.map(id => { const it = BYID[id], c = S.cards[id]; const w = it.t === 'n' ? `<span class="de c-${it.art}">${it.art} ${esc(it.w)}</span>` : `<span class="de">${esc(it.w)}</span>`; return `<div class="it" onclick="go('detail','${esc(id)}')"><span>${c.w >= 3 ? '🔴' : '🟠'}</span><span class="w">${w}</span><span class="m">✗${c.w}${c.wa ? ' · أداة ' + c.wa : ''}${(S.mn || {})[id] ? ' · 🧠' : ''}</span></div>`; }).join('') || '<div class="sub">لا أخطاء بعد 👌</div>'}</div>`;
}

/* ---------------- stats ---------------- */
function stats() {
  setNav('stats');
  const ids = learned(); const all = allItems().length;
  const mastered = ids.filter(id => S.cards[id].b >= 5).length;
  let ok = 0, ko = 0; Object.values(S.log).forEach(x => { ok += x.ok || 0; ko += x.ko || 0; });
  const days = []; for (let i = 13; i >= 0; i--) { const d = addDays(today(), -i); days.push([d, (S.log[d] || {}).r || 0, (S.log[d] || {}).n || 0]); }
  const mx = Math.max(1, ...days.map(d => d[1] + d[2]));
  const byArt = { der: 0, die: 0, das: 0 }; ids.forEach(id => { const it = BYID[id]; if (it.t === 'n' && byArt[it.art] != null) byArt[it.art] += S.cards[id].wa || 0; });
  $('#app').innerHTML = `<h1>الإحصائيات</h1>
  <div class="stat"><div class="card"><div class="v">${ids.length}</div><div class="sub">كلمة محفوظة من ${all}</div></div>
  <div class="card"><div class="v">${mastered}</div><div class="sub">⭐ ثابتة (المستوى 5+)</div></div>
  <div class="card"><div class="v">${ok + ko ? Math.round(100 * ok / (ok + ko)) : 0}%</div><div class="sub">نسبة الإجابات الصحيحة</div></div>
  <div class="card"><div class="v">🔥 ${streak()}</div><div class="sub">أيام متتالية</div></div></div>
  <div class="card"><b>آخر 14 يوماً</b><div class="bars" style="margin-top:10px">${days.map(d => `<div title="${d[0]}" style="height:${Math.round(100 * (d[1] + d[2]) / mx)}%"></div>`).join('')}</div><div class="sub">مراجعات + كلمات جديدة يومياً</div></div>
  <div class="card"><b>أخطاء الأداة حسب الجنس</b><div style="margin-top:8px"><span class="chip c-der">der: ${byArt.der}</span><span class="chip c-die">die: ${byArt.die}</span><span class="chip c-das">das: ${byArt.das}</span></div></div>
  <div class="card list"><b>الاختبارات الأسبوعية</b>${S.tests.slice().reverse().map(t => `<div class="it"><span>${t.d}</span><span class="m">${t.score}/${t.total} · ${Math.round(100 * t.score / t.total)}%</span></div>`).join('') || '<div class="sub">لا اختبارات بعد</div>'}</div>`;
}

/* ---------------- settings ---------------- */
const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function settings() {
  setNav('settings');
  $('#app').innerHTML = `<h1>الإعدادات</h1>
  <div class="card"><b>⏰ أوقات التنبيهات</b>
    <label>🌙 جلسة الحفظ (المساء)</label><input type="time" id="tl" value="${S.set.learn}">
    <label>☀️ المراجعة (الصباح أو منتصف النهار)</label><input type="time" id="tr" value="${S.set.review}">
    <label>🏆 الاختبار الشامل</label><div class="row"><select id="td">${DAYS.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select><input type="time" id="tt" value="${S.set.test}"></div>
    <button class="btn" onclick="saveTimes()">حفظ الأوقات</button>
    ${NATIVE ? `<button class="btn sec" onclick="Android.testNotification()">جرّب التنبيه الآن</button>` : '<div class="sub" style="margin-top:8px">التنبيهات تعمل في تطبيق أندرويد.</div>'}
  </div>
  <div class="card"><b>📘 عدد الكلمات الجديدة يومياً</b><input type="number" id="pd" min="3" max="50" value="${S.set.perDay}" style="margin-top:8px"><button class="btn sec" onclick="S.set.perDay=Math.max(3,Math.min(50,+$('#pd').value||15));save();toast('حُفظ')">حفظ</button></div>
  <div class="card"><b>💾 نسخة احتياطية</b><div class="sub">احفظ تقدّمك في ملف (مثلاً في Google Drive) لتسترجعه إذا غيّرت الهاتف.</div>
    <button class="btn" onclick="exportBackup()">تصدير نسخة احتياطية</button>
    <button class="btn sec" onclick="importBackup()">استيراد نسخة احتياطية</button><input type="file" id="bf" accept=".json,application/json" style="display:none" onchange="readFile(this)"></div>
  <div class="card"><b>🔄 التحديثات</b><div class="sub">الكلمات: نسخة ${window.DATA_V || 1} · التطبيق: ${APP_VER}</div>
    <button class="btn" onclick="checkUpdates()">ابحث عن تحديث</button><div id="upd"></div></div>
  <div class="card sub">Artikel-Meister ${APP_VER} · ${allItems().length} كلمة · صُنع لـ Hamza</div>`;
  $('#td').value = S.set.testDay;
}
function saveTimes() {
  S.set.learn = $('#tl').value || '20:00'; S.set.review = $('#tr').value || '08:00'; S.set.test = $('#tt').value || '10:00'; S.set.testDay = +$('#td').value; save();
  pushSchedule(); toast('حُفظت الأوقات ✓');
}
function pushSchedule() {
  if (!NATIVE) return;
  const p = s => s.split(':').map(Number);
  const [lh, lm] = p(S.set.learn), [rh, rm] = p(S.set.review), [th, tm] = p(S.set.test);
  try { window.Android.setSchedule(JSON.stringify({ lh, lm, rh, rm, th, tm, td: S.set.testDay })); } catch (e) {}
}
function exportBackup() {
  const txt = JSON.stringify(S);
  const name = 'artikel-meister-' + today() + '.json';
  if (NATIVE) { window.Android.saveBackup(name, txt); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; a.click();
}
function importBackup() { if (NATIVE) window.Android.loadBackup(); else $('#bf').click(); }
function readFile(inp) { const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => onBackup(r.result); r.readAsText(f); }
window.onBackup = function (txt) {
  try { const s = JSON.parse(txt); if (!s.cards) throw 0; if (!confirm('سيُستبدل تقدّمك الحالي بالنسخة الاحتياطية. متابعة؟')) return; localStorage.setItem(KEY, txt); S = load(); reindex(); pushSchedule(); toast('استُرجعت النسخة ✓'); go('home'); }
  catch (e) { toast('الملف غير صالح'); }
};
window.onBackupSaved = function (ok) { toast(ok ? 'حُفظت النسخة الاحتياطية ✓' : 'لم تُحفظ'); };

/* ---------------- updates ---------------- */
const CBS = {}; let CBN = 0;
window.__cb = function (id, ok, txt) { const f = CBS[id]; delete CBS[id]; if (f) f(ok, txt); };
function nat(name, ...args) { return new Promise((res, rej) => { const id = 'c' + (++CBN); CBS[id] = (ok, t) => ok ? res(t) : rej(t); Android[name](...args, id); }); }
function getText(url) {
  url += (url.includes('?') ? '&' : '?') + 't=' + Date.now();
  if (NATIVE) return nat('httpGet', url);
  return fetch(url, { cache: 'no-store' }).then(r => { if (!r.ok) throw r.status; return r.text(); });
}
async function checkUpdates() {
  const box = $('#upd'); box.innerHTML = '<div class="sub" style="margin-top:8px">جارٍ البحث…</div>';
  try {
    const V = JSON.parse(await getText(REMOTE + 'version.json'));
    let h = '';
    if (V.words > (window.DATA_V || 1)) h += `<div class="fb ok" style="margin-top:10px"><b>📚 كلمات جديدة متوفّرة</b><div class="sub">${esc(V.wordsNote || '')}</div><button class="btn" onclick="updateWords()">تحديث الكلمات</button></div>`;
    const myCode = NATIVE ? (+Android.appVersion() || 0) : 0;
    if (NATIVE && V.apk > myCode) h += `<div class="fb ok" style="margin-top:10px"><b>📲 نسخة جديدة من التطبيق: ${esc(V.apkName || '')}</b><div class="sub">${esc(V.apkNote || '')}</div><button class="btn" onclick="updateApp()">تحديث التطبيق</button></div>`;
    box.innerHTML = h || '<div class="sub" style="margin-top:8px">✓ كل شيء محدَّث.</div>';
  } catch (e) { box.innerHTML = '<div class="sub" style="margin-top:8px">⚠️ تعذّر الاتصال. تأكّد من الإنترنت ثم أعد المحاولة.</div>'; }
}
async function updateWords() {
  const box = $('#upd');
  try {
    box.innerHTML = '<div class="sub" style="margin-top:8px">تنزيل قائمة الكلمات…</div>';
    const P = JSON.parse(await getText(REMOTE + 'words.json'));
    if (!P.vocab || !P.lessons || !P.v) throw 'bad';
    if (NATIVE) {
      const need = [...new Set(Object.values(P.audio || {}))].filter(f => !BUILT_AUDIO.has(f));
      for (let i = 0; i < need.length; i++) {
        box.innerHTML = `<div class="sub" style="margin-top:8px">تنزيل التسجيلات… ${i + 1} / ${need.length}</div>`;
        try { await nat('download', REMOTE + 'audio/' + need[i] + '.ogg', 'audio/' + need[i] + '.ogg'); } catch (e) {}
      }
    }
    const before = window.VOCAB.length;
    localStorage.setItem('am_pack', JSON.stringify(P));
    toast(`✓ تمّ التحديث: ${P.vocab.length - before > 0 ? '+' + (P.vocab.length - before) + ' كلمة' : 'نسخة ' + P.v}`);
    setTimeout(() => location.reload(), 900);
  } catch (e) { box.innerHTML = '<div class="sub" style="margin-top:8px">⚠️ فشل التحديث. أعد المحاولة.</div>'; }
}
async function updateApp() {
  const box = $('#upd'); box.innerHTML = '<div class="sub" style="margin-top:8px">تنزيل التطبيق الجديد… (قد يستغرق دقيقة)</div>';
  try { await nat('installApk', REMOTE + 'Artikel-Meister.apk'); box.innerHTML = '<div class="sub" style="margin-top:8px">اضغط «تثبيت» في الشاشة التي ظهرت. تقدّمك محفوظ.</div>'; }
  catch (e) { box.innerHTML = '<div class="sub" style="margin-top:8px">' + (e === 'perm' ? '⚠️ اسمح للتطبيق بتثبيت التحديثات في الشاشة التي فُتحت، ثم اضغط «تحديث التطبيق» من جديد.' : '⚠️ فشل التنزيل. أعد المحاولة.') + '</div>'; }
}

/* ---------------- utils & start ---------------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
window.openMode = function (m) { if (['learn', 'review', 'test'].includes(m)) go(m); };
(function start() {
  if (!S.started) { S.started = today(); save(); pushSchedule(); }
  const m = (location.hash || '').replace('#', '');
  if (['learn', 'review', 'test'].includes(m)) go(m); else go('home');
})();
