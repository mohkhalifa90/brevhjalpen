// Brevhjälpen – app shell, views and interactions.
import { T, LOCALES, LANGS, RTL, IN_REVIEW } from './i18n.js';
import { analyze, toISO, daysBetween } from './analyzer.js';
import { LETTER_TYPES, UNKNOWN_TYPE, GLOSSARY, KOMMUNER, SENDERS, BREVKOD_TYPES, OFFICIAL } from './content.js';
import { SAMPLES } from './samples.js';
import { phraseById } from './phrases.js';
import { repliesFor, buildLetter, REPLIES } from './replies.js';
import { ITEMS, EVENTS, TASKS } from './school.js';
import { TEXTS as CT, MISSING as CM, FLAGS as CF, QUESTIONS as CQ } from './contracts.js';

const VERSION = '0.8.0';
const $ = (s, el = document) => el.querySelector(s);
const main = $('#main');
// In Arabic/Persian text, keep Latin words, numbers and web addresses in their own direction (1177.se, not se.1177).
const rt = (s) => {
  if (!RTL.includes(L())) return esc(s);
  // One <bdi> per run of Latin words, so "Mina pengar" or "ekonomiskt bistånd" keep their word order.
  const W = '(?:[A-Za-z0-9ÅÄÖåäö][A-Za-z0-9ÅÄÖåäö.\\-/:]*[A-Za-z0-9ÅÄÖåäö]|[A-Za-z0-9ÅÄÖåäö])';
  return esc(String(s ?? '').replace(new RegExp(`(${W}(?: ${W})*)`, 'g'), '\u0001$1\u0002'))
    .replace(/\u0001/g, '<bdi>').replace(/\u0002/g, '</bdi>');
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- state ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const browserLang = (navigator.language || 'sv').slice(0, 2);
const storedPrefs = store.get('bh.prefs', null);
const prefs = Object.assign({ lang: browserLang in LANGS ? browserLang : 'sv', kommun: '', size: 0, contrast: false, onboarded: false }, storedPrefs || {});
if (!(prefs.lang in LANGS)) prefs.lang = 'sv';
if (prefs.big && !prefs.size) prefs.size = 1; // older setting: "larger text" on/off
// People who used the app before onboarding existed should not see it now.
if (storedPrefs && !('onboarded' in storedPrefs)) prefs.onboarded = true;
let saved = store.get('bh.saved', []);
let current = null; // { result, text, savedId, pages, sample, typeId }
let busy = null;    // { cancelled }

const L = () => prefs.lang;
const t = (k, ...a) => { const v = T[L()][k] ?? T.sv[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const typeText = (type, lang = L()) => type[lang] || type.sv;
const intlLocale = () => (RTL.includes(L()) ? `${L()}-u-nu-latn` : LOCALES[L()]);
const fmtDate = (iso, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => new Date(iso + 'T12:00:00').toLocaleDateString(intlLocale(), opts);
const fmtShort = (iso) => fmtDate(iso, { weekday: 'long', day: 'numeric', month: 'long' });
const fmtMoney = (v) => new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK', minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
const savePrefs = () => store.set('bh.prefs', prefs);
const saveSaved = () => store.set('bh.saved', saved);
const telHref = (n) => `tel:${String(n).replace(/[^\d+]/g, '')}`;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600);
}

const ICON = {
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="chev" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  speak: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  web: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h14v-4"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 6.5L20.5 6"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  translate: '<svg viewBox="0 0 24 24"><path d="M4 5h9M8.5 3v2M6 5c.5 3 3 6 6 7.5M11 5c-.8 3.5-3.4 6.4-7 8M13 21l4-10 4 10M14.5 17.5h5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  page: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  table: '<svg viewBox="0 0 24 24"><path d="M3 9h18M6 9v11M18 9v11"/><rect x="7" y="4" width="10" height="5" rx="1"/></svg>',
  frame: '<svg viewBox="0 0 24 24"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M9 9h6M9 12h6M9 15h4"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
};
const ic = (name, size = 18) => ICON[name].replace('<svg', `<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`);

// ---------- shell ----------
function applyLang() {
  const root = document.documentElement;
  root.lang = L();
  root.dir = RTL.includes(L()) ? 'rtl' : 'ltr';
  root.classList.toggle('s1', prefs.size === 1);
  root.classList.toggle('s2', prefs.size === 2);
  root.classList.toggle('hc', !!prefs.contrast);
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  const sel = $('#langSel');
  if (sel.options.length !== Object.keys(LANGS).length) sel.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}" lang="${k}">${v}</option>`).join('');
  sel.value = L();
  $('#aaBtn').setAttribute('aria-label', `${t('aTextSize')}: ${[t('sizeNormal'), t('sizeLarge'), t('sizeXL')][prefs.size]}`);
  $('.skip').textContent = t('skip');
  $('.tabs').setAttribute('aria-label', t('navMore'));
}
$('#langSel').addEventListener('change', (e) => { prefs.lang = e.target.value; savePrefs(); applyLang(); route(); });
$('#aaBtn').addEventListener('click', () => {
  prefs.size = (prefs.size + 1) % 3; savePrefs(); applyLang();
  toast(`${t('textSizeLabel')}: ${[t('sizeNormal'), t('sizeLarge'), t('sizeXL')][prefs.size]}`);
});

function setNav(key) {
  document.querySelectorAll('[data-nav]').forEach((a) => (a.dataset.nav === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
}
function view(html, nav) {
  stopSpeech();
  setNav(nav);
  document.documentElement.classList.remove('ob');
  main.innerHTML = html;
  main.firstElementChild?.classList.add('fade');
  window.scrollTo(0, 0);
}
function focusMain() { main.focus({ preventScroll: true }); }
function kommunHelp(kommun) {
  return `<section class="card helpcard"><h2 style="margin:0">${t('help')} · ${esc(kommun.short)}</h2><p class="small muted" style="margin:0">${esc(kommun.help[L()] || kommun.help.en)}</p><div class="actions"><a class="btn soft sm" href="${telHref(kommun.phone)}">${ICON.phone}<span class="num">${esc(kommun.phone)}</span></a><a class="btn ghost sm" href="${kommun.web}" target="_blank" rel="noopener">${ICON.web}${t('website')}</a></div></section>`;
}

// ---------- onboarding (first start) ----------
const OB_ART = ['camera', 'check', 'lock'];
function onboarding(step = 0) {
  stopSpeech();
  setNav('');
  document.documentElement.classList.add('ob');
  if (step === 0) {
    main.innerHTML = `<section class="ob-wrap fade">
      <svg class="ob-logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="var(--brand)"/><path d="M9 13.5h22v14a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 9 27.5z" fill="#fff"/><path d="m9.5 14 10.5 8 10.5-8" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linejoin="round"/><circle cx="29.5" cy="27.5" r="6.5" fill="var(--sun)"/><path d="m26.6 27.6 2 2 3.6-3.8" fill="none" stroke="var(--brand)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h2 class="ob-title" tabindex="-1" id="obT">Brevhjälpen</h2>
      <p class="ob-multi">${Object.keys(LANGS).map((k) => `<span lang="${k}" dir="auto">${esc(T[k].obChoose)}</span>`).join('')}</p>
      <div class="ob-langs" role="group">${Object.entries(LANGS).map(([k, v]) => `<button type="button" class="ob-lang" data-lang="${k}" lang="${k}" aria-pressed="${k === L()}">${esc(v)}${ic('check', 20)}</button>`).join('')}</div>
    </section>`;
    main.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => { prefs.lang = b.dataset.lang; savePrefs(); applyLang(); onboarding(1); }));
    $('#obT').focus({ preventScroll: true });
    return;
  }
  const i = step - 1;
  const last = step === 3;
  main.innerHTML = `<section class="ob-wrap fade">
    <div class="ob-art" aria-hidden="true">${ic(OB_ART[i], 64)}</div>
    <p class="ob-count" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n === step ? 'on' : ''}"></i>`).join('')}</p>
    <h2 class="ob-title" tabindex="-1" id="obT">${rt(t(`ob${step}Title`))}</h2>
    <p class="ob-text">${rt(t(`ob${step}Text`))}</p>
    ${last ? `<div class="ob-kommun"><label for="obK">${t('obKommun')}</label><select id="obK"><option value="">—</option>${Object.entries(KOMMUNER).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}</select><p class="small muted">${t('obKommunNote')}</p></div>` : ''}
    <div class="ob-nav">
      <button type="button" class="btn ghost" id="obPrev">${t('obBack')}</button>
      <button type="button" class="btn solid grow" id="obNext">${last ? t('obStart') : t('obNext')}</button>
    </div>
    ${last ? '' : `<button type="button" class="linkbtn" id="obSkip">${t('obSkip')}</button>`}
  </section>`;
  if (last) { $('#obK').value = prefs.kommun || ''; $('#obK').onchange = (e) => { prefs.kommun = e.target.value; savePrefs(); }; }
  const finish = () => { prefs.onboarded = true; savePrefs(); document.documentElement.classList.remove('ob'); location.hash = '#/'; route(); };
  $('#obPrev').onclick = () => onboarding(step - 1);
  $('#obNext').onclick = () => (last ? finish() : onboarding(step + 1));
  if ($('#obSkip')) $('#obSkip').onclick = finish;
  $('#obT').focus({ preventScroll: true });
}

// ---------- saved letters: helpers ----------
const keyOf = (s) => s.deadline?.iso || s.meeting?.iso || null;
const daysTo = (iso) => daysBetween(new Date(), new Date(iso + 'T12:00:00'));
const urgencyOf = (n) => (n == null ? 'low' : n < 0 ? 'late' : n <= 7 ? 'high' : n <= 21 ? 'medium' : 'low');
function letterRow(s, { actions = false } = {}) {
  const type = typeById(s.typeId);
  const key = keyOf(s);
  const n = key ? daysTo(key) : null;
  const meta = [esc(s.sender?.name || t('unknownSender'))];
  if (key) meta.push(`${esc(fmtDate(key, { day: 'numeric', month: 'short' }))} · <b>${esc(relText(n))}</b>`);
  return `<div class="lrow ${s.done ? 'done' : urgencyOf(n)}">
    <a class="li" href="#/sparat/${esc(s.id)}"><span class="ic">${ICON.mail}</span><span class="tx"><span class="t">${esc(typeText(type).title)}</span><span class="s">${meta.join(' · ')}</span></span>${ICON.chev}</a>
    ${actions ? `<div class="lacts"><button type="button" class="btn ghost sm" data-done="${esc(s.id)}" aria-pressed="${!!s.done}">${ic('check')}${s.done ? t('markUndone') : t('markDone')}</button><button type="button" class="btn ghost sm" data-del="${esc(s.id)}">${ic('trash')}${t('remove')}</button></div>` : ''}
  </div>`;
}
const upcoming = () => saved.filter((s) => !s.done && keyOf(s) && daysTo(keyOf(s)) >= 0).sort((a, b) => keyOf(a).localeCompare(keyOf(b)));

// ---------- home ----------
function home() {
  const kommun = KOMMUNER[prefs.kommun];
  const soon = upcoming().slice(0, 3);
  view(`<div style="display:contents">
    <section class="card hero" aria-labelledby="hTitle">
      <h2 id="hTitle">${t('heroTitle')}</h2>
      <p>${t('heroText')}</p>
      <div class="row">
        <button class="btn primary grow big" id="btnCam" type="button">${ICON.camera}${t('takePhoto')}</button>
        <button class="btn light grow" id="btnFile" type="button">${ICON.image}${t('pickImagesPdf')}</button>
      </div>
      <a class="pastelink" href="#/text">${ICON.copy}${t('pasteText')}</a>
      <ul class="phototips" aria-label="${esc(t('tips'))}">
        <li>${ic('sun', 22)}<span>${t('tipLight')}</span></li>
        <li>${ic('table', 22)}<span>${t('tipFlat')}</span></li>
        <li>${ic('frame', 22)}<span>${t('tipWhole')}</span></li>
      </ul>
      <p class="lock">${ICON.lock}${t('privacyLine')}</p>
    </section>
    ${soon.length ? `<section class="card sec"><div class="sechead"><h2>${t('upcomingTitle')}</h2><a href="#/brev" class="linkbtn">${t('seeAll')}</a></div><div class="list">${soon.map((s) => letterRow(s)).join('')}</div></section>` : ''}
    <section class="sec"><div class="grid2">
      <a class="tool" href="#/brev">${ICON.save}${t('navLetters')}<span>${saved.length ? esc(t('lettersIntro')) : esc(t('savedEmpty'))}</span></a>
      <a class="tool" href="#/ord">${ICON.book}${t('navWords')}<span>${t('wordsIntro')}</span></a>
    </div>
    <a class="tool wide" href="#/avtal">${ICON.check}${t('cTitle')}<span>${t('cTool')}</span></a></section>
    <details class="card fold"><summary><h2>${t('demoTitle')}</h2>${ICON.chev}</summary>
      <p class="muted small" style="margin:0 0 4px">${t('demoNote')}</p>
      <div class="list">${SAMPLES.map((s) => `<button class="li" type="button" data-sample="${s.id}"><span class="ic">${ICON.mail}</span><span class="tx"><span class="t">${esc(s.label[L()] || s.label.en)}</span></span>${ICON.chev}</button>`).join('')}</div>
    </details>
    ${kommun ? kommunHelp(kommun) : ''}
    <span class="pilot">${t('pilot')}</span>
  </div>`, 'home');
  $('#btnCam').onclick = () => openPicker('cam');
  $('#btnFile').onclick = () => openPicker('file');
  main.querySelectorAll('[data-sample]').forEach((b) => (b.onclick = () => {
    const s = SAMPLES.find((x) => x.id === b.dataset.sample);
    showResult(s.text(new Date()), { sample: true });
  }));
}

// The camera or the gallery; "append" adds the photo as another page of the current letter.
let pickMode = 'new';
function pasteView() {
  view(`<div style="display:contents">
    <button class="back" type="button" id="backBtn">${ICON.back}${t('back')}</button>
    <section class="card"><h2 tabindex="-1" id="pT">${t('pasteTitle')}</h2><p class="small muted" style="margin:-4px 0 10px">${t('pasteNote')}</p>
      <textarea class="edit" id="pasteT" rows="10" lang="sv" dir="ltr" placeholder="${esc(t('pastePh'))}"></textarea>
      <div class="actions"><button class="btn solid" type="button" id="pasteGo">${ICON.check}${t('pasteGo')}</button></div>
      <p class="lock">${ICON.lock}${t('privacyLine')}</p></section></div>`, '');
  $('#backBtn').onclick = () => { location.hash = '#/'; };
  $('#pasteGo').onclick = () => { const v = $('#pasteT').value.trim(); if (v.length > 10) showResult(v, { pasted: true }); else $('#pasteT').focus(); };
  $('#pT').focus({ preventScroll: true });
}

function openPicker(kind, mode = 'new') { pickMode = mode; $(kind === 'cam' ? '#camInput' : '#fileInput').click(); }
for (const id of ['#camInput', '#fileInput']) {
  // Several photos can be chosen at once: they are read one after the other as pages of the same letter.
  $(id).addEventListener('change', (e) => {
    const files = [...(e.target.files || [])]; e.target.value = '';
    if (files.length) scan(files[0], pickMode, { queue: files.slice(1) });
  });
}

// ---------- scanning ----------
async function scan(file, mode = 'new', { skipCheck = false, canvas: given = null, queue = [] } = {}) {
  if (!given) { const { isPdf } = await import('./pdf.js'); if (isPdf(file)) return scanPdf(file, mode, queue); }
  const job = { cancelled: false }; busy = job;
  const append = mode === 'append' && current?.text;
  const pageNo = append ? (current.pages || 1) + 1 : 1;
  const total = pageNo + queue.length;
  view(`<section class="card proc" aria-live="polite">
    ${total > 1 ? `<p class="pageof">${esc(t('pageOf', pageNo, total))}</p>` : ''}
    <div id="prev"></div>
    <ol class="steps"><li id="s1" class="on"><span class="dot"></span>${t('stepPrep')}</li><li id="s2"><span class="dot"></span>${t('stepRead')}</li><li id="s3"><span class="dot"></span>${t('stepUnderstand')}</li></ol>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="${esc(t('stepRead'))}"><i></i></div>
    <p class="muted small" id="pmsg" style="margin:0">${t('stepWait')}</p>
    <button class="btn ghost sm" id="cancel" type="button">${t('cancel')}</button>
  </section>`, 'home');
  $('#cancel').onclick = () => { job.cancelled = true; if (append && current?.result) renderResult(); else { location.hash = '#/'; home(); } };
  const setStep = (n) => ['s1', 's2', 's3'].forEach((id, i) => { const el = $('#' + id); if (!el) return; el.className = i < n ? 'done' : i === n ? 'on' : ''; });
  const setBar = (p) => { const b = $('.bar'); if (b) { b.firstElementChild.style.width = p + '%'; b.setAttribute('aria-valuenow', String(Math.round(p))); } };
  try {
    const { prepareImage, recognize, qualityProblem } = await import('./ocr.js');
    const canvas = given || await prepareImage(file);
    if (job.cancelled) return;
    // Say it before spending 30 seconds on a photo that will not read well.
    const problem = skipCheck ? null : qualityProblem(canvas.quality);
    if (problem) { busy = null; return qualityWarning(problem, canvas, file, mode, queue); }
    const prev = $('#prev'); if (prev) { const thumb = canvas.cloneNode(); thumb.getContext('2d').drawImage(canvas, 0, 0); prev.appendChild(thumb); thumb.setAttribute('aria-hidden', 'true'); }
    setStep(1); setBar(8);
    const firstTimer = setTimeout(() => { const m = $('#pmsg'); if (m) m.textContent = t('firstLoad'); }, 2500);
    const { text } = await recognize(canvas, (m) => {
      if (job.cancelled) return;
      if (m.status === 'recognizing text') setBar(20 + m.progress * 75);
      else if (typeof m.progress === 'number') setBar(8 + m.progress * 12);
    });
    clearTimeout(firstTimer);
    if (job.cancelled) return;
    setStep(2); setBar(100);
    if (text.replace(/\s/g, '').length < 20) throw new Error('empty');
    await new Promise((r) => setTimeout(r, 300));
    const all = append ? `${current.text}\n\n${text}` : text;
    if (queue.length) {
      // More pages to read: keep the text so far and go on with the next photo.
      current = { result: null, text: all, savedId: null, pages: pageNo, sample: false, typeId: append ? current.typeId : null };
      busy = null;
      return scan(queue[0], 'append', { queue: queue.slice(1) });
    }
    showResult(all, { pages: pageNo, typeId: append ? current.typeId : null });
    if (pageNo > 1) toast(t('pageAdded'));
  } catch (err) {
    if (job.cancelled) return;
    console.error(err);
    view(`<section class="card proc"><h2>${t('ocrFailed')}</h2><p class="small muted" style="margin:0">${esc(String(err && err.message || err).slice(0, 160))}</p><div class="actions"><button class="btn solid" id="again" type="button">${ICON.camera}${t('takePhoto')}</button><a class="btn ghost" href="#/">${t('back')}</a></div></section>`, 'home');
    $('#again').onclick = () => openPicker('cam', mode);
  } finally { if (busy === job) busy = null; }
}

// A PDF (from Kivra, an e-service or a scanner): text pages are read directly, scanned pages by text recognition.
async function scanPdf(file, mode, queue) {
  const job = { cancelled: false }; busy = job;
  const append = mode === 'append' && current?.text;
  view(`<section class="card proc" aria-live="polite">
    <p class="pageof" id="pdfPage">${esc(t('pdfOpening'))}</p>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="${esc(t('stepRead'))}"><i></i></div>
    <p class="muted small" id="pmsg" style="margin:0">${t('pdfNote')}</p>
    <button class="btn ghost sm" id="cancel" type="button">${t('cancel')}</button>
  </section>`, 'home');
  $('#cancel').onclick = () => { job.cancelled = true; if (append && current?.result) renderResult(); else { location.hash = '#/'; home(); } };
  const setBar = (p) => { const b = $('.bar'); if (b) { b.firstElementChild.style.width = p + '%'; b.setAttribute('aria-valuenow', String(Math.round(p))); } };
  try {
    const { readPdf } = await import('./pdf.js');
    const { pages } = await readPdf(file, { onPage: (i, n) => { const el = $('#pdfPage'); if (el) el.textContent = t('pageOf', i, n); setBar((i - 1) / n * 40); } });
    if (job.cancelled) return;
    const texts = [];
    for (let i = 0; i < pages.length; i++) {
      if (job.cancelled) return;
      const p = pages[i];
      const el = $('#pdfPage'); if (el) el.textContent = t('pageOf', i + 1, pages.length);
      if (p.text) { texts.push(p.text); setBar(40 + (i + 1) / pages.length * 60); continue; }
      const { prepareImage, recognize } = await import('./ocr.js');
      const blob = await new Promise((r) => p.canvas.toBlob(r, 'image/png'));
      const canvas = await prepareImage(blob);
      const { text } = await recognize(canvas, (m) => { if (m.status === 'recognizing text') setBar(40 + (i + m.progress) / pages.length * 60); });
      texts.push(text);
    }
    if (job.cancelled) return;
    const text = texts.join('\n\n');
    if (text.replace(/\s/g, '').length < 20) throw new Error('empty');
    const before = append ? current.pages || 1 : 0;
    const all = append ? `${current.text}\n\n${text}` : text;
    const pageCount = before + pages.length;
    busy = null;
    if (queue.length) {
      current = { result: null, text: all, savedId: null, pages: pageCount, sample: false, typeId: append ? current.typeId : null };
      return scan(queue[0], 'append', { queue: queue.slice(1) });
    }
    showResult(all, { pages: pageCount, typeId: append ? current.typeId : null });
  } catch (err) {
    if (job.cancelled) return;
    console.error(err);
    view(`<section class="card proc"><h2>${t('pdfFailed')}</h2><p class="small muted" style="margin:0">${esc(String(err && err.message || err).slice(0, 160))}</p><div class="actions"><a class="btn ghost" href="#/">${t('back')}</a></div></section>`, 'home');
  } finally { if (busy === job) busy = null; }
}

function qualityWarning(problem, canvas, file, mode, queue = []) {
  view(`<section class="card proc" role="alert">
    <div id="prev"></div>
    <h2 style="margin:0">${problem === 'dark' ? t('qDark') : t('qBlur')}</h2>
    <p style="margin:0">${t('qText')}</p>
    <ul class="phototips dark-tips" aria-hidden="true"><li>${ic('sun', 22)}<span>${t('tipLight')}</span></li><li>${ic('table', 22)}<span>${t('tipFlat')}</span></li><li>${ic('frame', 22)}<span>${t('tipWhole')}</span></li></ul>
    <div class="actions" style="justify-content:center"><button class="btn solid" id="qRetake" type="button">${ICON.camera}${t('qRetake')}</button><button class="btn ghost" id="qGo" type="button">${t('qContinue')}</button></div>
  </section>`, 'home');
  const thumb = canvas.cloneNode(); thumb.getContext('2d').drawImage(canvas, 0, 0); thumb.setAttribute('aria-hidden', 'true'); $('#prev').appendChild(thumb);
  $('#qRetake').onclick = () => openPicker('cam', mode);
  $('#qGo').onclick = () => scan(file, mode, { skipCheck: true, canvas, queue });
  $('#qRetake').focus();
}

// ---------- official guidance for a letter type ----------
function officialHtml(typeId) {
  const o = OFFICIAL[typeId];
  if (!o) return '';
  return `<div class="official"><div><b>${t('whereToLook')}</b><p style="margin:2px 0 0">${rt(o.where[L()] || o.where.en)}</p></div>
    <a class="btn ghost sm" href="${esc(o.url)}" target="_blank" rel="noopener">${ICON.web}<span>${t('officialInfo')}: <span dir="ltr">${esc(o.name.split(':')[0])}</span></span></a></div>`;
}

// ---------- result ----------
function typeById(id) { return LETTER_TYPES.find((x) => x.id === id) || UNKNOWN_TYPE; }
function relText(n) { return n < 0 ? t('daysAgo', -n) : n === 0 ? t('today') : n === 1 ? t('tomorrow') : t('inDays', n); }

function showResult(text, { pages = 1, sample = false, typeId = null, pasted = false } = {}) {
  const result = analyze(text, { typeId });
  current = { result, text: result.text, savedId: null, pages, sample, typeId, pasted }; // keep only the masked text (personnummer hidden)
  if (location.hash !== '#/resultat') history.pushState(null, '', '#/resultat');
  renderResult();
}

function fromSaved(s) {
  const key = keyOf(s);
  const daysLeft = key ? daysTo(key) : null;
  return { ...s, type: typeById(s.typeId), text: null, glossary: [], daysLeft, urgency: urgencyOf(daysLeft), confidence: 1 };
}

// ---------- documents checklist ----------
// The documents the letter asks for, in Swedish as written, with ticks kept on this device only.
const docsKey = (docs) => 'bh.docs.' + [...JSON.stringify(docs)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
function docsCard(docs) {
  if (!docs) return '';
  let n = 0;
  const groups = docs.map((g) => `${g.name ? `<h3 class="docgrp" lang="sv" dir="ltr">${esc(g.name)}</h3>` : ''}<ul class="docs" lang="sv" dir="ltr">${g.items.map((it) => {
    const id = `doc${n++}`;
    return `<li><input type="checkbox" id="${id}" data-i="${n - 1}"><label for="${id}">${esc(it)}</label></li>`;
  }).join('')}</ul>`).join('');
  return `<section class="card" id="docsCard"><h2>${t('docsTitle')} <span class="docscount" id="docsCount"></span></h2>
    <p class="muted" style="margin-top:0">${t('docsNote')}</p>${groups}</section>`;
}
function bindDocs(docs) {
  const card = $('#docsCard');
  if (!docs || !card) return;
  const key = docsKey(docs);
  let done = [];
  try { done = JSON.parse(localStorage.getItem(key) || '[]'); } catch { /* storage unavailable */ }
  const boxes = [...card.querySelectorAll('input[type=checkbox]')];
  const update = () => { $('#docsCount').textContent = `${boxes.filter((b) => b.checked).length}/${boxes.length}`; };
  boxes.forEach((b) => {
    b.checked = done.includes(+b.dataset.i);
    b.onchange = () => {
      done = boxes.filter((x) => x.checked).map((x) => +x.dataset.i);
      try { localStorage.setItem(key, JSON.stringify(done)); } catch { /* ignore */ }
      update();
    };
  });
  update();
}

function phoneBtn(phone) {
  const lbl = phone.caseworker ? `${t('callCaseworker')} <span class="num">${esc(phone.number)}</span>` : phone.switchboard ? esc(t('callSwitch', phone.name || '')) : phone.name ? esc(t('callSender', phone.name)) : `${t('callNumber')} <span class="num">${esc(phone.number)}</span>`;
  return `<a class="btn soft" href="${telHref(phone.number)}">${ICON.phone}<span>${lbl}${phone.switchboard ? `<span class="small" style="display:block;font-weight:400">${t('switchNote')}</span>` : ''}</span></a>`;
}

// The phone number to call about this letter: the clinic, a number in the letter, or the municipality.
function phoneFor(r) {
  if (r.clinic?.phone) return { number: r.clinic.phone, name: r.clinic.name };
  // 1177 and 112 are services, not the sender's own number.
  const ps = (r.keyPoints?.phones || []).filter((x) => x.number.replace(/\D/g, '').length >= 6);
  const p = ps.find((x) => !x.switchboard);
  if (p && p.top && /handl[äa]ggare|socialsekreterare/i.test(r.text)) return { number: p.number, caseworker: true };
  if (p) return { number: p.number, name: r.sender?.name };
  const sw = ps[0];
  if (sw) return { number: sw.number, switchboard: true, name: r.sender?.name };
  const k = r.sender?.id === 'kommun' && KOMMUNER[prefs.kommun];
  if (k) return { number: k.phone, name: k.short, switchboard: true };
  return null;
}

// One sentence for the most important thing to do, built from the letter type and the dates found.
function nextStepText(r, tt, key) {
  if (r.type === UNKNOWN_TYPE) return t('nsUnknown');
  if (r.contract) return r.contract.flags.some((f) => CF[f].level === 'stop') ? t('nsContractStop') : r.contract.flags.length || r.contract.missing.length ? t('nsContractAsk', r.contract.flags.length + r.contract.missing.length) : t('nsContractOk');
  if (r.school) {
    const nx = r.school.next;
    if (!nx) return r.school.tasks.length ? schoolLabel(TASKS, r.school.tasks[0].id) : t('nsSchool');
    if (nx.deadline) return t('nsSchoolTask', schoolLabel(TASKS, nx.id), fmtShort(nx.deadline));
    return t('nsSchoolEvent', schoolLabel(EVENTS, nx.id), fmtShort(nx.date), nx.time?.from || null);
  }
  if (r.type.sections) return t('nsForm');
  const a = r.type.actions;
  const d = key ? fmtShort(key.iso) : null;
  if (a[0] === 'pay' || (a.includes('pay') && a[0] !== 'reply' && r.amount && r.deadline)) return r.amount ? t('nsPay', fmtMoney(r.amount.value), d) : tt.todo[0];
  if (a[0] === 'attend') return r.meeting ? t('nsAttend', fmtShort(r.meeting.iso), r.meeting.time) : tt.todo[0];
  if (a[0] === 'reply') return t('nsReply', d);
  if (a[0] === 'submit') return t('nsSubmit', d);
  if (a.includes('appeal')) return t('nsAppeal', d);
  return t('nsRead');
}

const fold = (id, title, body, open = false, extra = '') => `<details class="card fold" id="${id}" ${open ? 'open' : ''}><summary><h2>${title}${extra}</h2>${ICON.chev}</summary>${body}</details>`;

// ---------- a contract to check before signing ----------
const cl = (o) => o[L()] || o.en;
function contractCard(r) {
  const c = r.contract;
  if (!c) return '';
  const val = (k, v) => {
    if (k === 'rent' || k === 'firstRent' || k === 'deposit') return `<span class="num">${esc(fmtMoney(v))}</span>`;
    if (k === 'furnished') return esc(t('cYes'));
    if (k === 'notice' && v === '0') return esc(t('cNone'));
    if (k === 'holiday') return esc(v === 'law' ? t('cByLaw') : t('cDays', v));
    if (k === 'probation') return esc(t('cMonths', v));
    if (k === 'cba') return esc(v === 'no' ? t('cNo') : t('cYes'));
    return `<span lang="sv" dir="ltr">${esc(v)}</span>`;
  };
  const found = Object.entries(c.found).map(([k, v]) => `<div class="r"><span class="k">${esc(cl(CT[k]))}</span><span class="v">${val(k, v)}</span></div>`).join('');
  const flags = c.flags.map((id) => { const f = CF[id]; return `<li class="cflag ${f.level}"><b data-say>${esc(cl(f.t))}</b><span data-say>${esc(cl(f.act))}</span></li>`; }).join('');
  const missing = c.missing.map((id) => `<li data-say>${esc(cl(CM[id]))}</li>`).join('');
  const qs = CQ[c.kind].map((q) => `<li><span data-say>${esc(cl(q))}</span>${L() !== 'sv' ? `<small lang="sv" dir="ltr">${esc(q.sv)}</small>` : ''}</li>`).join('');
  const help = c.kind === 'rental'
    ? `<a class="li" href="https://www.hyresgastforeningen.se" target="_blank" rel="noopener"><span class="ic">${ICON.help}</span><span class="tx"><span class="t">Hyresgästföreningen</span><span class="s">${esc(t('cHelpHgf'))}</span></span>${ICON.chev}</a>
       <a class="li" href="https://www.domstol.se/hyres-och-arrendenamnd/" target="_blank" rel="noopener"><span class="ic">${ICON.help}</span><span class="tx"><span class="t">Hyresnämnden</span><span class="s">${esc(t('cHelpHn'))}</span></span>${ICON.chev}</a>`
    : `<div class="li"><span class="ic">${ICON.help}</span><span class="tx"><span class="t">${esc(t('cUnion'))}</span><span class="s">${esc(t('cHelpUnion'))}</span></span></div>`;
  return `${flags ? `<section class="card"><h2>${t('cFlags')}</h2><ul class="cflags">${flags}</ul></section>` : `<section class="card"><h2>${t('cFlags')}</h2><p style="margin:0" data-say>${t('cNoFlags')}</p></section>`}
    ${missing ? `<section class="card"><h2>${t('cMissing')}</h2><p class="small muted" style="margin:-4px 0 8px">${t('cMissingNote')}</p><ul class="cmissing">${missing}</ul></section>` : ''}
    ${found ? `<section class="card"><h2>${t('cFound')}</h2><div class="kv">${found}</div></section>` : ''}
    <section class="card"><h2>${t('cQuestions')}</h2><p class="small muted" style="margin:-4px 0 8px">${t('cQuestionsNote')}</p><ol class="cqs">${qs}</ol></section>
    <section class="card"><h2>${t('cHelp')}</h2><div class="list">${help}</div><p class="small muted" style="margin:10px 0 0">${t('cDisclaimer')}</p></section>`;
}

function contractView() {
  view(`<div style="display:contents">
    <button class="back" type="button" id="backBtn">${ICON.back}${t('back')}</button>
    <section class="card hero"><h2 tabindex="-1" id="cT">${t('cTitle')}</h2><p>${t('cIntro')}</p>
      <div class="row"><button class="btn primary grow big" id="cCam" type="button">${ICON.camera}${t('takePhoto')}</button><button class="btn light grow" id="cFile" type="button">${ICON.image}${t('pickImagesPdf')}</button></div>
      <a class="pastelink" href="#/text">${ICON.copy}${t('pasteText')}</a>
      <p class="lock">${ICON.lock}${t('privacyLine')}</p></section>
    <section class="card"><h2>${t('cWhat')}</h2><ul class="cmissing"><li>${t('cWhatRent')}</li><li>${t('cWhatJob')}</li></ul><p class="small muted" style="margin:8px 0 0">${t('cDisclaimer')}</p></section>
  </div>`, '');
  $('#backBtn').onclick = () => { location.hash = '#/'; };
  $('#cCam').onclick = () => openPicker('cam');
  $('#cFile').onclick = () => openPicker('file');
  $('#cT').focus({ preventScroll: true });
}

// ---------- school, preschool, fritids ----------
const schoolLabel = (list, id) => { const x = list.find((y) => y.id === id); return x ? x.t[L()] || x.t.en : id; };
function schoolCard(r) {
  const sc = r.school;
  if (!sc) return '';
  const quote = (q) => q ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inLetter')}</summary><p style="margin:0">«${esc(q)}»</p></details>` : '';
  const tasks = sc.tasks.map((x) => `<li class="sch"><span class="sch-ic">${ic('check')}</span><div><b data-say>${esc(schoolLabel(TASKS, x.id))}</b>
      ${x.deadline ? `<span class="sch-when">${t('lastDay')}: ${esc(fmtShort(x.deadline))} · ${esc(relText(daysTo(x.deadline)))}</span>` : ''}
      ${x.both ? `<span class="sch-note">${t('bothGuardians')}</span>` : ''}${x.mismatch ? `<span class="sch-note">${esc(t('dayMismatch'))}</span>` : ''}${quote(x.quote)}</div></li>`).join('');
  const events = sc.events.map((x, i) => {
    const ev = EVENTS.find((y) => y.id === x.id);
    const when = x.date ? `${x.every != null ? `${esc(t('everyDay', dayName(x.every)))} · ${esc(t('fromDate', fmtShort(x.date)))}` : esc(fmtDate(x.date))}${x.time ? ` · ${t('at')} <bdi class="num" dir="ltr">${esc(x.time.from)}${x.time.to ? '–' + esc(x.time.to) : ''}</bdi>` : ''}` : esc(t('dateInMsg'));
    return `<li class="sch"><span class="sch-ic">${ic('cal')}</span><div><b data-say>${esc(ev.t[L()] || ev.t.en)}</b><span class="sch-when">${when}</span>
      ${x.mismatch ? `<span class="sch-note">${esc(t('dayMismatch'))}</span>` : ''}
      <span class="sch-act" data-say>${esc(ev.act[L()] || ev.act.en)}</span>
      ${x.date ? `<button class="btn ghost sm" type="button" data-evcal="${i}">${ICON.cal}${t('calendar')}</button>` : ''}${quote(x.quote)}</div></li>`;
  }).join('');
  const bring = sc.bring.map((id) => { const it = ITEMS.find((y) => y.id === id); return `<li><label class="rchk"><input type="checkbox"><span>${esc(it.t[L()] || it.t.en)}</span></label></li>`; }).join('');
  return `${tasks ? `<section class="card"><h2>${t('schTodo')}</h2><ul class="schlist">${tasks}</ul></section>` : ''}
    ${events ? `<section class="card"><h2>${t('schDates')}</h2><ul class="schlist">${events}</ul></section>` : ''}
    ${bring ? `<section class="card"><h2>${t('schBring')}</h2><p class="small muted" style="margin:-4px 0 10px">${t('schBringNote')}</p><ul class="bringlist">${bring}</ul></section>` : ''}`;
}

