import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyze, maskPersonnummer } from '../www/js/analyzer.js';
import { SAMPLES } from '../www/js/samples.js';
import { LETTER_TYPES, GLOSSARY, UNKNOWN_TYPE, KOMMUNER, BREVKOD_TYPES } from '../www/js/content.js';
import { T, LANGS } from '../www/js/i18n.js';
const ALL = Object.keys(LANGS);

const today = new Date(2026, 11, 1, 12); // 1 Dec 2026
const sample = (id) => analyze(SAMPLES.find((s) => s.id === id).text(today), { today });

test('Försäkringskassan komplettering: sender, type, deadline, case number', () => {
  const r = sample('fk');
  assert.equal(r.sender.id, 'fk');
  assert.equal(r.type.id, 'fk_komplettering');
  assert.equal(r.deadline.iso, '2026-12-13');
  assert.equal(r.deadline.estimated, false);
  assert.equal(r.daysLeft, 12);
  assert.equal(r.caseNumber, '2026-118-4471');
  assert.ok(!r.text.includes('1234\n'), 'personnummer is masked');
});

test('Skatteverket restskatt: amount, bankgiro, OCR, deadline', () => {
  const r = sample('skv');
  assert.equal(r.type.id, 'skv_slutskatt');
  assert.equal(r.amount.value, 3482);
  assert.equal(r.bankgiro, '5050-1055');
  assert.equal(r.ocr, '1985031512345');
  assert.equal(r.deadline.iso, '2026-12-26');
});

test('Kronofogden: total amount wins, deadline from written month', () => {
  const r = sample('kfm');
  assert.equal(r.type.id, 'kfm_forelaggande');
  assert.equal(r.amount.value, 2530);
  assert.equal(r.deadline.iso, '2026-12-10');
  assert.equal(r.urgency, 'medium');
});

test('Healthcare appointment: meeting date, time and place', () => {
  const r = sample('vard');
  assert.equal(r.type.id, 'vard_kallelse');
  assert.equal(r.meeting.iso, '2026-12-07');
  assert.equal(r.meeting.time, '09:30');
  assert.match(r.meeting.place, /Storgatan 1/);
  assert.equal(r.urgency, 'high');
});

test('Invoice: förfallodag, OCR and bankgiro', () => {
  const r = sample('faktura');
  assert.equal(r.type.id, 'faktura');
  assert.equal(r.amount.value, 1245.5);
  assert.equal(r.deadline.iso, '2026-12-19');
  assert.equal(r.bankgiro, '123-4567');
});

test('Relative deadline is estimated from the letter date', () => {
  const r = analyze('Migrationsverket\nDatum: 2026-11-20\nBeslut\nDu har fått avslag på din ansökan om uppehållstillstånd.\nDu kan överklaga beslutet inom tre veckor från den dag du fick del av beslutet.', { today });
  assert.equal(r.type.id, 'mig_beslut');
  assert.equal(r.deadline.estimated, true);
  assert.equal(r.deadline.iso, '2026-12-11');
});

test('Unknown text falls back safely', () => {
  const r = analyze('Hej! Tack för senast. Vi ses.', { today });
  assert.equal(r.type, UNKNOWN_TYPE);
  assert.equal(r.deadline, null);
});

test('Personnummer masking keeps other numbers', () => {
  assert.equal(maskPersonnummer('Pnr 19850315-1234, kund 778812'), 'Pnr 19850315-••••, kund 778812');
  assert.equal(maskPersonnummer('850315 1234'), '850315-••••');
  assert.equal(maskPersonnummer('Telefon 0771-524 524'), 'Telefon 0771-524 524');
});

test('Every letter type and glossary entry exists in every language', () => {
  for (const t of [...LETTER_TYPES, UNKNOWN_TYPE]) for (const l of ALL) {
    assert.ok(t[l]?.title && t[l]?.what && t[l]?.todo?.length >= 2 && t[l]?.tip, `${t.id} ${l}`);
    assert.equal(t[l].todo.length, t.sv.todo.length, `${t.id} ${l} has same number of steps`);
  }
  for (const g of GLOSSARY) for (const l of ALL) assert.ok(g[l], `${g.term} ${l}`);
  for (const k of Object.values(KOMMUNER)) for (const l of ALL) assert.ok(k.help[l], `${k.name} ${l}`);
});

