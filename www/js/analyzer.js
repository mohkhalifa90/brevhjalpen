// Brevhjälpen – on-device letter analysis.
// Pure functions, no network, no storage. Runs in the browser and in Node (tests).
import { explainPhrases } from './phrases.js';
import { readSchool } from './school.js';
import { readContract } from './contracts.js';
import { SENDERS, LETTER_TYPES, UNKNOWN_TYPE, GLOSSARY, KOMMUNER } from './content.js';
// Municipal switchboards: never the case worker's own number.
const SWITCHBOARDS = new Set(Object.values(KOMMUNER).map((k) => k.phone.replace(/\D/g, '')));

const MONTHS = {
  januari: 1, jan: 1, februari: 2, feb: 2, mars: 3, mar: 3, april: 4, apr: 4, maj: 5,
  juni: 6, jun: 6, juli: 7, jul: 7, augusti: 8, aug: 8, september: 9, sep: 9, sept: 9,
  oktober: 10, okt: 10, november: 11, nov: 11, december: 12, dec: 12,
};
const NUMWORDS = { en: 1, ett: 1, två: 2, tre: 3, fyra: 4, fem: 5, sex: 6, sju: 7, åtta: 8, nio: 9, tio: 10, fjorton: 14, trettio: 30 };

const DEADLINE_RE = /(senast|f[öo]rfallo(dag|datum)|sista (dag|betalningsdag|svarsdag)|betala(s)? (senast|f[öo]re|innan)|svara (senast|f[öo]re|innan)|f[öo]re den|innan den|ska vara (oss|kronofogden)? ?tillhanda|tillhanda senast|att betala|att svara|svarsdatum|bestrid)/i;
const MEETING_RE = /(kallelse|din tid|bokad tid|tid:|datum och tid|klockan|\bkl\b|m[öo]te|bes[öo]k|v[äa]lkommen|intervju|unders[öo]kning)/i;
// "Datum: …" is the letter's date, but not "Utbetalningsdatum" or "Startdatum" (a letter right before "datum").
const LETTERDATE_RE = /(?:^|[^a-zåäö])(datum|beslutsdatum|utskriftsdatum|brevdatum|daterad|utf[äa]rdat|skickat|beslut)\s*:?\s*$/i;

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const mkDate = (y, m, d) => {
  const dt = new Date(y, m - 1, d, 12);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? dt : null;
};
export const daysBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);