// ---------- phone hours: when you can reach your case worker ----------
const dayName = (d, style = 'long') => new Date(2023, 0, 1 + d).toLocaleDateString(intlLocale(), { weekday: style }); // 2023-01-01 is a Sunday
function daysText(days) {
  if (!days) return '';
  const sep = ['ar', 'fa'].includes(L()) ? '، ' : ', ';
  const order = days.map((d) => d || 7).sort((x, y) => x - y);
  const groups = [];
  for (const d of order) { const g = groups[groups.length - 1]; if (g && d === g[1] + 1) g[1] = d; else groups.push([d, d]); }
  return groups.map(([x, y]) => (x === y ? dayName(x % 7) : y === x + 1 ? dayName(x % 7) + sep + dayName(y % 7) : `${dayName(x % 7)}–${dayName(y % 7)}`)).join(sep);
}
function phoneStatus(ph, now = new Date()) {
  const hm = (x) => +x.slice(0, 2) * 60 + +x.slice(3);
  const okDay = (d) => (ph.days ? ph.days.includes(d) : d >= 1 && d <= 5);
  const mins = now.getHours() * 60 + now.getMinutes();
  if (okDay(now.getDay())) {
    if (mins >= hm(ph.from) && mins < hm(ph.to)) return { open: true, text: t('phNow', ph.to) };
    if (mins < hm(ph.from)) return { open: false, text: t('phToday', ph.from) };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (now.getDay() + i) % 7;
    if (okDay(d)) return { open: false, text: i === 1 ? t('phTomorrow', ph.from) : t('phNext', dayName(d), ph.from) };
  }
  return null;
}
function phoneHoursHtml(r) {
  const ph = r.phoneHours;
  if (!ph) return '';
  const st = phoneStatus(ph);
  const when = `<bdi class="num" dir="ltr">${ph.from}–${ph.to}</bdi>${ph.days ? ` · ${esc(daysText(ph.days))}` : ''}`;
  return `<div class="phours${st?.open ? ' open' : ''}">${ic('clock')}<span><b>${t('phHours')}</b> ${when}${st ? `<span class="phst">${esc(st.text)}</span>` : ''}</span></div>`;
}