test('Every interface text exists in every language', () => {
  for (const l of ALL) for (const key of Object.keys(T.sv)) {
    assert.ok(key in T[l], `${l}.${key}`);
    assert.equal(typeof T[l][key], typeof T.sv[key], `${l}.${key} type`);
    if (Array.isArray(T.sv[key])) assert.equal(T[l][key].length, T.sv[key].length, `${l}.${key} length`);
  }
});

test('Brevkoden only points to existing letter types', () => {
  for (const id of BREVKOD_TYPES) assert.ok(LETTER_TYPES.some((t) => t.id === id), id);
});

test('Activity letter is recognised', () => {
  const r = analyze('Västerås stad\nAnvisning till aktivitet\nDu har anvisats en aktivitet inom aktivitetskravet för dig som har försörjningsstöd.\nStart: 2026-12-08 kl. 09:00\nPlats: Kopparlunden, hus 2', { today });
  assert.equal(r.type.id, 'kommun_aktivitet');
  assert.equal(r.meeting.iso, '2026-12-08');
});

// Real OCR output from a phone photo of a 1177 letter (name and address replaced).
const LISTNING = `Ingår I
177 |Bjrs Vårdval
A glon Västmanland
ARDGUIDEN Västmanland 2025-09-18
72345 Västerås
Exempelgatan 1 Lgh 1001 VÄSTERÅS
Ett kort brev om din vårdcentral
Hej och välkommen till Västmanland! Det här brevet får du för att du nyligen har
flyttat hit.
> Du har blivit listad på en vårdcentral
Du (eller ditt barn) har blivit listad på en vårdcentral. Att vara listad innebär att det
är dit du ska vända dig när du behöver vård.
| OR Du är listad hos Capio Vårdcentral Vallby, 021-3601000.
Enklaste sättet att hitta kontaktuppgifter och mer information är att gå in på
| j 1177.se, klicka på fliken sök mottagning och skriva in namnet på din vårdcentral.
2 > Du kan byta vårdcentral
Om du vill byta vårdcentral listar du enklast om dig genom att logga in på 1177.se
och använda e-tjänsten ändra vårdval: Om du'iinte vilkanvända e-tjänsten finnsdärs=- RNE og
en vårdvalsblankett som du fyller i och skickar in till Ekonomiservice, Region
Västmanland.
3 Råd om hälsa och vård via telefon och 1177.se
Om du vill boka en tid vänder du dig direkt till din vårdcentral. Om du behöver
information och rådgivning kan du ringa till din vårdcentral men också till
Sjukvårdsrådgivningen på nummer 1177 eller gå in på 1177.se, 1177 Vårdguiden |
är hela Sveriges samlingsplats för information och tjänster inom hälsa och vård.
Vid akuta fall ringer du direkt till 112. RR`;

test('1177 listing letter is not mistaken for an appointment', () => {
  const r = analyze(LISTNING, { today });
  assert.equal(r.type.id, 'vard_listning');
  assert.equal(r.meeting, null);
  assert.deepEqual(r.clinic, { name: 'Capio Vårdcentral Vallby', phone: '021-3601000' });
  const nums = r.keyPoints.phones.map((p) => p.number);
  assert.ok(nums.includes('021-3601000') && nums.includes('1177') && nums.includes('112'), nums.join());
  assert.ok(r.keyPoints.sites.includes('1177.se'));
  assert.ok(r.keyPoints.actions.length >= 2, JSON.stringify(r.keyPoints.actions));
});

test('A letter that only mentions booking is not an appointment', () => {
  const r = analyze('Vårdcentralen Exempelby\nOm du vill boka en tid ringer du oss. Mottagningen har öppet vardagar.', { today });
  assert.notEqual(r.type.id, 'vard_kallelse');
});

