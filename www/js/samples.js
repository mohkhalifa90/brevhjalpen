import fa from './lang/fa.js';
import ru from './lang/ru.js';
import uk from './lang/uk.js';
// Invented example letters for the demo mode. Names, numbers and people are made up.
// Dates are set relative to today so the demo always looks current.
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (today, days) => { const d = new Date(today); d.setDate(d.getDate() + days); return d; };
const SV_MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
const long = (d) => `${d.getDate()} ${SV_MONTHS[d.getMonth()]} ${d.getFullYear()}`;

export const SAMPLES = [
  {
    id: 'fk', label: { sv: 'Försäkringskassan: komplettering', ar: 'Försäkringskassan: طلب استكمال', en: 'Försäkringskassan: more information' },
    text: (t) => `EXEMPEL – PÅHITTAT BREV
Försäkringskassan
Datum: ${iso(plus(t, -2))}
Ärendenummer: 2026-118-4471

Anna Exempelsson
Personnummer: 19850315-1234

Vi behöver mer information om din ansökan om bostadsbidrag

Hej!
Vi har fått din ansökan om bostadsbidrag. För att kunna fatta beslut behöver vi en komplettering.
Skicka in ditt hyreskontrakt och lönebesked för de tre senaste månaderna.

Vi behöver dina uppgifter senast ${long(plus(t, 12))}.
Du kan skicka in dem via Mina sidor på forsakringskassan.se.

Om vi inte får uppgifterna i tid kan vi komma att fatta beslut utifrån de uppgifter vi har.

Med vänliga hälsningar
Försäkringskassan
Telefon: 0771-00 00 00`,
  },
  {
    id: 'skv', label: { sv: 'Skatteverket: restskatt', ar: 'Skatteverket: ضريبة متبقية', en: 'Skatteverket: tax to pay' },
    text: (t) => `EXEMPEL – PÅHITTAT BREV
Skatteverket
Besked om slutlig skatt för inkomståret ${t.getFullYear() - 1}
Datum: ${iso(plus(t, -5))}

Anna Exempelsson
850315-1234

Din slutliga skatt är beräknad. Du har betalat för lite skatt under året.

Restskatt att betala: 3 482 kr
Betala senast ${iso(plus(t, 25))}

Betala till Skatteverkets bankgiro 5050-1055
OCR-nummer: 1985 0315 1234 5

Om du tycker att något är fel kan du begära omprövning.`,
  },
  {
    id: 'kfm', label: { sv: 'Kronofogden: betalningsföreläggande', ar: 'Kronofogden: مطالبة بالدفع', en: 'Kronofogden: payment order' },
    text: (t) => `EXEMPEL – PÅHITTAT BREV
Kronofogden
Föreläggande att svara på ansökan om betalningsföreläggande
Datum: ${iso(plus(t, -1))}
Målnummer: 12-345678-26

Sökande: Mälarström Energi AB (påhittat företag)
Svarande: Anna Exempelsson

Mälarström Energi AB har ansökt om betalningsföreläggande mot dig.
Kapitalbelopp: 2 150,00 kr
Ränta och avgifter: 380,00 kr
Totalt att betala: 2 530,00 kr

Om du anser att du inte är skyldig att betala måste du bestrida kravet.
Ditt svar ska vara Kronofogden tillhanda senast ${long(plus(t, 9))}.
Om du inte svarar kan Kronofogden meddela utslag och du kan få en betalningsanmärkning.`,
  },
  {
    id: 'vard', label: { sv: 'Vården: kallelse', ar: 'الرعاية الصحية: موعد', en: 'Healthcare: appointment' },
    text: (t) => `EXEMPEL – PÅHITTAT BREV
Vårdcentralen Exempelby
Kallelse

Hej Anna Exempelsson!
Välkommen till din bokade tid för undersökning hos läkare.

Datum: ${long(plus(t, 6))} kl. 09:30
Plats: Vårdcentralen Exempelby, Storgatan 1, ingång B, plan 2

Ta med legitimation och en lista över dina mediciner.
Om du behöver tolk, kontakta oss senast 3 dagar innan.
Avboka senast 24 timmar innan, annars debiteras en avgift för uteblivet besök.`,
  },
  {
    id: 'faktura', label: { sv: 'Faktura med OCR', ar: 'فاتورة مع رقم OCR', en: 'Invoice with OCR' },
    text: (t) => `EXEMPEL – PÅHITTAT BREV
Mälarström Energi AB (påhittat företag)
FAKTURA
Fakturadatum: ${iso(plus(t, -10))}
Kundnummer: 778812

Elförbrukning oktober
Att betala: 1 245,50 kr
Förfallodag: ${iso(plus(t, 18))}

Bankgiro: 123-4567
OCR: 7788 1200 0045 6

Vid försenad betalning tillkommer påminnelseavgift och dröjsmålsränta.`,
  },
  {
    id: 'skola', label: { sv: 'Skolan: utflykt', ar: 'المدرسة: رحلة', en: 'School: class trip', fa: 'مدرسه: گردش', ru: 'Школа: экскурсия', uk: 'Школа: екскурсія' },
    text: (t) => {
      const trip = plus(t, ((5 - t.getDay() + 7) % 7) + 7); // Friday next week
      const reply = plus(trip, -2);
      const dm = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
      const wd = (d) => ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'][d.getDay()];
      return `EXEMPEL – PÅHITTAT MEDDELANDE
Hej alla vårdnadshavare i 2B!

${wd(trip)[0].toUpperCase() + wd(trip).slice(1)} ${dm(trip)} åker vi på utflykt till Djäkneberget. Vi går från skolan kl 8.30 och är tillbaka ca 13.00.
Barnen behöver ta med:
- Matsäck och vattenflaska
- Kläder efter väder, gärna regnkläder och stövlar
- Sittunderlag

Meddela mentor senast ${wd(reply)} ${dm(reply)} om ditt barn har allergier eller inte kan följa med.

Hälsningar
Sara, klasslärare 2B`;
    },
  },
];

for (const [code, pack] of Object.entries({ fa, ru, uk })) for (const sm of SAMPLES) if (pack.samples[sm.id]) sm.label[code] = pack.samples[sm.id];