// ---------- another paper in the same envelope ----------
function enclosureHtml(r) {
  if (!r.enclosure) return '';
  return `<section class="card enclose" aria-labelledby="encH">${ic('page')}<div><h2 id="encH">${t('encTitle')}</h2>
    <p style="margin:0 0 8px" data-say>${t((current.pages || 1) > 1 ? 'encTextMore' : 'encText')}</p>
    <p class="small muted" lang="sv" dir="ltr" style="margin:0 0 10px">«${esc(r.enclosure.quote)}»</p>
    ${current.sample ? '' : `<button class="btn soft sm" type="button" id="encAdd">${ic('plus')}${t('addPage')}</button>`}</div></section>`;
}

// ---------- unknown letter: what the app could still find ----------
function foundHtml(r) {
  const kinds = { letter: 'fLetter', deadline: 'fDeadline', meeting: 'fMeeting', other: 'fOther' };
  const dates = (r.dates || []).filter((d, i, a) => a.findIndex((x) => x.iso === d.iso) === i).slice(0, 6);
  if (!dates.length && !(r.amounts || []).length) return '';
  return `<section class="card"><h2>${t('foundTitle')}</h2><p class="small muted" style="margin:-4px 0 10px">${t('foundNote')}</p><div class="kv">
    ${dates.map((d) => `<div class="r"><span class="k">${t(kinds[d.kind] || 'fOther')}</span><span class="v">${esc(fmtShort(d.iso))}</span></div>`).join('')}
    ${(r.amounts || []).map((a) => `<div class="r"><span class="k">${t('fAmount')}</span><span class="v num">${esc(fmtMoney(a.value))}</span></div>`).join('')}
  </div></section>`;
}