test('Official guidance exists in every language and points to official sites', async () => {
  const { OFFICIAL } = await import('../www/js/content.js');
  for (const [id, o] of Object.entries(OFFICIAL)) {
    assert.ok(LETTER_TYPES.some((t) => t.id === id), id);
    assert.match(o.url, /^https:\/\/(www\.)?(kronofogden|forsakringskassan|skatteverket)\.se\//);
    for (const l of ALL) assert.ok(o.where[l], `${id} ${l}`);
  }
});

// Real template from Västerås stad (Placering och skolskjuts), with the fictional example data it came with.
const PLATSERBJUDANDE = `Utskriftsdatum 2026-12-11
Eva Johansson
c/o Nilsson
Diamantvägen
12345 Norreka
Erbjudande om plats i förskola/pedagogisk omsorg - svar krävs
Barnets namn: Tobias
Födelsedatum: 2022-10-13
Enhet: Klockberga fritidshem
Avdelning: Gullvivan
Startdatum: 2027-01-20
Västerås stad behöver ha ditt svar senast 2026-12-31.
Så här svarar du på erbjudandet:
¤ Logga in i e-tjänst för förskola och fritidshem.
¤ E-tjänsten finns på vasteras.se under rubriken Barn och utbildning.
Tänk på att:
¤ Är ni två vårdnadshavare måste båda svara på erbjudandet.
¤ Anger du ingen inkomst kommer du att få betala högsta avgift.
¤ Svarar du inte eller tackar nej till erbjudandet så avslutas din ansökan.
Med vänlig hälsning
Klockberga fritidshem
Kontaktcenter 021-39 00 00 www.vasteras.se`;

test('Västerås preschool offer: deadline, unit and start date', () => {
  const r = analyze(PLATSERBJUDANDE, { today: new Date('2026-12-11T12:00:00') });
  assert.equal(r.type.id, 'kommun_forskola');
  assert.equal(r.deadline.iso, '2026-12-31');
  assert.deepEqual(r.placement, { unit: 'Klockberga fritidshem', group: 'Gullvivan', start: '2027-01-20' });
});

// Real templates from Västerås stad, Ekonomiskt bistånd (filled with fictional data).
const fx = (n) => readFileSync(new URL(`./fixtures/${n}`, import.meta.url), 'utf8');

test('Västerås: visit at financial assistance', () => {
  const r = analyze(fx('vas_besok.txt'), { today: new Date('2026-12-14T12:00:00') });
  assert.equal(r.sender.id, 'kommun');
  assert.equal(r.type.id, 'kommun_besok');
  assert.equal(r.meeting.iso, '2027-01-12');
  assert.equal(r.meeting.time, '10:00');
  assert.match(r.meeting.place, /Sigurdsgatan 21 E/);
  assert.equal(r.interpreter, 'arabiska');
});

test('Västerås: financial assistance granted with a partial refusal', () => {
  const r = analyze(fx('vas_beslut_delavslag.txt'), { today: new Date('2026-12-14T12:00:00') });
  assert.equal(r.type.id, 'kommun_bistand');
  assert.deepEqual(r.bistand, { outcome: 'partly', refusedFor: 'glasögon', refusedAmount: 2400, payout: '2026-12-23' });
  assert.equal(r.deadline.iso, '2026-12-31'); // three weeks from the letter date, to appeal
  assert.equal(r.deadline.estimated, true);
});

test('Västerås: activity requirement decision', () => {
  const r = analyze(fx('vas_aktivitet.txt'), { today: new Date('2026-12-14T12:00:00') });
  assert.equal(r.type.id, 'kommun_aktivitet');
  assert.equal(r.deadline.iso, '2026-12-31');
});

test('Documents list is taken from the letter, grouped by its headings', () => {
  const r = analyze(fx('vas_besok.txt'), { today: new Date('2026-12-14T12:00:00') });
  assert.deepEqual(r.documents.map((g) => g.name), [null, 'Banken', 'Skatteverket', 'Övrigt']);
  assert.equal(r.documents[0].items[0], 'Legitimation/uppehållstillståndskort');
  assert.equal(r.documents.flatMap((g) => g.items).length, 5);
  // A wrapped item is joined; OCR often turns the bullet into ":" or "."
  const ocr = analyze('Ta med följande dokument:\n: Kontoutdrag 3 månader tillbaka\nfrån alla dina konton\n. Hyreskontrakt med underskrift\nMed vänlig hälsning', {});
  assert.deepEqual(ocr.documents, [{ name: null, items: ['Kontoutdrag 3 månader tillbaka från alla dina konton', 'Hyreskontrakt med underskrift'] }]);
});

test('Hard words from financial assistance letters are explained', () => {
  const r = analyze(fx('vas_beslut_delavslag.txt') + '\nBarnperspektivet har beaktats. Kostnader för telefon ingår i riksnormen.', {});
  const terms = r.glossary.map((g) => g.term);
  for (const w of ['ekonomiskt bistånd', 'barnperspektiv', 'skälig levnadsnivå', 'riksnorm']) assert.ok(terms.includes(w), w);
});

test('The reader can choose the letter type when the app is unsure', () => {
  const text = 'Hej! Vi vill informera dig. Betala 450 kr senast 2027-01-15. OCR 7319245160';
  const r = analyze(text, { today: new Date('2026-12-14T12:00:00'), typeId: 'faktura' });
  assert.equal(r.type.id, 'faktura');
  assert.equal(r.chosen, true);
  assert.equal(r.confidence, 1);
  assert.equal(analyze(text, { today: new Date('2026-12-14T12:00:00') }).chosen, false);
});

// Real templates from Eskilstuna kommun (Ekonomiskt bistånd), filled with fictional data.
test('Eskilstuna: meeting letter with labelled date, time and place', () => {
  const r = analyze(fx('esk_kallelse.txt'), { today: new Date('2026-12-15T12:00:00') });
  assert.equal(r.type.id, 'kommun_besok');
  assert.equal(r.meeting.iso, '2027-01-12');
  assert.equal(r.meeting.time, '10:00');
  assert.equal(r.meeting.place, 'Västermarksgatan 34');
  assert.equal(r.deadline.iso, '2027-01-08'); // documents
  assert.deepEqual(r.explained.map((e) => e.id), ['utebliven', 'komplettering', 'checkin', 'tolk']);
});

test('Eskilstuna: refusal for a student explains why and what to do', () => {
  const r = analyze(fx('esk_beslut_studerande.txt'), { today: new Date('2026-12-15T12:00:00') });
  assert.equal(r.type.id, 'kommun_bistand');
  assert.equal(r.bistand.outcome, 'refused');
  assert.equal(r.bistand.refusedAmount, 9450);
  assert.equal(r.sender.id, 'kommun'); // not Arbetsförmedlingen, which the letter only mentions
  const ids = r.explained.map((e) => e.id);
  assert.equal(r.explained[0].kind, 'reason');
  for (const id of ['studerande', 'bidragsbrott', 'forandringar', 'overklaga', 'barnperspektiv']) assert.ok(ids.includes(id), id);
  assert.match(r.explained.find((e) => e.id === 'studerande').quote, /vuxenstuderande/);
  assert.ok(!ids.includes('arbetsmarknad'));
  assert.equal(r.letterDate, '2026-12-15');
});

test('Eskilstuna: granted with a deduction for a missed activity', () => {
  const r = analyze(fx('esk_beslut_sanktion.txt'), { today: new Date('2026-12-15T12:00:00') });
  assert.equal(r.type.id, 'kommun_bistand');
  assert.deepEqual({ ...r.bistand }, { outcome: 'partly', refusedFor: null, refusedAmount: null, payout: '2026-12-23', grantedAmount: 7200, deductionDays: 5 });
  assert.equal(r.letterDate, '2026-12-15'); // not the payment date
  assert.deepEqual(r.explained.slice(0, 2).map((e) => e.id), ['avbojt', 'riksnormdagar']);
});

test('Every explained phrase has text in all six languages', async () => {
  const { PHRASES } = await import('../www/js/phrases.js');
  for (const p of PHRASES) for (const l of ['sv', 'en', 'ar', 'fa', 'ru', 'uk']) {
    assert.ok(p[l], `${p.id} ${l}`);
    if (p.act) assert.ok(p.act[l], `${p.id} act ${l}`);
  }
});

test('Försäkringskassan: pay back, with review in 2 months (not the 3-week appeal)', () => {
  const r = analyze(fx('fk_aterkrav.txt'), { today: new Date('2026-12-15T12:00:00') });
  assert.equal(r.type.id, 'fk_aterkrav');
  assert.equal(r.deadline.iso, '2027-01-15');
  assert.equal(r.amount.value, 4350);
  const ids = r.explained.map((e) => e.id);
  for (const id of ['fkomprovning', 'avbetalning', 'tillkronofogden']) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes('overklaga'));
});

