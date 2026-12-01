import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, maskPersonnummer } from '../www/js/analyzer.js';
import { SAMPLES } from '../www/js/samples.js';
import { LETTER_TYPES, GLOSSARY, UNKNOWN_TYPE } from '../www/js/content.js';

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

test('Every letter type and glossary entry exists in all three languages', () => {
  for (const t of [...LETTER_TYPES, UNKNOWN_TYPE]) for (const l of ['sv', 'ar', 'en']) {
    assert.ok(t[l]?.title && t[l]?.what && t[l]?.todo?.length >= 2 && t[l]?.tip, `${t.id} ${l}`);
    assert.equal(t[l].todo.length, t.sv.todo.length, `${t.id} ${l} has same number of steps`);
  }
  for (const g of GLOSSARY) assert.ok(g.sv && g.ar && g.en, g.term);
});