// ---------- write a reply in Swedish ----------
const REPLY_ICON = { appeal: 'mail', clock: 'cal', cal: 'cal', help: 'help', copy: 'copy' };
function replyCard(r) {
  const list = repliesFor(r);
  if (!list.length) return '';
  return `<section class="card" aria-labelledby="rpH"><h2 id="rpH">${t('writeReply')}</h2>
    <p class="small muted" style="margin:-4px 0 10px">${t('writeReplyNote')}</p>
    <div class="list">${list.map((x) => `<a class="li" href="#/svar/${x.id}"><span class="ic">${ICON[REPLY_ICON[x.icon]] || ICON.mail}</span><span class="tx"><span class="t">${esc(x.label(r)[L()] || x.label(r).en)}</span><span class="s">${esc(x.desc[L()] || x.desc.en)}</span></span>${ICON.chev}</a>`).join('')}</div>
  </section>`;
}

let replyForm = null; // kept only while the reply view is open; never stored
function replyView(id) {
  const r = current?.result;
  const rep = REPLIES.find((x) => x.id === id);
  if (!r || !rep || !rep.applies(r)) return home();
  if (!replyForm || replyForm.id !== id || replyForm.letter !== current) {
    replyForm = { id, letter: current, to: r.sender?.name || '', caseNo: r.caseNumber || '', wish: rep.defaultWish ? rep.defaultWish(r) : null,
      opts: (rep.options || []).filter((o) => o.on).map((o) => o.id), attach: false, free: '', newDate: '', perMonth: '', startDate: '', child: '', name: '', pnr: '', address: '', phone: '' };
  }
  const f = replyForm;
  const svDate = (iso) => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const facts = () => ({
    today: svDate(toISO(new Date())),
    letterDate: svDate(r.letterDate),
    dated: r.letterDate ? ` daterat ${svDate(r.letterDate)}` : '',
    meeting: r.meeting ? `${svDate(r.meeting.iso)}${r.meeting.time ? ` kl. ${r.meeting.time}` : ''}` : '',
    amount: r.amount ? fmtMoney(r.amount.value) : '',
  });
  const label = rep.label(r);
  const opts = (rep.options || []).filter((o) => !o.only || o.only(r));
  const field = (k, lbl, type = 'text', extra = '') => `<label class="rf"><span>${lbl}</span><input type="${type}" data-f="${k}" value="${esc(f[k] || '')}" ${extra}></label>`;
  view(`<div style="display:contents">
    <button class="back" type="button" id="backBtn">${ICON.back}${t('back')}</button>
    <section class="res-head"><span class="chip">${t('writeReply')}</span><h2 tabindex="-1" id="rpT">${rt(label[L()] || label.en)}</h2><p class="muted" style="margin:0">${rt(rep.desc[L()] || rep.desc.en)}</p></section>
    <section class="card rform">
      ${rep.short ? '' : `${field('to', t('rTo'))}${field('caseNo', t('rCase'), 'text', 'dir="ltr"')}`}
      ${(rep.fields || []).includes('child') ? field('child', t('rChild'), 'text', 'dir="ltr" autocomplete="off"') : ''}
      ${rep.wishes ? `<fieldset class="rset"><legend>${t('rWish')}</legend>${rep.wishes.map((w) => `<label class="rchk"><input type="radio" name="wish" value="${w.id}" ${f.wish === w.id ? 'checked' : ''}><span>${esc(w.t[L()] || w.t.en)}</span></label>`).join('')}</fieldset>` : ''}
      ${opts.length ? `<fieldset class="rset"><legend>${t('rReasons')}</legend>${opts.map((o) => `<label class="rchk"><input type="checkbox" data-opt="${o.id}" ${f.opts.includes(o.id) ? 'checked' : ''}><span>${esc(o.t[L()] || o.t.en)}${L() !== 'sv' ? `<small lang="sv" dir="ltr">${esc(o.sv.replace('{lang}', '…'))}</small>` : ''}</span></label>`).join('')}</fieldset>` : ''}
      ${(rep.fields || []).includes('newDate') ? field('newDate', rep.short ? t('rAwayDate') : t('rNewDate'), 'date') : ''}
      ${(rep.fields || []).includes('perMonth') ? field('perMonth', t('rPerMonth'), 'number', 'inputmode="numeric" min="0"') : ''}
      ${(rep.fields || []).includes('startDate') ? field('startDate', t('rStart'), 'date') : ''}
      ${id === 'appeal' ? `<label class="rchk"><input type="checkbox" data-f="attach" ${f.attach ? 'checked' : ''}><span>${t('rAttach')}</span></label>` : ''}
      <label class="rf"><span>${t('rFree')}</span><textarea data-f="free" rows="3" lang="sv" dir="ltr">${esc(f.free)}</textarea></label>
    </section>
    <section class="card rform"><h2>${t('rYou')}</h2><p class="small muted rnote">${ICON.lock}<span>${t('rYouNote')}</span></p>
      ${field('name', t('rName'), 'text', 'autocomplete="name" dir="ltr"')}
      ${rep.short ? '' : field('pnr', t('rPnr'), 'text', 'inputmode="numeric" autocomplete="off" dir="ltr"')}
      ${rep.short ? '' : field('address', t('rAddress'), 'text', 'autocomplete="street-address" dir="ltr"')}
      ${field('phone', t('rPhone'), 'tel', 'autocomplete="tel" dir="ltr"')}
    </section>
    <section class="card"><h2>${t('rLetter')}</h2><p class="small muted" style="margin:-4px 0 8px">${t('rLetterNote')}</p>
      <textarea class="edit letterout${rep.short ? ' short' : ''}" id="rOut" lang="sv" dir="ltr" spellcheck="false" aria-label="${esc(t('rLetter'))}"></textarea>
      <div class="actions"><button class="btn solid" type="button" id="rCopy">${ICON.copy}${t('rCopy')}</button><button class="btn soft" type="button" id="rShare">${ICON.share}${t('rShare')}</button></div>
      <div class="tip">${ICON.bulb}<span>${rt(rep.short ? t('rShortTip') : rep.tip ? (rep.tip(r)[L()] || rep.tip(r).en) : t('rKeep'))}</span></div>
      ${rep.tip ? `<p class="small muted" style="margin:8px 0 0">${t('rKeep')}</p>` : ''}
    </section>
  </div>`, '');
  const out = $('#rOut');
  let edited = false;
  const render = () => { if (!edited) out.value = buildLetter(rep, r, f, facts(), L()); };
  out.addEventListener('input', () => { edited = true; });
  main.querySelectorAll('[data-f]').forEach((el) => el.addEventListener('input', () => { f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; edited = false; render(); }));
  main.querySelectorAll('[data-opt]').forEach((el) => el.addEventListener('change', () => { f.opts = [...main.querySelectorAll('[data-opt]:checked')].map((x) => x.dataset.opt); edited = false; render(); }));
  main.querySelectorAll('input[name=wish]').forEach((el) => el.addEventListener('change', () => { f.wish = el.value; edited = false; render(); }));
  render();
  $('#backBtn').onclick = () => { location.hash = current.savedId ? `#/sparat/${current.savedId}` : '#/resultat'; };
  $('#rCopy').onclick = async () => { try { await navigator.clipboard.writeText(out.value); toast(t('copied')); } catch { out.select(); } };
  $('#rShare').onclick = async () => {
    const text = out.value, title = label.sv;
    try {
      const cap = window.Capacitor?.Plugins?.Share;
      if (cap) return await cap.share({ title, text, dialogTitle: t('rShare') });
      if (navigator.share) return await navigator.share({ title, text });
    } catch (e) { if (e?.name === 'AbortError' || /cancel/i.test(String(e?.message))) return; }
    try { await navigator.clipboard.writeText(text); toast(t('shareCopied')); } catch { out.select(); }
  };
  $('#rpT').focus({ preventScroll: true });
}