test('Migrationsverket: the permit end date is the last day to apply', () => {
  const r = analyze(fx('mig_forl.txt'), { today: new Date('2026-12-15T12:00:00') });
  assert.equal(r.type.id, 'mig_forlangning');
  assert.equal(r.deadline.iso, '2027-03-20');
  assert.deepEqual(r.explained.map((e) => e.id), ['forlangitid']);
});

test('Reply writer: an appeal in correct Swedish with facts from the letter', async () => {
  const { repliesFor, buildLetter, REPLIES } = await import('../www/js/replies.js');
  const r = analyze(fx('esk_beslut_studerande.txt'), { today: new Date('2026-12-15T12:00:00') });
  const ids = repliesFor(r).map((x) => x.id);
  assert.ok(ids.includes('appeal') && ids.includes('question'));
  const rep = REPLIES.find((x) => x.id === 'appeal');
  const text = buildLetter(rep, r, { opts: ['facts', 'children'], wish: 'grant', name: 'Test Testsson', caseNo: 'AB-12' },
    { today: '15 december 2026', letterDate: '15 december 2026', dated: ' daterat 15 december 2026' }, 'ar');
  assert.match(text, /^Till: Eskilstuna kommun/m);
  assert.match(text, /ÖVERKLAGANDE/);
  assert.match(text, /Jag överklagar beslutet daterat 15 december 2026\./);
  assert.match(text, /Jag vill att beslutet ändras så att jag får det jag har ansökt om\./);
  assert.match(text, /– Mina barns behov har inte beaktats tillräckligt\./);
  assert.match(text, /Ärende\/diarienummer: AB-12/);
  // Försäkringskassan: review first, not an appeal
  const fk = analyze(fx('fk_aterkrav.txt'), { today: new Date('2026-12-15T12:00:00') });
  const fkText = buildLetter(rep, fk, { opts: [], wish: rep.defaultWish(fk) }, { today: 'x', letterDate: '', dated: '' }, 'sv');
  assert.match(fkText, /BEGÄRAN OM OMPRÖVNING/);
  assert.match(fkText, /så att jag inte behöver betala tillbaka/);
  assert.ok(repliesFor(fk).some((x) => x.id === 'payplan'));
});