// Light clean-up of typical OCR noise without changing meaning.
export function normalize(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .replace(/[“”„]/g, '"').replace(/[‘’]/g, "'")
    .replace(/[‐‑‒–—]/g, '-')
    .replace(/[ \t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Hide Swedish personal identity numbers: 19900101-1234, 900101-1234, 199001011234.
export function maskPersonnummer(text) {
  return text.replace(/\b(19|20)?(\d{2})(0[1-9]|1[0-2])(\d{2})\s?([-+]?)\s?(\d{4})\b/g, (m, c, yy, mm, dd, sep) => {
    const day = Number(dd);
    if (!((day >= 1 && day <= 31) || (day >= 61 && day <= 91))) return m; // samordningsnummer adds 60
    return `${c || ''}${yy}${mm}${dd}${sep || '-'}••••`;
  });
}

function findDates(text, today) {
  const out = [];
  const push = (date, index, raw, hasYear) => { if (date) out.push({ date, index, raw, hasYear }); };
  let m;
  const iso = /\b(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\b/g;
  while ((m = iso.exec(text))) push(mkDate(+m[1], +m[2], +m[3]), m.index, m[0], true);
  const dmy = /\b(\d{1,2})[./](\d{1,2})[./](20\d{2}|\d{2})\b/g;
  while ((m = dmy.exec(text))) {
    if (out.some((o) => m.index >= o.index && m.index < o.index + o.raw.length)) continue;
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    push(mkDate(y, +m[2], +m[1]), m.index, m[0], true);
  }
  const names = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
  const word = new RegExp(`\\b(\\d{1,2})\\s*(?:e|:e|a|:a)?\\s+(${names})\\.?(?:\\s+(20\\d{2}))?`, 'gi');
  while ((m = word.exec(text))) {
    const mon = MONTHS[m[2].toLowerCase()];
    let y = m[3] ? +m[3] : today.getFullYear();
    let d = mkDate(y, mon, +m[1]);
    // No year written: pick the next time that date comes (letters talk about the future).
    if (d && !m[3] && daysBetween(today, d) < -60) d = mkDate(y + 1, mon, +m[1]);
    push(d, m.index, m[0], !!m[3]);
  }
  return out.sort((a, b) => a.index - b.index);
}

function classifyDate(text, d) {
  const before = text.slice(Math.max(0, d.index - 70), d.index);
  const lineStart = text.lastIndexOf('\n', d.index) + 1;
  const sameLineBefore = text.slice(lineStart, d.index);
  const after = text.slice(d.index + d.raw.length, d.index + d.raw.length + 30);
  if (/^\s*,?\s*(kl(ockan|\.)?|klockan)\s*\d{1,2}[.:]\d{2}/i.test(after)) return 'meeting';
  // Labelled fields: "Datum: 2027-01-12" followed by "Tid: 10:00" on the next line.
  if (/^\s*\n?\s*tid\s*:?\s*\d{1,2}[.:]\d{2}/i.test(after)) return 'meeting';
  if (LETTERDATE_RE.test(sameLineBefore)) return 'letter';
  if (DEADLINE_RE.test(sameLineBefore) || DEADLINE_RE.test(before.slice(-40))) return 'deadline';
  if (MEETING_RE.test(sameLineBefore)) return 'meeting';
  return 'other';
}

// "inom tre veckor", "inom 2 månader från ...", "inom 10 dagar", "senast 3 veckor efter att ni har fått beslutet"
function findRelativeDeadline(text) {
  const m = text.match(/(?:inom|senast)\s+(\d{1,2}|en|ett|två|tre|fyra|fem|sex|sju|åtta|nio|tio|fjorton|trettio)\s+(dagar|dag|veckor|vecka|månader|månad)\b/i);
  if (!m) return null;
  const n = /^\d+$/.test(m[1]) ? +m[1] : NUMWORDS[m[1].toLowerCase()];
  const unit = m[2].toLowerCase().startsWith('dag') ? 'd' : m[2].toLowerCase().startsWith('veck') ? 'w' : 'm';
  return { n, unit, raw: m[0] };
}
function addPeriod(date, { n, unit }) {
  const d = new Date(date);
  if (unit === 'd') d.setDate(d.getDate() + n);
  if (unit === 'w') d.setDate(d.getDate() + 7 * n);
  if (unit === 'm') d.setMonth(d.getMonth() + n);
  return d;
}

const AMOUNT = /(?<![\d,])(\d{1,3}(?:[ .]\d{3})+|\d+)(?:,(\d{2}|-))?\s*(kr\b|kronor|sek\b|:-)/gi;
function findAmounts(text) {
  const out = [];
  let m;
  while ((m = AMOUNT.exec(text))) {
    const value = Number(m[1].replace(/[ .]/g, '')) + (m[2] && m[2] !== '-' ? Number(m[2]) / 100 : 0);
    if (!value || value > 50_000_000) continue;
    const lineStart = text.lastIndexOf('\n', m.index) + 1;
    const ctx = text.slice(Math.max(lineStart, m.index - 60), m.index);
    let score = 0;
    if (/att betala|belopp att betala|summa att betala|totalt|totalbelopp|att betala senast|restskatt|skuld|kvar att betala/i.test(ctx)) score += 5;
    if (/belopp|summa|betala/i.test(ctx)) score += 2;
    if (/tillbaka|[åa]terb[äa]ring|utbetal|du f[åa]r|beviljat|per m[åa]nad/i.test(ctx)) score += 1;
    out.push({ value, raw: m[0].trim(), index: m.index, context: ctx.trim(), score });
  }
  return out;
}

// The list of documents to hand in, as the letter gives it ("De här är dokumenten du behöver inkomma med:").
// Kept in Swedish, grouped under the letter's own headings ("Banken:", "Skatteverket:").
const DOCS_HEAD = /(dokument(?:en)?|handlingar(?:na)?|underlag(?:en)?)\s+(?:som\s+)?(?:du|ni)\s+beh[öo]ver\s+(?:inkomma|l[äa]mna\s+in|skicka\s+in|ta\s+med)|(?:ta\s+med|skicka\s+in|l[äa]mna\s+in)\s+(?:f[öo]ljande|dessa)\s+(?:dokument|handlingar|underlag)/i;
const DOCS_STOP = /^(beroende p[åa]|med v[äa]nlig|v[äa]nliga h[äa]lsningar|h[äa]lsningar|om du har fr[åa]gor)/i;
const BULLET = /^\s*[·•∙●▪◦\-–—*:.»>+]\s+/;
export function findDocuments(rawText) {
  const lines = rawText.split('\n');
  const start = lines.findIndex((l) => DOCS_HEAD.test(l));
  if (start < 0) return null;
  const groups = [{ name: null, items: [] }];
  let count = 0;
  let last = null;
  for (const raw of lines.slice(start + 1)) {
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line) continue;
    if (DOCS_STOP.test(line) || count >= 80) break;
    const bulleted = BULLET.test(raw);
    const text = line.replace(BULLET, '').trim();
    if (!bulleted && /^[A-ZÅÄÖ][A-Za-zÅÄÖåäö/ -]{1,30}:$/.test(text)) {
      groups.push({ name: text.slice(0, -1), items: [] });
      last = null;
      continue;
    }
    if (!bulleted && last && /^[a-zåäö(]/.test(text)) { last.text += ' ' + text; continue; } // a wrapped line
    if (text.length < 3) continue;
    last = { text };
    groups[groups.length - 1].items.push(last);
    count++;
  }
  const out = groups.filter((g) => g.items.length).map((g) => ({ name: g.name, items: g.items.map((i) => i.text) }));
  return count >= 2 ? out : null;
}

function luhn(num) {
  let sum = 0;
  const digits = num.split('').reverse().map(Number);
  digits.forEach((d, i) => { let v = i % 2 ? d * 2 : d; if (v > 9) v -= 9; sum += v; });
  return sum % 10 === 0;
}

function grab(text, re) { const m = text.match(re); return m ? m[1].trim() : null; }

function detectSender(text) {
  let best = null;
  for (const s of SENDERS) {
    // Where a name appears matters: the letterhead and the footer say who sent the letter, while
    // "kopia på ansökan från Försäkringskassan" in a list only mentions another agency.
    let hits = 0;
    for (const m of text.matchAll(new RegExp(s.re.source, s.re.flags.includes('g') ? s.re.flags : s.re.flags + 'g'))) {
      const before = text.slice(Math.max(0, m.index - 14), m.index);
      const mention = /\b(fr[åa]n|till|hos|via|med|av|och|eller|om)\s+$/i.test(before);
      const head = m.index < 400, foot = m.index > text.length - 400;
      hits += mention ? 0.3 : head ? 3 : foot ? 2 : 1;
    }
    if (hits && (!best || hits > best.hits)) best = { ...s, hits };
  }
  if (best && best.id === 'kommun') {
    const name = text.match(/\b([A-ZÅÄÖ][a-zåäö]+(?: [A-ZÅÄÖ][a-zåäö]+)?)\s+(kommun|stad)\b/);
    if (name) best.name = `${name[1].replace(/^(Postadress|Bes[öo]ksadress|Telefon|Adress|Hej|Datum|Till|Fr[åa]n|Med|Ditt|Din|V[äa]lkommen)\s+/, '')} ${name[2]}`;
    else {
      // The logo is often split over two lines or misread; the website still names the town.
      const k = Object.values(KOMMUNER).find((x) => x.web && (new RegExp(x.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\./g, '\\.'), 'i').test(text) || new RegExp(`\\b${x.short}\\b`).test(text)));
      if (k) best.name = k.name;
    }
  }
  return best;
}

// ---------- phone hours: "Teltid: 10.00-11.00 måndagar, onsdagar-fredag", "Telefontid 08.30 - 09.30" ----------
const DAYS = [['mån', 1], ['tis', 2], ['ons', 3], ['tors', 4], ['tor', 4], ['fre', 5], ['lör', 6], ['sön', 0]];
function dayNo(word) { const w = word.toLowerCase(); const d = DAYS.find(([p]) => w.startsWith(p)); return d ? d[1] : null; }
export function findPhoneHours(text) {
  const flat = text.replace(/\s+/g, ' ');
  const m = flat.match(/\b(?:tel(?:efon)?tid|teltid|telefontider)\b\s*(?:är|:)?\s*(?:(?:kl\.?|klockan)\s*)?(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})([^.]{0,70})/i);
  if (!m) return null;
  const pad = (h, mm) => `${String(+h).padStart(2, '0')}:${mm}`;
  const from = pad(m[1], m[2]), to = pad(m[3], m[4]);
  if (from >= to) return null;
  let days = null;
  const tail = m[5].toLowerCase();
  if (/vardag/.test(tail)) days = [1, 2, 3, 4, 5];
  else {
    const found = [];
    const re = /(m[åa]n|tis|ons|tors?|fre|l[öo]r|s[öo]n)[a-zåäö]*/g;
    let w, last = null, lastEnd = 0;
    while ((w = re.exec(tail))) {
      const d = dayNo(w[0].replace('a', 'å').replace(/^lo/, 'lö').replace(/^so/, 'sö'));
      if (d == null) continue;
      if (last != null && /^\s*[-–]/.test(tail.slice(lastEnd, w.index)) && w.index - lastEnd < 30) {
        for (let x = last + 1; x <= (d || 7); x++) found.push(x % 7);
      } else found.push(d);
      last = d; lastEnd = w.index + w[0].length;
      if (!/^\s*(?:,|och\b|-|–|$)/.test(tail.slice(lastEnd)) && !/^[a-zåäö,]*\s*,/.test(tail.slice(lastEnd))) break;
    }
    if (found.length) days = [...new Set(found)].sort((a, b) => ((a || 7) - (b || 7)));
  }
  return { from, to, days };
}

// ---------- another paper in the same envelope ----------
const ENCLOSURE_RE = /\b(?:skickas (?:[äa]ven|ocks[åa]) (?:ett|en)\s+[a-zåäö]+|bifogas|bifogad[et]?\s+(?:finns|[äa]r|ber[äa]kning|blankett|beslut|lista|brev)|h[äa]r bifogas|i bilagan|se bilaga|bilagor?:|medf[öo]ljer|f[öo]ljer med (?:detta|brevet))\b/i;
function findEnclosure(text) {
  const flat = text.replace(/\s+/g, ' ');
  const m = flat.match(ENCLOSURE_RE);
  if (!m) return null;
  const start = Math.max(flat.lastIndexOf('. ', m.index) + 2, 0);
  let end = flat.indexOf('. ', m.index);
  end = end < 0 ? Math.min(flat.length, m.index + 160) : end + 1;
  return { quote: flat.slice(start, end).trim().slice(0, 220) };
}

const INVITE_RE = /^\s*KALLELSE\b|kallas (du\/ni |du |ni )?till ett (personligt )?m[öo]te|v[äa]lkommen p[åa] bes[öo]k/im;
function detectType(text, sender, hasMeeting) {
  let best = null;
  for (const t of LETTER_TYPES) {
    let score = 0;
    for (const [re, w] of t.match) if (re.test(text)) score += w;
    if (t.sender && sender && t.sender === sender.id) score += 2;
    if (t.sender && sender && t.sender !== sender.id) score -= 3;
    // An appointment letter must contain an appointment. Without a date and a time,
    // it is safer to say "we don't know" than to explain the wrong letter.
    // A blank template ("Datum: XXXX-XX-XX") is still clearly an invitation when it says so.
    if (t.actions.includes('attend') && !hasMeeting && !INVITE_RE.test(text)) score -= 6;
    // A letter that invites you to a meeting and never says "beslut" is not a decision to appeal.
    if (t.actions.includes('appeal') && INVITE_RE.test(text) && !/beslut/i.test(text)) score -= 6;
    if (!best || score > best.score) best = { type: t, score };
  }
  if (!best || best.score < 3) return { type: UNKNOWN_TYPE, confidence: 0 };
  return { type: best.type, confidence: Math.min(1, best.score / 9) };
}

function findGlossary(text) {
  const lower = text.toLowerCase();
  const hits = GLOSSARY.filter((g) => lower.includes(g.term.toLowerCase()));
  // Drop a word when a longer found word contains it (ärende inside ärendenummer).
  return hits.filter((g) => !hits.some((o) => o !== g && o.term.toLowerCase().includes(g.term.toLowerCase())));
}

// Facts taken from the letter itself, so the reader gets something real even when
// the letter type is unknown: phone numbers, websites and sentences that ask for action.
const ACTION_RE = /\b(ring|ringer|kontakta|logga in|loggar in|skicka|skickar|betala|betalar|svara|svarar|boka|bokar|avboka|fyll i|fyller i|ta med|byt|byta|lista om|listar om|v[äa]lj|anm[äa]l|ans[öo]k|beh[öo]ver du|du ska|du m[åa]ste|senast)\b/i;
export function keyPoints(rawText) {
  // Drop typical OCR noise: table bars and stray 1–2 letter fragments at line starts.
  const text = rawText.split('\n').map((l) => l.replace(/[|¦]/g, ' ').replace(/^\s*(?:[A-Za-z]{1,2}\s+)+(?=[A-ZÅÄÖ0-9])/, '').replace(/\s+/g, ' ').trim()).join('\n');
  const phones = [];
  const seen = new Set();
  for (const line of text.split('\n')) {
    const re = /(?<![\d-])((?:0\d{1,3}|\+46\s?\d{1,3})[- ]?\d{2,3}(?:[ -]?\d{2,4}){1,3}|1177|112)(?![\d-]|\.se)/g;
    let m;
    while ((m = re.exec(line))) {
      const num = m[1].trim();
      const key = num.replace(/\D/g, '');
      if (seen.has(key) || key.length < 3 || (key.length > 4 && key.length < 7)) continue;
      // Skip things that look like dates, personal numbers or postcodes.
      if (/^(19|20)\d{6}/.test(key) || /^\d{3}\s?\d{2}$/.test(num)) continue;
      seen.add(key);
      const ctx = line.slice(0, m.index).replace(/[|>*•]+/g, ' ').replace(/\s+/g, ' ').trim().split(/[.:;]/).pop().trim().slice(-60);
      const label = ctx.replace(/(på )?nummer$|telefon(nummer)?:?$|tel\.?:?$|,$/i, '').trim();
      const switchboard = SWITCHBOARDS.has(key) || /v[äa]xel|vxl|kontaktcenter|kundcenter/i.test(ctx);
      phones.push({ number: num, label, switchboard, top: phones.length === 0 && text.indexOf(line) < 400 });
    }
  }
  const sites = [...new Set((text.match(/\b(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.se\b/gi) || []).map((x) => x.toLowerCase()))].slice(0, 4);
  // Headings: lines marked with ">" or a step number ("2 > ...", "3 Råd ..."), as many letters use.
  const lines = text.split('\n');
  const headings = [];
  const isHeading = (l) => /^(\d\s*)?>\s*\S/.test(l) || /^\d\s+[A-ZÅÄÖ].{8,70}[^.!?,]$/.test(l);
  for (const l of lines) if (isHeading(l)) {
    const h = l.replace(/^(\d\s*)?>?\s*/, '').replace(/\s+\S{1,3}$/, (m) => (/^\s+[a-zåäö]{2,3}$/.test(m) ? m : '')).trim();
    if (h.length >= 10 && h.length <= 80 && (h.match(/[^\w\s.,:;!?()\-åäöÅÄÖ/]/g) || []).length < 2) headings.push(h);
  }
  // Sentences: break at headings and at short lines that end without punctuation before a capital letter.
  let flow = '';
  lines.forEach((l, i) => {
    const next = lines[i + 1] || '';
    const hardBreak = isHeading(l) || isHeading(next) || (l.length < 60 && !/[.!?:,]$/.test(l) && /^[A-ZÅÄÖ]/.test(next));
    flow += l + (hardBreak ? '\n\n' : ' ');
  });
  const sentences = flow.split(/\n\n+|(?<=[.!?:])\s+(?=[A-ZÅÄÖ])/)
    .map((x) => x.replace(/\s+/g, ' ').replace(/^[^A-Za-zÅÄÖåäö0-9]+/, '').trim())
    .filter((x) => x.length >= 25 && x.length <= 260 && ACTION_RE.test(x) && !isHeading(x) && !/[=_]|\w'\w/.test(x) && (x.match(/[^\w\s.,:;!?()\-åäöÅÄÖ/]/g) || []).length < 3);
  return { headings: [...new Set(headings)].slice(0, 6), phones: phones.slice(0, 5), sites, actions: [...new Set(sentences)].slice(0, 5) };
}

// typeId: the reader chose the letter type themselves (when the app was unsure).
export function analyze(rawText, { today = new Date(), typeId = null } = {}) {
  const text = normalize(rawText);
  const masked = maskPersonnummer(text);
  const sender = detectSender(text);
  const dates = findDates(text, today).map((d) => ({ ...d, kind: classifyDate(text, d), iso: toISO(d.date) }));
  const hasMeeting = dates.some((d) => d.kind === 'meeting' && daysBetween(today, d.date) >= -1)
    && /\bkl(?:ockan|\.)?\s*\d{1,2}[.:]\d{2}|\btid\s*:?\s*\d{1,2}[.:]\d{2}/i.test(text);
  const chosen = typeId && LETTER_TYPES.find((x) => x.id === typeId);
  const { type, confidence } = chosen ? { type: chosen, confidence: 1 } : detectType(text, sender, hasMeeting);
  const letterDate = dates.find((d) => d.kind === 'letter')?.date || null;

  let deadline = null;
  const deadlines = dates.filter((d) => d.kind === 'deadline');
  if (deadlines.length) {
    // The earliest future deadline is the one that matters most.
    const future = deadlines.filter((d) => daysBetween(today, d.date) >= 0).sort((a, b) => a.date - b.date);
    const pick = future[0] || deadlines[deadlines.length - 1];
    deadline = { date: pick.date, iso: pick.iso, estimated: false, source: pick.raw };
  } else {
    const rel = findRelativeDeadline(text);
    if (rel) {
      const from = letterDate || today;
      const d = addPeriod(from, rel);
      deadline = { date: d, iso: toISO(d), estimated: true, source: rel.raw, from: letterDate ? 'letter' : 'today' };
    }
  }

  // A residence permit: the last day is the day the permit ends ("gäller till och med 2027-03-20").
  if (!deadline && type.id === 'mig_forlangning') {
    const end = dates.find((d) => /(g[äa]ller (till och med|t\.o\.m\.?|till)|slutar g[äa]lla|giltigt till)\s*:?\s*$/i.test(text.slice(Math.max(0, d.index - 40), d.index)));
    if (end) deadline = { date: end.date, iso: end.iso, estimated: false };
  }
  const meetingDate = dates.find((d) => d.kind === 'meeting' && daysBetween(today, d.date) >= -1);
  let meeting = null;
  if (meetingDate && (type.actions.includes('attend') || type.meetingOptional)) {
    const near = text.slice(meetingDate.index, meetingDate.index + 80);
    const t = near.match(/\b(?:kl(?:ockan|\.)?|tid\s*:)\s*(\d{1,2})[.:](\d{2})/i) || text.match(/\bkl(?:ockan|\.)?\s*(\d{1,2})[.:](\d{2})/i);
    // "Plats: …", or a street address right after the time: "kl. 10.00, Socialtjänstens hus, Sigurdsgatan 21 E."
    const place = grab(text, /(?:plats|adress|lokal|bes[öo]ksadress|var)\s*:\s*([^\n]{3,80})/i)
      || grab(near, /\bkl(?:ockan|\.)?\s*\d{1,2}[.:]\d{2}\s*,\s*([^\n]*?[a-zåäö]+(?:gatan|vägen|gränd|torget|plan) \d+(?: ?[A-Z]\b)?)/i);
    meeting = { date: meetingDate.date, iso: meetingDate.iso, time: t ? `${pad(+t[1])}:${t[2]}` : null, place };
  }

  const amounts = findAmounts(text).sort((a, b) => b.score - a.score || b.value - a.value);
  const amount = amounts[0] && (amounts[0].score > 0 || type.actions.includes('pay')) ? amounts[0] : null;

  const ocrRaw = grab(text, /\bOCR(?:-?nummer|-?nr)?\.?\s*:?\s*([\d ]{2,30}\d)/i);
  const ocr = ocrRaw ? ocrRaw.replace(/\s/g, '') : null;
  const bankgiro = grab(text, /\b(?:bankgiro(?:nummer)?|BG)\.?\s*:?\s*(\d{3,4}\s?-\s?\d{4})/i)?.replace(/\s/g, '') || null;
  const plusgiro = grab(text, /\b(?:plusgiro(?:nummer)?|PG)\.?\s*:?\s*(\d{1,8}\s?-\s?\d)\b/i)?.replace(/\s/g, '') || null;
  const caseNumber = grab(text, /(?:[äa]rendenummer|m[åa]lnummer|[äa]rendenr|[äa]rende|diarienummer|dnr|referensnummer|v[åa]r referens|beslutsnummer)\.?\s*:?\s*([A-ZÅÄÖ0-9][A-ZÅÄÖa-zåäö0-9\-/.]{3,24})/i);
  const phone = grab(text, /\b(?:telefon|tel|ring)\.?\s*:?\s*((?:0\d{1,3}|\+46\s?\d{1,3})[- ]?\d{2,3}[ -]?\d{2,3}[ -]?\d{0,3})/i);

  const listed = text.match(/listad (?:hos|p[åa]) ([A-ZÅÄÖ][^,\n]{2,60}?)(?:\s*,\s*((?:0\d{1,3})[- ]?\d[\d ]{4,10}\d))?(?:[.\n]|$)/);
  const clinic = listed ? { name: listed[1].trim(), phone: listed[2] ? listed[2].trim() : null } : null;
  // Preschool offer: which unit, group and start date (labelled fields in the municipality's letter)
  let placement = null;
  if (type.id === 'kommun_forskola') {
    const unit = grab(text, /\benhet\s*:\s*([^\n]{2,60}?)\s*(?:\n|$)/i);
    const group = grab(text, /\bavdelning\s*:\s*([^\n]{2,40}?)\s*(?:\n|$)/i);
    const startRaw = grab(text, /\bstart(?:datum|dag)\s*:\s*(\d{4}-\d{2}-\d{2})/i);
    if (unit || startRaw) placement = { unit: unit || null, group: group || null, start: startRaw || null };
  }
  // Financial assistance: the result (granted / partly refused / refused), what was refused, the payment date.
  let bistand = null;
  if (type.id === 'kommun_bistand') {
    // Letters wrap lines anywhere, so phrases are matched across line breaks.
    const flat = text.replace(/\s+/g, ' ');
    const granted = /beslutat att (du|ni) f[åa]r ekonomiskt bist[åa]nd|beviljas ekonomiskt bist[åa]nd|beviljat ekonomiskt bist[åa]nd|att bevilja (f[öo]rs[öo]rjningsst[öo]d|ekonomiskt bist[åa]nd)/i.test(flat);
    const sanction = flat.match(/avsl[åa] del av riksnorm(?:en)? motsvarande (\d{1,2}) dagar/i);
    const refused = !!sanction || /beslutat att (du|ni) inte f[åa]r ekonomiskt bist[åa]nd|avslag p[åa] (din|er) ans[öo]kan|\bavsl[åa]s\b|att avsl[åa] (f[öo]rs[öo]rjningsst[öo]d|ekonomiskt bist[åa]nd)/i.test(flat);
    const num = (v) => Number(String(v).replace(/[ .]/g, ''));
    const gAmt = flat.match(/att bevilja f[öo]rs[öo]rjningsst[öo]d om (\d{1,3}(?:[ .]\d{3})*|\d+) ?kr/i);
    const rAmt = flat.match(/att avsl[åa] f[öo]rs[öo]rjningsst[öo]d om (\d{1,3}(?:[ .]\d{3})*|\d+) ?kr/i);
    const m = flat.match(/inte f[åa]r ekonomiskt bist[åa]nd (?:till|f[öo]r) (?:kostnad(?:er)? f[öo]r )?([^.]{2,60}?) med (\d{1,3}(?:[ .]\d{3})*|\d+) ?(?:kr\b|kronor)/i);
    const payout = grab(flat, /utbetalning(?:en|sdatum)?.{0,40}?(\d{4}-\d{2}-\d{2})/i);
    if (granted || refused) {
      bistand = {
        outcome: granted && refused ? 'partly' : refused ? 'refused' : 'granted',
        refusedFor: m ? m[1].trim() : null,
        refusedAmount: m ? num(m[2]) : rAmt ? num(rAmt[1]) : null,
        payout: payout || null,
      };
      if (gAmt) bistand.grantedAmount = num(gAmt[1]);
      if (sanction) bistand.deductionDays = +sanction[1];
    }
  }
  // School, preschool, fritids: tasks, dates and things to bring, read from the message.
  let school = null;
  if (type.id === 'skola') {
    school = readSchool(text, letterDate || today);
    const firstTask = school.tasks.find((x) => x.deadline && daysBetween(today, new Date(x.deadline + 'T12:00:00')) >= 0);
    if (firstTask && !deadline) { const d = new Date(firstTask.deadline + 'T12:00:00'); deadline = { date: d, iso: firstTask.deadline, estimated: false, source: firstTask.quote }; }
    const ev = school.events.find((x) => x.date && daysBetween(today, new Date(x.date + 'T12:00:00')) >= 0);
    if (ev && !meeting) meeting = { date: new Date(ev.date + 'T12:00:00'), iso: ev.date, time: ev.time?.from || null, event: ev.id };
  }
  // A contract to check before signing
  const contract = type.contract ? readContract(text, type.contract) : null;
  // The sender of a school message is the school, even if the message mentions 1177 or the municipality.
  let shownSender = sender ? { id: sender.id, name: sender.name, web: sender.web } : null;
  if (type.id === 'skola') {
    const nm = text.match(/\b([A-ZÅÄÖ][a-zåäö]+(?:skolan|f[öo]rskolan|fritids))\b|\b([A-ZÅÄÖ][a-zåäö]+ (?:f[öo]rskola|skola|fritidshem))\b/);
    const name = nm ? (nm[1] || nm[2]) : /f[öo]rskola|avdelning/i.test(text) ? 'Förskolan' : 'Skolan';
    shownSender = { id: 'skola', name, web: '' };
  }
  if (type.contract) shownSender = null;
  // An interpreter booked for a visit: "Tolk på arabiska är bokat"
  // Blank templates say "Tolk i språk" or "Tolk på (språk)": a language is not named, so show none.
  const tolkLang = type.actions.includes('attend') ? grab(text.replace(/\s+/g, ' '), /tolk (?:p[åa]|i) \(?([a-zåäö]{2,20})\)? (?:[äa]r|har) bokad?t?/i) : null;
  const interpreter = tolkLang && !/^(spr[åa]k|xx+|x)$/i.test(tolkLang) ? tolkLang : null;
  const action = type.actions[0];
  let daysLeft = null, urgency = 'low';
  const keyDate = deadline?.date || meeting?.date;
  if (keyDate) {
    daysLeft = daysBetween(today, keyDate);
    urgency = daysLeft < 0 ? 'late' : daysLeft <= 7 ? 'high' : daysLeft <= 21 ? 'medium' : 'low';
  } else if (type.urgent) urgency = 'medium';

  return {
    text: masked,
    sender: shownSender,
    type, confidence, action,
    deadline, meeting, letterDate: letterDate ? toISO(letterDate) : null,
    amount: amount ? { value: amount.value, raw: amount.raw, context: amount.context } : null,
    ocr, ocrValid: ocr ? luhn(ocr) : null, bankgiro, plusgiro, caseNumber, phone,
    phoneHours: findPhoneHours(text), enclosure: findEnclosure(text),
    amounts: findAmounts(text).sort((a, b) => b.score - a.score || b.value - a.value).filter((a, i, all) => all.findIndex((x) => x.value === a.value) === i).slice(0, 3).map(({ value, raw }) => ({ value, raw })),
    daysLeft, urgency,
    dates: dates.map(({ iso, kind, raw }) => ({ iso, kind, raw })),
    glossary: findGlossary(text),
    chosen: !!chosen,
    clinic,
    placement,
    bistand,
    school,
    contract,
    interpreter,
    documents: findDocuments(masked),
    explained: explainPhrases(masked),
    keyPoints: keyPoints(maskPersonnummer(text)),
  };
}