function renderResult() {
  if (!current) return home();
  const r = current.result;
  const tt = typeText(r.type);
  const sv = r.type.sv;
  const showSv = L() !== 'sv';
  const kommun = KOMMUNER[prefs.kommun];
  const unknown = r.type === UNKNOWN_TYPE;
  // For an appointment the time to show is the appointment; otherwise the last day.
  const meetKey = r.meeting ? { iso: r.meeting.iso, label: t('yourTime'), time: r.meeting.time } : null;
  const dayKey = r.deadline ? { iso: r.deadline.iso, label: t('lastDay') } : null;
  let key = (r.type.actions[0] === 'attend' ? meetKey || dayKey : dayKey || meetKey);
  // School message: the first thing coming up, a task with a last day or an event.
  const nx = r.school?.next;
  if (nx) key = nx.deadline ? { iso: nx.deadline, label: t('lastDay'), title: schoolLabel(TASKS, nx.id) } : { iso: nx.date, label: schoolLabel(EVENTS, nx.id), time: nx.time?.from || null, title: schoolLabel(EVENTS, nx.id) };
  const phone = phoneFor(r);

  // --- the next step: what to do and by when, with the buttons to do it ---
  const due = key ? (() => {
    const d = new Date(key.iso + 'T12:00:00');
    const month = d.toLocaleDateString(intlLocale(), { month: 'short' }).replace('.', '');
    const note = r.deadline?.estimated ? `<p class="note">${r.deadline.from === 'letter' ? t('estimated') : t('estimatedToday')}</p>` : '';
    return `<div class="due ${urgencyOf(daysTo(key.iso))}" role="group" aria-label="${esc(key.label)}">
      <div class="cal" aria-hidden="true"><small>${esc(month)}</small><b>${d.getDate()}</b></div>
      <div><div class="lbl">${esc(key.label)}</div><div class="when">${esc(fmtDate(key.iso))}${key.time ? ` · ${t('at')} <span class="num">${esc(key.time)}</span>` : ''}</div><div class="rel">${esc(relText(daysTo(key.iso)))}</div>${note}</div>
    </div>`;
  })() : '';
  const nsButtons = [
    key ? `<button class="btn solid" type="button" id="calBtn">${ICON.cal}${t('calendar')}</button>` : '',
    r.ocr ? `<button class="btn soft" type="button" data-copy="${esc(r.ocr)}">${ICON.copy}${t('copyOcr')}</button>` : '',
    phone ? phoneBtn(phone) : '',
  ].filter(Boolean).join('');
  const next = unknown && !key ? '' : `<section class="card next" aria-labelledby="nsH">
    <h2 id="nsH" class="eyebrow">${t('nextStep')}</h2>
    ${unknown ? '' : `<p class="nstext" data-say>${rt(nextStepText(r, tt, key))}</p>`}
    ${due}
    ${nsButtons ? `<div class="actions">${nsButtons}</div>` : ''}
    ${phoneHoursHtml(r)}
  </section>`;

  // --- when the app is unsure: choose the type, call, or ask someone ---
  const chooser = `<div class="chooser" id="chooser" hidden><label for="typeSel" class="sr-only">${t('chooseType')}</label><select id="typeSel"><option value="">${t('chooseType')} …</option>${LETTER_TYPES.map((ty) => `<option value="${ty.id}" ${ty.id === r.type.id && !unknown ? 'selected' : ''}>${esc(typeText(ty).title)}</option>`).join('')}</select></div>`;
  const unsure = unknown ? `<section class="card unsure" role="status"><h2>${t('unsureTitle')}</h2><p style="margin:0 0 12px">${t('unsureText')}</p>
      <div class="actions"><button class="btn solid" type="button" data-choose>${ICON.mail}${t('chooseType')}</button>${phone ? `<a class="btn soft" href="${telHref(phone.number)}">${ICON.phone}${t('callNumber')} <span class="num">${esc(phone.number)}</span></a>` : ''}<button class="btn soft" type="button" data-share>${ICON.share}${t('askHelp')}</button></div>${chooser}</section>`
    : r.chosen ? `<div class="lowconf ok">${ic('check')}<span>${t('typeChosen')} <button type="button" class="linkbtn" data-choose>${t('wrongType')}</button></span></div>${chooser}`
    : r.confidence < 0.45 ? `<div class="lowconf">${ic('help')}<span>${t('lowConfidence')} <button type="button" class="linkbtn" data-choose>${t('wrongType')}</button></span></div>${chooser}` : '';

  // --- facts ---
  const rows = [];
  const copyBtn = (v) => `<button class="btn ghost sm" type="button" data-copy="${esc(v)}" aria-label="${t('copy')} ${esc(v)}">${ICON.copy}</button>`;
  if (r.amount) rows.push(`<div class="r"><span class="k">${t('amount')}</span><span class="v num">${esc(fmtMoney(r.amount.value))}</span>${copyBtn(String(r.amount.value).replace('.', ','))}</div>`);
  if (r.ocr) rows.push(`<div class="r"><span class="k">${t('ocr')}</span><span class="v"><span class="num">${esc(r.ocr)}</span>${r.ocrValid ? `<span class="ok">✓ ${t('ocrOk')}</span>` : `<span class="warn">${t('ocrCheck')}</span>`}</span>${copyBtn(r.ocr)}</div>`);
  if (r.bankgiro) rows.push(`<div class="r"><span class="k">${t('bankgiro')}</span><span class="v num">${esc(r.bankgiro)}</span>${copyBtn(r.bankgiro)}</div>`);
  if (r.plusgiro) rows.push(`<div class="r"><span class="k">${t('plusgiro')}</span><span class="v num">${esc(r.plusgiro)}</span>${copyBtn(r.plusgiro)}</div>`);
  if (r.meeting?.place) rows.push(`<div class="r"><span class="k">${t('place')}</span><span class="v" dir="ltr">${esc(r.meeting.place)}</span></div>`);
  if (r.clinic) rows.push(`<div class="r"><span class="k">${t('clinic')}</span><span class="v" dir="ltr">${esc(r.clinic.name)}${r.clinic.phone ? `<span class="num" style="display:block;font-weight:400">${esc(r.clinic.phone)}</span>` : ''}</span>${r.clinic.phone ? `<a class="btn ghost sm" href="${telHref(r.clinic.phone)}" aria-label="${t('call')} ${esc(r.clinic.phone)}">${ICON.phone}</a>` : ''}</div>`);
  if (r.bistand) {
    const res = { granted: t('resGranted'), partly: t('resPartly'), refused: t('resRefused') }[r.bistand.outcome];
    rows.push(`<div class="r"><span class="k">${t('result')}</span><span class="v">${esc(res)}</span></div>`);
    if (r.bistand.grantedAmount) rows.push(`<div class="r"><span class="k">${t('grantedAmount')}</span><span class="v num">${esc(fmtMoney(r.bistand.grantedAmount))}</span></div>`);
    if (r.bistand.deductionDays) rows.push(`<div class="r"><span class="k">${t('notGranted')}</span><span class="v">${esc(t('deduction', r.bistand.deductionDays))}</span></div>`);
    if (r.bistand.refusedAmount && !r.bistand.refusedFor) rows.push(`<div class="r"><span class="k">${t('notGranted')}</span><span class="v num">${esc(fmtMoney(r.bistand.refusedAmount))}</span></div>`);
    if (r.bistand.refusedFor) rows.push(`<div class="r"><span class="k">${t('notGranted')}</span><span class="v"><bdi>${esc(r.bistand.refusedFor)}</bdi>${r.bistand.refusedAmount ? ` · <bdi>${esc(r.bistand.refusedAmount.toLocaleString('sv-SE'))} kr</bdi>` : ''}</span></div>`);
    if (r.bistand.payout) rows.push(`<div class="r"><span class="k">${t('payout')}</span><span class="v">${esc(fmtDate(r.bistand.payout))}</span></div>`);
  }
  if (r.interpreter) rows.push(`<div class="r"><span class="k">${t('interpreter')}</span><span class="v"><bdi>${esc(r.interpreter)}</bdi></span></div>`);
  if (r.placement?.unit) rows.push(`<div class="r"><span class="k">${t('unit')}</span><span class="v" dir="ltr">${esc(r.placement.unit)}${r.placement.group ? `<span style="display:block;font-weight:400">${esc(r.placement.group)}</span>` : ''}</span></div>`);
  if (r.placement?.start) rows.push(`<div class="r"><span class="k">${t('startDate')}</span><span class="v">${esc(fmtDate(r.placement.start))}</span></div>`);
  if (r.caseNumber) rows.push(`<div class="r"><span class="k">${t('caseNo')}</span><span class="v num">${esc(r.caseNumber)}</span>${copyBtn(r.caseNumber)}</div>`);
  const payFacts = !!(r.amount || r.ocr || r.bankgiro || r.plusgiro);

  const kp = r.keyPoints;
  const hasKp = kp && (kp.headings.length || kp.phones.length || kp.sites.length || kp.actions.length);
  const keyBody = hasKp ? `<p class="small muted" style="margin:0 0 10px">${t('keyPointsNote')}</p>
    ${kp.headings.length ? `<ul class="kp-heads" lang="sv" dir="ltr">${kp.headings.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
    ${kp.phones.length || kp.sites.length ? `<div class="actions" style="margin:10px 0">${kp.phones.map((p) => `<a class="btn soft sm" href="${telHref(p.number)}" dir="ltr">${ICON.phone}<span><span class="num">${esc(p.number)}</span>${p.label ? ` <span class="kp-lbl">· ${esc(p.label.slice(0, 52))}</span>` : ''}</span></a>`).join('')}${kp.sites.map((u) => `<a class="btn ghost sm" href="https://${esc(u)}" target="_blank" rel="noopener" dir="ltr">${ICON.web}${esc(u)}</a>`).join('')}</div>` : ''}
    ${kp.actions.length ? `<ul class="kp-acts" lang="sv" dir="ltr">${kp.actions.map((a) => `<li>${highlight(a, r.glossary)}</li>`).join('')}</ul>` : ''}` : '';
  const wordsBody = r.glossary?.length ? `<div class="words">${r.glossary.map((g, i) => `<button class="word" type="button" aria-expanded="false" data-word="${i}">${esc(g.term)}</button>`).join('')}</div><div id="wdef" aria-live="polite"></div>` : '';

  const senderWeb = r.sender?.web || (r.sender?.id && SENDERS.find((s) => s.id === r.sender.id)?.web);
  const helpBody = `<div class="helpcard">
    <div class="actions"><button class="btn solid" type="button" data-share>${ICON.share}${t('askHelp')}</button>${phone ? phoneBtn(phone) : ''}</div>
    ${kommun ? `<p class="small muted" style="margin:0">${esc(kommun.help[L()] || kommun.help.en)}</p><div class="actions"><a class="btn soft sm" href="${telHref(kommun.phone)}">${ICON.phone}${esc(kommun.short)} · <span class="num">${esc(kommun.phone)}</span></a><a class="btn ghost sm" href="${kommun.web}" target="_blank" rel="noopener">${ICON.web}${t('website')}</a></div>` : ''}
    ${senderWeb ? `<div class="actions"><a class="btn ghost sm" href="${esc(senderWeb)}" target="_blank" rel="noopener">${ICON.web}${t('senderSite')}${r.sender?.name ? ': ' + esc(r.sender.name) : ''}</a></div>` : ''}
  </div>`;

  const textBody = current.text ? `<div class="lettertext" id="ltext">${highlight(r.text, r.glossary)}</div>
      ${L() !== 'sv' && 'Translator' in self ? `<div class="actions" style="margin-top:10px"><button class="btn soft sm" type="button" id="trBtn">${ICON.translate}${t('translate')}</button></div><div id="trOut"></div>` : ''}
      <p class="small muted" style="margin:14px 0 6px">${t('fixText')}</p>
      <textarea class="edit" id="editT" aria-label="${t('showText')}" spellcheck="false">${esc(current.text)}</textarea>
      <div class="actions" style="margin-top:8px"><button class="btn solid sm" type="button" id="reBtn">${t('reanalyze')}</button></div>` : '';

  // --- what the letter says: recognised sentences explained, the reasons for a decision first ---
  const ex = (r.explained || []).map((e) => ({ ...e, p: phraseById(e.id) })).filter((e) => e.p);
  const KIND = { reason: 'kReason', consequence: 'kConsequence', duty: 'kDuty', action: 'kAction', right: 'kRight', info: 'kInfo' };
  const exItem = (e) => `<li class="ex ex-${e.kind}">
      <span class="exkind">${t(KIND[e.kind])}</span>
      <p class="extext" data-say>${rt(e.p[L()] || e.p.en)}</p>
      ${e.p.act ? `<p class="exact"><b>${t('youCan')}:</b> <span data-say>${rt(e.p.act[L()] || e.p.act.en)}</span></p>` : ''}
      ${e.quote ? `<details class="exq"><summary>${t('inLetter')}</summary><blockquote lang="sv" dir="ltr">${highlight(e.quote, r.glossary)}</blockquote></details>` : ''}
    </li>`;
  const reasons = ex.filter((e) => e.kind === 'reason');
  const others = ex.filter((e) => e.kind !== 'reason');
  const explainCard = ex.length ? `<section class="card explain" aria-labelledby="exH">
      <h2 id="exH">${t('explainTitle')}</h2>
      <p class="small muted" style="margin:-4px 0 12px">${t('explainNote')}</p>
      ${reasons.length ? `<h3 class="exsub">${t('whyTitle')}</h3><ul class="exlist">${reasons.map(exItem).join('')}</ul>` : ''}
      ${others.length ? `<ul class="exlist">${others.map(exItem).join('')}</ul>` : ''}
    </section>` : '';

  const isSaved = !!current.savedId;
  const pagesBar = current.text && !current.sample && !current.pasted ? `<div class="pagesbar">${ic('page')}<span>${esc(t('pages', current.pages || 1))}</span><button class="btn ghost sm" type="button" id="addPage" aria-expanded="false" aria-controls="addMenu">${ic('plus')}${t('addPage')}</button></div>
      <div class="addmenu" id="addMenu" hidden><button class="btn solid sm" type="button" id="addCam">${ICON.camera}${t('takePhoto')}</button><button class="btn soft sm" type="button" id="addFile">${ICON.image}${t('pickImagesPdf')}</button></div>` : '';

  view(`<div style="display:contents">
    <button class="back" type="button" id="backBtn">${ICON.back}${t('back')}</button>
    <section class="res-head">
      ${r.type.contract ? `<span class="chip">${t('cChip')}</span>` : `<span class="chip">${t('from')}: ${esc(r.sender?.name || t('unknownSender'))}</span>`}
      <h2 tabindex="-1" id="rTitle" data-say>${rt(tt.title)}</h2>
      ${pagesBar}
    </section>
    ${unsure}
    ${next}
    ${unknown && !key ? phoneHoursHtml(r) : ''}
    ${enclosureHtml(r)}
    ${schoolCard(r)}
    ${contractCard(r)}
    ${unknown ? foundHtml(r) : ''}
    <div class="tiles" role="group">
      <button class="tile" type="button" id="spkBtn" aria-pressed="false" ${canSpeak() ? '' : 'hidden'}>${ICON.speak}<span>${t('listen')}</span></button>
      <button class="tile" type="button" id="saveBtn" ${isSaved ? 'disabled' : ''}>${key ? ICON.bell : ICON.save}<span>${isSaved ? t('saved') : key ? t('saveRemind') : t('save')}</span></button>
      <button class="tile" type="button" data-share>${ICON.share}<span>${t('share')}</span></button>
    </div>
    <p class="small muted savenote" id="saveNote" role="status"></p>
    <div id="voiceHelp" aria-live="polite"></div>
    ${r.type.sections ? `<section class="card"><h2>${t('formGuide')}</h2><ol class="formguide">${r.type.sections.map((x) => `<li><b lang="sv" dir="ltr">${esc(x.title)}</b><span data-say>${rt(x[L()] || x.en)}</span></li>`).join('')}</ol></section>` : ''}
    ${explainCard}
    <section class="card"><h2>${t('whatIs')}</h2><p style="margin:0" data-say>${rt(tt.what)}</p>
      ${showSv ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inSwedish')}</summary><p style="margin:0">${esc(sv.what)}</p></details>` : ''}
    </section>
    <section class="card"><h2>${t('todo')}</h2>
      <ol class="todo">${tt.todo.map((s) => `<li data-say><span>${rt(s)}</span></li>`).join('')}</ol>
      <div class="tip" data-say>${ICON.bulb}<span>${rt(tt.tip)}</span></div>
      ${officialHtml(r.type.id)}
      ${showSv ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inSwedish')}</summary><ol class="todo">${sv.todo.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}</ol></details>` : ''}
    </section>
    ${docsCard(r.documents)}
    ${replyCard(r)}
    ${rows.length ? fold('fFacts', t('details'), `<div class="kv">${rows.join('')}</div>`, payFacts) : ''}
    ${hasKp ? fold('fKey', t('keyPoints'), keyBody, unknown) : ''}
    ${wordsBody ? fold('fWords', t('hardWords'), wordsBody, false, ` <span class="badge">${r.glossary.length}</span>`) : ''}
    ${fold('fHelp', t('help'), helpBody)}
    ${textBody ? fold('fText', t('showText'), textBody) : ''}
    <p class="disc">${t('disclaimer')}</p>
  </div>`, '');

  bindDocs(r.documents);
  $('#rTitle').focus({ preventScroll: true });
  $('#backBtn').onclick = () => { location.hash = current.savedId ? '#/brev' : '#/'; };
  main.querySelectorAll('[data-copy]').forEach((b) => (b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast(t('copied')); } catch { toast(b.dataset.copy); }
  }));
  main.querySelectorAll('[data-word]').forEach((b) => (b.onclick = () => {
    const g = r.glossary[+b.dataset.word];
    const open = b.getAttribute('aria-expanded') === 'true';
    main.querySelectorAll('[data-word]').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    $('#wdef').innerHTML = open ? '' : `<div class="worddef"><b lang="sv">${esc(g.term)}</b>${esc(g[L()])}${L() !== 'sv' ? `<div class="small muted" lang="sv" dir="ltr" style="margin-top:4px">${esc(g.sv)}</div>` : ''}</div>`;
    b.setAttribute('aria-expanded', String(!open));
  }));
  main.querySelectorAll('[data-share]').forEach((b) => (b.onclick = () => shareLetter(r, tt, key)));
  main.querySelectorAll('[data-choose]').forEach((b) => (b.onclick = () => { const c = $('#chooser'); c.hidden = false; $('#typeSel').focus(); }));
  if ($('#typeSel')) $('#typeSel').onchange = (e) => {
    if (!e.target.value) return;
    const res = analyze(current.text || '', { typeId: e.target.value });
    current = { ...current, result: res, typeId: e.target.value, savedId: null };
    renderResult();
  };
  if (key) $('#calBtn').onclick = () => addToCalendar(r, tt, key);
  main.querySelectorAll('[data-evcal]').forEach((b) => (b.onclick = () => {
    const x = r.school.events[+b.dataset.evcal];
    addToCalendar(r, tt, { iso: x.date, time: x.time?.from || null, title: schoolLabel(EVENTS, x.id) });
  }));
  $('#spkBtn').onclick = (e) => speak(e.currentTarget);
  $('#saveBtn').onclick = async (e) => {
    const btn = e.currentTarget;
    const s = saveCurrent();
    btn.disabled = true; btn.querySelector('span').textContent = t('saved');
    const note = $('#saveNote');
    if (key) {
      const res = await scheduleReminders(s);
      note.textContent = res === 'on' ? t('remindersOn') : res === 'off' ? t('remindersOff') : t('remindersWeb');
      toast(t('saved'));
    } else toast(t('saved'));
  };
  if ($('#addPage')) {
    $('#addPage').onclick = (e) => { const m = $('#addMenu'); m.hidden = !m.hidden; e.currentTarget.setAttribute('aria-expanded', String(!m.hidden)); };
    $('#addCam').onclick = () => openPicker('cam', 'append');
    $('#addFile').onclick = () => openPicker('file', 'append');
  }
  if ($('#encAdd')) $('#encAdd').onclick = () => { const b = $('#addPage'); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); if ($('#addMenu').hidden) b.click(); };
  if ($('#reBtn')) $('#reBtn').onclick = () => { const res = analyze($('#editT').value, { typeId: current.typeId }); current = { ...current, result: res, text: res.text, savedId: null }; renderResult(); };
  if ($('#trBtn')) $('#trBtn').onclick = () => translateText(r.text);
}

function highlight(text, glossary) {
  let html = esc(text);
  const terms = (glossary || []).map((g) => g.term).sort((a, b) => b.length - a.length);
  if (!terms.length) return html;
  const re = new RegExp(`(${terms.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return html.replace(re, '<mark>$1</mark>');
}

function saveCurrent() {
  const r = current.result;
  const id = Date.now().toString(36);
  const s = {
    id, at: toISO(new Date()), typeId: r.type.id, sender: r.sender,
    deadline: r.deadline ? { iso: r.deadline.iso, estimated: r.deadline.estimated, from: r.deadline.from } : null,
    meeting: r.meeting ? { iso: r.meeting.iso, time: r.meeting.time, place: r.meeting.place } : null,
    amount: r.amount ? { value: r.amount.value } : null, ocr: r.ocr, ocrValid: r.ocrValid, bankgiro: r.bankgiro, plusgiro: r.plusgiro, caseNumber: r.caseNumber,
    documents: r.documents || null, bistand: r.bistand || null, placement: r.placement || null, interpreter: r.interpreter || null,
    clinic: r.clinic || null, chosen: !!r.chosen, done: false, explained: r.explained || null,
  };
  saved.push(s);
  saved = saved.slice(-50);
  saveSaved();
  current.savedId = id;
  return s;
}

// ---------- reminders (Android app: local notifications on the phone, nothing leaves it) ----------
const notifier = () => window.Capacitor?.Plugins?.LocalNotifications;
const notifIds = (s) => { const base = (parseInt(s.id, 36) % 200000000) * 4; return [base + 1, base + 2]; };
async function scheduleReminders(s) {
  const ln = notifier();
  if (!ln) return 'web';
  const iso = keyOf(s);
  try {
    let perm = await ln.checkPermissions();
    if (perm.display !== 'granted') perm = await ln.requestPermissions();
    if (perm.display !== 'granted') return 'off';
    const type = typeById(s.typeId), tt = typeText(type);
    const label = s.deadline ? t('lastDay') : t('yourTime');
    const ids = notifIds(s);
    const list = [3, 1].map((daysBefore, i) => {
      const at = new Date(iso + 'T09:00:00');
      at.setDate(at.getDate() - daysBefore);
      return { id: ids[i], at, daysBefore };
    }).filter((n) => n.at > new Date()).map((n) => ({
      id: n.id,
      title: tt.title,
      body: `${label} ${t('notifIn', n.daysBefore)}: ${fmtShort(iso)}${s.meeting?.time ? `, ${t('at')} ${s.meeting.time}` : ''}`,
      schedule: { at: n.at, allowWhileIdle: true },
      isExactNotification: false,
      extra: { route: `#/sparat/${s.id}` },
    }));
    if (list.length) await ln.schedule({ notifications: list });
    return 'on';
  } catch (e) { console.warn(e); return 'off'; }
}
async function cancelReminders(s) {
  const ln = notifier();
  if (!ln) return;
  try { await ln.cancel({ notifications: notifIds(s).map((id) => ({ id })) }); } catch { /* nothing scheduled */ }
}
try {
  notifier()?.addListener('localNotificationActionPerformed', (e) => { const r = e?.notification?.extra?.route; if (r) location.hash = r; });
} catch { /* web */ }

// ---------- share: ask someone for help ----------
async function shareLetter(r, tt, key) {
  const sv = r.type.sv;
  const when = key ? `${key.label}: ${fmtDate(key.iso)}${key.time ? `, ${t('at')} ${key.time}` : ''}` : '';
  const block = (x, labelTodo) => [x.title, '', x.what, '', `${labelTodo.replace(/[?:？؟]\s*$/, '')}:`, ...x.todo.map((s, i) => `${i + 1}. ${s}`)].join('\n');
  const parts = [t('shareIntro'), '', block(tt, t('todo'))];
  if (when) parts.push('', when);
  if (L() !== 'sv') {
    const svWhen = key ? `${key.time ? 'Tid' : 'Sista dag'}: ${key.iso}${key.time ? ` kl. ${key.time}` : ''}` : '';
    parts.push('', `— ${t('shareSv')} —`, block(sv, 'Vad ska du göra'), ...(svWhen ? ['', svWhen] : []));
  }
  if (r.sender?.name) parts.push('', `${t('from')}: ${r.sender.name}`);
  const text = parts.join('\n');
  const title = tt.title;
  try {
    const cap = window.Capacitor?.Plugins?.Share;
    if (cap) { await cap.share({ title, text, dialogTitle: t('askHelp') }); return; }
    if (navigator.share) { await navigator.share({ title, text }); return; }
  } catch (e) { if (e?.name === 'AbortError' || /cancel/i.test(String(e?.message))) return; }
  try { await navigator.clipboard.writeText(text); toast(t('shareCopied')); } catch { toast('—'); }
}

// ---------- calendar (.ics) ----------
function addToCalendar(r, tt, key) {
  const icsEsc = (s) => String(s).replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const day = key.iso.replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Brevhjalpen//SV', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${day}-${Math.random().toString(36).slice(2)}@brevhjalpen`, `DTSTAMP:${stamp}`];
  if (key.time) {
    const [h, m] = key.time.split(':').map(Number);
    const end = `${String(h + 1).padStart(2, '0')}${String(m).padStart(2, '0')}00`;
    lines.push(`DTSTART;TZID=Europe/Stockholm:${day}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`, `DTEND;TZID=Europe/Stockholm:${day}T${end}`);
  } else {
    const next = toISO(new Date(new Date(key.iso + 'T12:00:00').getTime() + 864e5)).replace(/-/g, '');
    lines.push(`DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`);
  }
  const desc = [tt.what, '', ...tt.todo.map((s, i) => `${i + 1}. ${s}`), '', r.ocr ? `OCR: ${r.ocr}` : '', r.bankgiro ? `Bankgiro: ${r.bankgiro}` : '', r.caseNumber ? `${t('caseNo')}: ${r.caseNumber}` : ''].filter((x, i, a) => x || a[i - 1]).join('\n');
  lines.push(`SUMMARY:${icsEsc(key.title ? `${key.title} – ${r.sender?.name || tt.title}` : t('calTitle', tt.title))}`, `DESCRIPTION:${icsEsc(desc)}`);
  if (r.meeting?.place) lines.push(`LOCATION:${icsEsc(r.meeting.place)}`);
  lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(t('reminder'))}`, `TRIGGER:${key.time ? '-PT2H' : '-P2D'}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const file = new File([blob], 'brevhjalpen.ics', { type: 'text/calendar' });
  if (navigator.canShare?.({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    navigator.share({ files: [file], title: tt.title }).catch(() => {});
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'brevhjalpen.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------- read aloud (on-device voices), one part at a time with the part highlighted ----------
const nativeTts = () => window.Capacitor?.Plugins?.TextToSpeech;
let speaking = false;
function stopSpeech() {
  speaking = false;
  document.querySelectorAll('.reading').forEach((el) => el.classList.remove('reading'));
  try { nativeTts()?.stop(); } catch { /* ignore */ }
  try { speechSynthesis.cancel(); } catch { /* not supported */ }
}
const canSpeak = () => !!nativeTts() || 'speechSynthesis' in window;
const voiceSetup = () => window.Capacitor?.Plugins?.VoiceSetup;
// The phone lacks a voice for the chosen language: explain and offer a one-tap way to download it.
function showVoiceHelp() {
  const box = $('#voiceHelp');
  if (!box) return toast(t('noVoice'));
  const canInstall = !!voiceSetup();
  box.innerHTML = `<div class="voicehelp" role="status">
    <p><b>${t('noVoice')}</b> ${t(canInstall ? 'voiceHelp' : 'voiceHelpWeb')}</p>
    ${canInstall ? `<button class="btn solid" type="button" id="voiceInstall">${ICON.speak}<span>${t('installVoice')}</span></button>` : ''}
  </div>`;
  if (!canInstall) return;
  $('#voiceInstall').onclick = async () => {
    try {
      const { opened } = await voiceSetup().install();
      box.querySelector('p').textContent = t(opened === 'settings' ? 'voiceAfterSettings' : 'voiceAfterInstall');
      $('#voiceInstall').remove();
    } catch { toast(t('voiceHelpWeb')); }
  };
}

function sayWeb(text, voice, lang) {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || lang;
    if (voice) u.voice = voice;
    u.rate = 0.92;
    u.onend = u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}
async function speak(btn) {
  const label = btn.querySelector('span');
  const done = () => { stopSpeech(); btn.setAttribute('aria-pressed', 'false'); label.textContent = t('listen'); };
  if (speaking) { done(); return; }
  const parts = [...main.querySelectorAll('[data-say]')].map((el) => ({ el, text: el.textContent.replace(/\s+/g, ' ').trim() })).filter((p) => p.text);
  const lang = LOCALES[L()];
  const tts = nativeTts();
  let voice = null;
  if (tts) {
    const { supported } = await tts.isLanguageSupported({ lang }).catch(() => ({ supported: true }));
    if (!supported) return showVoiceHelp();
  } else {
    if (!('speechSynthesis' in window)) return toast(t('noVoice'));
    const voices = speechSynthesis.getVoices();
    voice = voices.find((v) => v.lang.toLowerCase().startsWith(L()));
    if (voices.length && !voice) return showVoiceHelp();
  }
  const vh = $('#voiceHelp'); if (vh) vh.innerHTML = '';
  speaking = true; btn.setAttribute('aria-pressed', 'true'); label.textContent = t('stop');
  for (const p of parts) {
    if (!speaking) return;
    document.querySelectorAll('.reading').forEach((el) => el.classList.remove('reading'));
    p.el.classList.add('reading');
    p.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    try {
      if (tts) await tts.speak({ text: p.text, lang, rate: 0.95 });
      else await sayWeb(p.text, voice, lang);
    } catch { if (speaking) { done(); return showVoiceHelp(); } }
  }
  if (speaking) done();
}

// ---------- on-device translation (browsers that ship the Translator API) ----------
async function translateText(text) {
  const out = $('#trOut'); if (!out) return;
  out.innerHTML = `<p class="small muted">${t('translating')}</p>`;
  try {
    const tr = await self.Translator.create({ sourceLanguage: 'sv', targetLanguage: L() });
    const res = await tr.translate(text);
    out.innerHTML = `<div class="lettertext" style="margin-top:10px;direction:${RTL.includes(L()) ? 'rtl' : 'ltr'};text-align:start">${esc(res)}</div>`;
  } catch { out.innerHTML = ''; toast('—'); }
}

// ---------- glossary ----------
function glossaryView() {
  view(`<div style="display:contents">
    <h2 style="margin:4px 4px 0;font-size:1.3rem">${t('wordsTitle')}</h2>
    <p class="muted small" style="margin:0 4px">${t('wordsIntro')}</p>
    <label class="search">${ICON.search}<span class="sr-only">${t('wordsSearch')}</span><input id="gq" type="search" placeholder="${t('wordsSearch')}" autocomplete="off"></label>
    <section class="card" id="glist" aria-live="polite"></section>
  </div>`, 'ord');
  const draw = (q = '') => {
    const n = q.trim().toLowerCase();
    const items = GLOSSARY.filter((g) => !n || g.term.toLowerCase().includes(n) || g[L()].toLowerCase().includes(n) || g.sv.toLowerCase().includes(n))
      .sort((a, b) => a.term.localeCompare(b.term, 'sv'));
    $('#glist').innerHTML = items.length ? items.map((g) => `<div class="gl"><b lang="sv">${esc(g.term)}</b><p>${esc(g[L()])}</p>${L() !== 'sv' ? `<p class="svx" lang="sv" dir="ltr">${esc(g.sv)}</p>` : ''}</div>`).join('') : `<p class="muted" style="margin:0">${t('noHits')}</p>`;
  };
  draw();
  $('#gq').oninput = (e) => draw(e.target.value);
}

// ---------- letter types ----------
function typesView() {
  view(`<div style="display:contents">
    <h2 style="margin:4px 4px 0;font-size:1.3rem">${t('typesTitle')}</h2>
    <p class="muted small" style="margin:0 4px">${t('typesIntro')}</p>
    <section class="card"><div class="list">${LETTER_TYPES.map((ty) => {
      const s = SENDERS.find((x) => x.id === ty.sender);
      return `<a class="li" href="#/typ/${ty.id}"><span class="ic">${ICON.mail}</span><span class="tx"><span class="t">${esc(typeText(ty).title)}</span>${s ? `<span class="s">${esc(s.name)}</span>` : ''}</span>${ICON.chev}</a>`;
    }).join('')}</div></section>
  </div>`, 'typer');
}
function typeView(id) {
  const ty = typeById(id), tt = typeText(ty), showSv = L() !== 'sv';
  view(`<div style="display:contents">
    <a class="back" href="#/typer">${ICON.back}${t('navTypes')}</a>
    <h2 style="margin:0;font-size:1.35rem" tabindex="-1" id="tyT">${rt(tt.title)}</h2>
    <section class="card"><h2>${t('whatIs')}</h2><p style="margin:0">${rt(tt.what)}</p>${showSv ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inSwedish')}</summary><p style="margin:0">${esc(ty.sv.what)}</p></details>` : ''}</section>
    <section class="card"><h2>${t('todo')}</h2><ol class="todo">${tt.todo.map((s) => `<li><span>${rt(s)}</span></li>`).join('')}</ol><div class="tip">${ICON.bulb}<span>${rt(tt.tip)}</span></div>${officialHtml(ty.id)}
      ${showSv ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inSwedish')}</summary><ol class="todo">${ty.sv.todo.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}</ol></details>` : ''}</section>
    <p class="disc">${t('disclaimer')}</p>
  </div>`, 'typer');
  $('#tyT').focus({ preventScroll: true });
}

// ---------- Brevkoden: page opened from a QR code on a municipal letter ----------
const QR_LANG_LINE = 'Scan · امسح الرمز · اسکن کنید · Сканируйте · Скануйте';
const kodUrl = (k, id) => `${location.href.split('#')[0]}#/kod/${k}/${id}`;

function langChips() {
  return `<div class="langchips" role="group" aria-label="${t('kodChooseLang')}">${Object.entries(LANGS).map(([k, v]) => `<button type="button" class="word" data-lang="${k}" aria-pressed="${k === L()}" lang="${k}">${esc(v)}</button>`).join('')}</div>`;
}
function bindLangChips(rerender) {
  main.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => { prefs.lang = b.dataset.lang; savePrefs(); applyLang(); rerender(); }));
}

function kodView(kId, typeId) {
  const kommun = KOMMUNER[kId];
  const ty = BREVKOD_TYPES.includes(typeId) ? typeById(typeId) : null;
  if (!kommun || !ty) return home();
  const tt = typeText(ty), showSv = L() !== 'sv';
  view(`<div style="display:contents">
    <section class="res-head">
      <span class="chip">${ICON.mail.replace('<svg', '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"')}${esc(t('kodFrom', kommun.name))}</span>
      ${langChips()}
      <h2 tabindex="-1" id="kTitle">${rt(tt.title)}</h2>
    </section>
    <section class="card"><h2>${t('whatIs')}</h2><p style="margin:0">${rt(tt.what)}</p>
      ${showSv ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inSwedish')}</summary><p style="margin:0">${esc(ty.sv.what)}</p></details>` : ''}</section>
    <section class="card"><h2>${t('todo')}</h2><ol class="todo">${tt.todo.map((s) => `<li><span>${rt(s)}</span></li>`).join('')}</ol><div class="tip">${ICON.bulb}<span>${rt(tt.tip)}</span></div>${officialHtml(ty.id)}
      ${showSv ? `<details class="sw" lang="sv" dir="ltr"><summary>${t('inSwedish')}</summary><ol class="todo">${ty.sv.todo.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}</ol></details>` : ''}</section>
    <p class="lowconf" style="color:var(--brand);background:var(--brand-soft)">${ICON.cal.replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"')}${t('kodNote')}</p>
    <section class="card helpcard"><h2 style="margin:0">${t('help')} · ${esc(kommun.short)}</h2><p class="small muted" style="margin:0">${esc(kommun.help[L()] || kommun.help.en)}</p><div class="actions"><a class="btn soft sm" href="tel:${kommun.phone.replace(/[^\d+]/g, '')}">${ICON.phone}<span class="num">${esc(kommun.phone)}</span></a><a class="btn ghost sm" href="${kommun.web}" target="_blank" rel="noopener">${ICON.web}${t('website')}</a></div></section>
    <a class="btn ghost" href="#/">${ICON.camera}${t('kodOther')}</a>
    <p class="disc">${t('kodPilot')}<br>${t('disclaimer')}</p>
  </div>`, '');
  bindLangChips(() => kodView(kId, typeId));
  $('#kTitle').focus({ preventScroll: true });
}

async function genView() {
  const { default: qrcode } = await import('../vendor/qr/qrcode.mjs');
  const st = { k: prefs.kommun || Object.keys(KOMMUNER)[0], id: BREVKOD_TYPES[0] };
  view(`<div style="display:contents">
    <a class="back" href="#/mer">${ICON.back}${t('navMore')}</a>
    <h2 style="margin:0;font-size:1.35rem">${t('genTitle')}</h2>
    <p class="muted" style="margin:0">${t('genIntro')}</p>
    <section class="card">
      <div class="set"><label for="gK">${t('genKommun')}</label><select id="gK">${Object.entries(KOMMUNER).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}</select></div>
      <div class="set"><label for="gT">${t('genType')}</label><select id="gT" style="max-width:60%">${BREVKOD_TYPES.map((id) => `<option value="${id}">${esc(typeById(id).sv.title)}</option>`).join('')}</select></div>
    </section>
    <section class="card"><h2>${t('genPreview')}</h2><div class="letter" id="gLetter"></div>
      <div class="actions" style="margin-top:14px"><button class="btn solid" type="button" id="gDl">${ICON.save}${t('genDownload')}</button><button class="btn soft" type="button" id="gCopy">${ICON.copy}${t('genCopy')}</button><a class="btn ghost" id="gOpen" href="#">${ICON.web}${t('genOpen')}</a></div>
      <p class="small muted num" id="gUrl" style="margin:10px 0 0;overflow-wrap:anywhere;text-align:start"></p>
    </section>
    <section class="card"><ol class="todo">${T[L()].genSteps.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}</ol></section>
  </div>`, 'mer');
  $('#gK').value = st.k;
  const makeQr = (url) => { const q = qrcode(0, 'M'); q.addData(url); q.make(); return q; };
  const draw = () => {
    const url = kodUrl(st.k, st.id), q = makeQr(url), n = q.getModuleCount();
    let cells = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) cells += `M${x} ${y}h1v1h-1z`;
    const svg = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" width="112" height="112" role="img" aria-label="QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${cells}" fill="#000"/></svg>`;
    const ty = typeById(st.id), k = KOMMUNER[st.k];
    $('#gLetter').innerHTML = `<div class="lh"><b>${esc(k.name)}</b><span>${esc(ty.sv.title)}</span></div><div class="lines"><i></i><i></i><i style="width:70%"></i><i></i><i style="width:55%"></i></div>
      <div class="qrbox" dir="ltr">${svg}<div><b lang="sv">${esc(t('qrCaption'))}</b><small>${QR_LANG_LINE}</small></div></div>`;
    $('#gUrl').textContent = url;
    $('#gOpen').href = `#/kod/${st.k}/${st.id}`;
  };
  draw();
  $('#gK').onchange = (e) => { st.k = e.target.value; draw(); };
  $('#gT').onchange = (e) => { st.id = e.target.value; draw(); };
  $('#gCopy').onclick = async () => { try { await navigator.clipboard.writeText(kodUrl(st.k, st.id)); toast(t('copied')); } catch { toast(kodUrl(st.k, st.id)); } };
  $('#gDl').onclick = () => {
    const q = makeQr(kodUrl(st.k, st.id)), n = q.getModuleCount(), cell = 12, pad = 4 * cell, size = n * cell + 2 * pad;
    const W = Math.max(size, 900), H = size + 130;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000';
    const ox = (W - size) / 2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(ox + pad + x * cell, pad + y * cell, cell, cell);
    g.textAlign = 'center'; g.font = '600 34px Plex, sans-serif'; g.fillText(t('qrCaption'), W / 2, size + 44);
    g.font = '26px Plex, sans-serif'; g.fillStyle = '#444'; g.fillText(QR_LANG_LINE, W / 2, size + 92);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `brevkod-${st.k}-${st.id}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  };
}

// ---------- my letters ----------
function lettersView() {
  const groups = [
    [t('grpUpcoming'), upcoming()],
    [t('grpNoDate'), saved.filter((s) => !s.done && !keyOf(s)).reverse()],
    [t('grpPast'), saved.filter((s) => !s.done && keyOf(s) && daysTo(keyOf(s)) < 0).sort((a, b) => keyOf(b).localeCompare(keyOf(a)))],
    [t('grpDone'), saved.filter((s) => s.done).reverse()],
  ].filter(([, list]) => list.length);
  view(`<div style="display:contents">
    <h2 style="margin:4px 4px 0;font-size:1.3rem" tabindex="-1" id="lT">${t('lettersTitle')}</h2>
    <p class="muted small" style="margin:0 4px">${t('lettersIntro')}</p>
    ${groups.length ? groups.map(([title, list]) => `<section class="card sec"><h2>${esc(title)} <span class="badge">${list.length}</span></h2><div class="list">${list.map((s) => letterRow(s, { actions: true })).join('')}</div></section>`).join('')
      : `<section class="card empty"><div class="ob-art small" aria-hidden="true">${ic('mail', 40)}</div><p style="margin:0">${t('lettersEmpty')}</p><button class="btn solid" type="button" id="lCam">${ICON.camera}${t('takePhoto')}</button></section>`}
  </div>`, 'brev');
  if ($('#lCam')) $('#lCam').onclick = () => openPicker('cam');
  main.querySelectorAll('[data-done]').forEach((b) => (b.onclick = async () => {
    const s = saved.find((x) => x.id === b.dataset.done); if (!s) return;
    s.done = !s.done; saveSaved();
    if (s.done) await cancelReminders(s); else if (keyOf(s)) await scheduleReminders(s);
    lettersView();
  }));
  main.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    if (!confirm(t('confirmRemove'))) return;
    const s = saved.find((x) => x.id === b.dataset.del);
    if (s) await cancelReminders(s);
    saved = saved.filter((x) => x.id !== b.dataset.del); saveSaved();
    toast(t('removed')); lettersView();
  }));
}

// ---------- more / settings ----------
function moreView() {
  const kommun = KOMMUNER[prefs.kommun];
  const sizes = [t('sizeNormal'), t('sizeLarge'), t('sizeXL')];
  view(`<div style="display:contents">
    <h2 style="margin:4px 4px 0;font-size:1.3rem">${t('moreTitle')}</h2>
    <section class="card"><h2>${t('settings')}</h2>
      <div class="set"><label for="sLang">${t('language')}</label><select id="sLang">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" lang="${k}">${v}</option>`).join('')}</select></div>
      ${IN_REVIEW.includes(L()) ? `<p class="small muted" style="margin:4px 0 8px">${t('reviewNote')}</p>` : ''}
      <div class="set"><label for="sKom">${t('kommun')}</label><select id="sKom"><option value="">—</option>${Object.entries(KOMMUNER).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}</select></div>
      <div class="set col"><span id="szL">${t('textSizeLabel')}</span><div class="seg" role="radiogroup" aria-labelledby="szL">${sizes.map((s, i) => `<button type="button" role="radio" aria-checked="${prefs.size === i}" data-size="${i}" style="font-size:${[1, 1.12, 1.25][i]}em">${esc(s)}</button>`).join('')}</div></div>
      <div class="set"><label for="sHc">${t('contrast')}</label><span class="switch"><input type="checkbox" id="sHc" ${prefs.contrast ? 'checked' : ''}><i></i></span></div>
    </section>
    ${kommun ? kommunHelp(kommun) : ''}
    <section class="card"><div class="list">
      <a class="li" href="#/typer"><span class="ic">${ICON.mail}</span><span class="tx"><span class="t">${t('navTypes')}</span><span class="s">${t('typesIntro')}</span></span>${ICON.chev}</a>
      <a class="li" href="#/ord"><span class="ic">${ICON.book}</span><span class="tx"><span class="t">${t('navWords')}</span><span class="s">${t('wordsIntro')}</span></span>${ICON.chev}</a>
    </div></section>
    <section class="card"><h2>${t('staffTitle')}</h2><a class="li" href="#/brevkoden"><span class="ic">${ICON.mail}</span><span class="tx"><span class="t">${t('staffLink')}</span></span>${ICON.chev}</a></section>
    <section class="card"><h2>${t('about')}</h2><p style="margin:0">${t('aboutText')}</p></section>
    <section class="card"><h2>${t('privacy')}</h2><ul class="clean">${T[L()].privacyItems.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
    <section class="card"><h2>${t('a11y')}</h2><ul class="clean">${T[L()].a11yItems.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
    <div class="actions"><button class="btn ghost" type="button" id="clr">${t('clearData')}</button></div>
    <p class="disc">${t('pilot')} · ${t('version')} ${VERSION}</p>
  </div>`, 'mer');
  $('#sLang').value = L();
  $('#sKom').value = prefs.kommun || '';
  $('#sLang').onchange = (e) => { prefs.lang = e.target.value; savePrefs(); applyLang(); moreView(); };
  $('#sKom').onchange = (e) => { prefs.kommun = e.target.value; savePrefs(); moreView(); };
  main.querySelectorAll('[data-size]').forEach((b) => (b.onclick = () => { prefs.size = +b.dataset.size; savePrefs(); applyLang(); moreView(); main.querySelector(`[data-size="${prefs.size}"]`)?.focus(); }));
  $('#sHc').onchange = (e) => { prefs.contrast = e.target.checked; savePrefs(); applyLang(); };
  $('#clr').onclick = async () => {
    if (!confirm(t('confirmClear'))) return;
    for (const s of saved) await cancelReminders(s);
    saved = []; saveSaved(); toast(t('cleared'));
  };
}

// ---------- router ----------
function route() {
  const h = location.hash || '#/';
  if (busy && h === '#/') busy.cancelled = true;
  // A QR code on a letter opens its explanation at once; everyone else starts with the short introduction.
  if (!prefs.onboarded && !h.startsWith('#/kod/')) return onboarding(0);
  if (h === '#/ord') glossaryView();
  else if (h === '#/typer') typesView();
  else if (h.startsWith('#/typ/')) typeView(decodeURIComponent(h.slice(6)));
  else if (h === '#/mer') moreView();
  else if (h === '#/brev') lettersView();
  else if (h === '#/brevkoden') genView();
  else if (h.startsWith('#/kod/')) { const [k, id] = h.slice(6).split('/').map(decodeURIComponent); kodView(k, id); }
  else if (h === '#/resultat') renderResult();
  else if (h === '#/text') pasteView();
  else if (h === '#/avtal') contractView();
  else if (h.startsWith('#/svar/')) replyView(decodeURIComponent(h.slice(7)));
  else if (h.startsWith('#/sparat/')) {
    const s = saved.find((x) => x.id === decodeURIComponent(h.slice(9)));
    if (!s) return home();
    current = { result: fromSaved(s), text: null, savedId: s.id, pages: 1 };
    renderResult();
  } else home();
  if (h !== '#/resultat' && !h.startsWith('#/sparat/') && !h.startsWith('#/typ/') && !h.startsWith('#/kod/') && !h.startsWith('#/svar/')) focusMain();
}
window.addEventListener('hashchange', route);
window.addEventListener('popstate', () => { if (location.hash === '#/resultat') renderResult(); });

applyLang();
route();

// A letter shared to the app from another app (Kivra, the gallery, e-mail): read it at once.
const sharedFile = () => window.Capacitor?.Plugins?.SharedFile;
async function takeShared() {
  try {
    const f = await sharedFile()?.take();
    if (f && f.text) { if (!prefs.onboarded) { prefs.onboarded = true; savePrefs(); } showResult(f.text, { pasted: true }); return; }
    if (!f || !f.data) return;
    const bin = atob(f.data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const file = new File([bytes], f.name || 'brev', { type: f.mime || '' });
    if (!prefs.onboarded) { prefs.onboarded = true; savePrefs(); }
    scan(file, 'new');
  } catch (e) { console.warn(e); }
}
if (sharedFile()) { takeShared(); try { sharedFile().addListener('sharedFile', takeShared); } catch { /* web */ } }

if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