test('Every reply option has text in all six languages', async () => {
  const { REPLIES } = await import('../www/js/replies.js');
  const fakeR = { type: { actions: ['pay', 'appeal'], sv: { title: 'Beslut' }, id: 'x' }, sender: { id: 'fk' } };
  for (const rep of REPLIES) for (const l of ['sv', 'en', 'ar', 'fa', 'ru', 'uk']) {
    assert.ok(rep.label(fakeR)[l] && rep.desc[l], `${rep.id} ${l}`);
    for (const o of [...(rep.options || []), ...(rep.wishes || [])]) assert.ok(o.t[l], `${rep.id}.${o.id} ${l}`);
  }
});

test('Blank Eskilstuna kallelse (no date filled in) is an invitation, not a decision', () => {
  const r = analyze(fx('esk_kallelse_mall.txt'), { today: new Date('2026-12-17T12:00:00') });
  assert.equal(r.type.id, 'kommun_besok');
  assert.ok(!r.type.actions.includes('appeal'));
  assert.equal(r.interpreter, null, '"Tolk i språk" names no language');
  assert.ok(r.keyPoints.phones.every((p) => p.switchboard), 'the footer number is the switchboard, not the case worker');
  const tolk = r.explained.find((e) => e.id === 'tolk');
  assert.equal(tolk.quote, 'Tolk i språk är bokad till mötet.');
});

test('Västerås nybesök: a long list of papers from other agencies does not make it a Försäkringskassan letter', () => {
  const r = analyze(fx('vas_nybesok_mall.txt'), { today: new Date('2026-12-17T12:00:00') });
  assert.equal(r.sender.id, 'kommun');
  assert.equal(r.type.id, 'kommun_besok');
  assert.ok(r.documents.length >= 5);
});

test('Quotes stop at the end of a line-based sentence, without OCR crumbs', () => {
  const r = analyze(fx('esk_info_aktivitet_ocr.txt'), { today: new Date('2026-12-17T12:00:00') });
  const q = r.explained.find((e) => e.id === 'akt4a').quote;
  assert.match(q, /^1 juli 2026 införs en lag om aktivitetskrav/);
});

test('Phone hours: days and hours, even when OCR breaks the line', async () => {
  const { findPhoneHours } = await import('../www/js/analyzer.js');
  assert.deepEqual(findPhoneHours('Teltid: 10.00 -11.00 måndagar, onsdagar-\nfredag'), { from: '10:00', to: '11:00', days: [1, 3, 4, 5] });
  assert.deepEqual(findPhoneHours('Telefontid: 08:30-09:30 måndag-torsdag'), { from: '08:30', to: '09:30', days: [1, 2, 3, 4] });
  assert.deepEqual(findPhoneHours('telefontid kl. 9.00-10.00 vardagar'), { from: '09:00', to: '10:00', days: [1, 2, 3, 4, 5] });
  assert.deepEqual(findPhoneHours('Telefontid: 13.00-14.00 tisdagar och torsdagar. Ring'), { from: '13:00', to: '14:00', days: [2, 4] });
  assert.deepEqual(findPhoneHours('Telefontid 08.30 - 09.30'), { from: '08:30', to: '09:30', days: null });
  assert.equal(findPhoneHours('Ring din handläggare under telefontid'), null);
});

test('Kallelse: enclosed kompletteringsbrev, case worker number, clean sender name', () => {
  const r = analyze(fx('esk_kallelse.txt'), { today: new Date('2026-12-17T12:00:00') });
  assert.match(r.enclosure.quote, /kompletteringsbrev/);
  assert.equal(r.sender.name, 'Eskilstuna kommun');
  const top = r.keyPoints.phones.find((p) => !p.switchboard);
  assert.ok(top.top && top.number === '016-710 22 33');
  assert.ok(r.keyPoints.phones.find((p) => p.number === '016-710 10 00').switchboard);
});

// ---------- school messages (constructed examples in the style of real school messages) ----------
const BASE = new Date('2027-01-20T12:00:00'); // a Wednesday
test('School: trip with things to bring and a reply deadline', () => {
  const r = analyze(fx('skola_utflykt.txt'), { today: BASE });
  assert.equal(r.type.id, 'skola');
  assert.deepEqual(r.school.events.map((e) => [e.id, e.date, e.time?.from]), [['trip', '2027-03-12', '08:30']]);
  assert.deepEqual(r.school.tasks.map((x) => [x.id, x.deadline]), [['reply', '2027-03-10']]);
  assert.deepEqual(r.school.bring, ['matsack', 'vatten', 'regn', 'varmt', 'sittunderlag']);
  assert.equal(r.deadline.iso, '2027-03-10');
});
test('School: consent signed by both guardians, vaccination in week 8', () => {
  const r = analyze(fx('skola_samtycke_vaccin.txt'), { today: BASE });
  const sign = r.school.tasks.find((x) => x.id === 'sign');
  assert.equal(sign.deadline, '2027-02-05');
  assert.ok(sign.both);
  assert.equal(r.school.events[0].date, '2027-02-22');
  assert.ok(r.school.bring.includes('lapp'));
});
test('School: closed day, holiday week, sign-up for fritids', () => {
  const r = analyze(fx('skola_studiedag.txt'), { today: BASE });
  assert.equal(r.sender.name, 'Skiljeboskolan');
  assert.deepEqual(r.school.events.map((e) => [e.id, e.date]), [['lov', '2027-03-01'], ['closed', '2027-03-15']]);
  assert.equal(r.school.tasks[0].deadline, '2027-03-06');
});
test('School: meeting booked in a later sentence; every Thursday from week 10; preschool lice', () => {
  const u = analyze(fx('skola_utvecklingssamtal.txt'), { today: BASE });
  assert.equal(u.school.events[0].date, '2027-10-11');
  assert.equal(u.school.tasks[0].deadline, '2027-10-02');
  const s = analyze(fx('skola_simning.txt'), { today: BASE });
  assert.deepEqual([s.school.events[0].date, s.school.events[0].every], ['2027-03-11', 4]);
  assert.deepEqual(s.school.bring, ['handduk', 'bad']);
  const f = analyze(fx('forskola_loss.txt'), { today: BASE });
  assert.equal(f.sender.name, 'Förskolan');
  assert.ok(f.school.tasks.some((x) => x.id === 'check'));
  assert.ok(!f.school.tasks.some((x) => x.id === 'reply'), '"Om du hittar löss … meddela" is conditional');
});
test('School: a weekday that does not match the date is flagged', async () => {
  const { readSchool } = await import('../www/js/school.js');
  const r = readSchool('Fredag 13/3 är det utflykt. Ta med matsäck.', BASE);
  assert.equal(r.events[0].mismatch, 'fredag');
});
test('School replies are short messages without personnummer', async () => {
  const { repliesFor, buildLetter } = await import('../www/js/replies.js');
  const r = analyze(fx('skola_foraldramote.txt'), { today: BASE });
  const rep = repliesFor(r).find((x) => x.id === 'sk_meeting');
  const txt = buildLetter(rep, r, { wish: 'come', opts: ['interp'], child: 'Omar', name: 'Mohammed' }, {}, 'ar');
  assert.equal(txt, 'Hej!\n\nJag kommer på föräldramötet. Jag är vårdnadshavare till Omar.\nJag behöver tolk på arabiska.\n\nMed vänlig hälsning\nMohammed');
});

// ---------- contracts (constructed examples) ----------
test('Sublet contract: a fair one gives no warnings', () => {
  const r = analyze(fx('avtal_andrahand_bra.txt'), { today: BASE });
  assert.equal(r.type.id, 'avtal_hyra');
  assert.deepEqual(r.contract.flags, []);
  assert.deepEqual(r.contract.missing, []);
  assert.equal(r.contract.found.rent, 7360);
});
test('Sublet contract: key money, cash, no registration, short notice, high rent', () => {
  const c = analyze(fx('avtal_andrahand_risk.txt'), { today: BASE }).contract;
  for (const f of ['r_buy', 'r_folkbok', 'r_cash', 'r_highrent', 'r_shortnotice', 'r_bigdeposit', 'r_landlordenter', 'r_noconsent']) assert.ok(c.flags.includes(f), f);
  assert.equal(c.flags[0] === 'r_buy' || c.flags[0] === 'r_folkbok', true, 'stop-level warnings first');
});
test('Employment contract: a fair one, and one with unpaid trial, cash, F-skatt and long probation', () => {
  const ok = analyze(fx('avtal_jobb_bra.txt'), { today: BASE });
  assert.equal(ok.type.id, 'avtal_jobb');
  assert.deepEqual(ok.contract.flags, []);
  const bad = analyze(fx('avtal_jobb_risk.txt'), { today: BASE }).contract;
  for (const f of ['j_unpaid', 'j_selfemployed', 'j_longprobation', 'j_cash', 'j_fewholiday', 'j_deduct', 'j_overtime']) assert.ok(bad.flags.includes(f), f);
  assert.ok(bad.missing.includes('j_start') && bad.missing.includes('j_cba'));
});
test('Every contract text exists in all six languages', async () => {
  const { TEXTS, MISSING, FLAGS, QUESTIONS } = await import('../www/js/contracts.js');
  const langs = ['sv', 'en', 'ar', 'fa', 'ru', 'uk'];
  for (const o of [...Object.values(TEXTS), ...Object.values(MISSING), ...Object.values(FLAGS).flatMap((f) => [f.t, f.act]), ...QUESTIONS.rental, ...QUESTIONS.job]) for (const l of langs) assert.ok(o[l], JSON.stringify(o).slice(0, 60) + ' ' + l);
});
test('A list of papers that mentions a rental contract is not a contract', () => {
  assert.equal(analyze(fx('vas_nybesok_mall.txt'), { today: BASE }).type.id, 'kommun_besok');
});
test('Every school text exists in all six languages', async () => {
  const { ITEMS, EVENTS, TASKS } = await import('../www/js/school.js');
  for (const o of [...ITEMS.map((x) => x.t), ...EVENTS.flatMap((x) => [x.t, x.act]), ...TASKS.map((x) => x.t)]) for (const l of ['sv', 'en', 'ar', 'fa', 'ru', 'uk']) assert.ok(o[l], o.sv + ' ' + l);
});
