// Ready-made replies in correct Swedish: the reader chooses in their own language, the app writes the letter.
// No AI: fixed sentences, filled with facts from the letter (case number, dates, amounts).
// fa, ru and uk wait for review by a native speaker.

export const LANG_SV = { sv: 'svenska', en: 'engelska', ar: 'arabiska', fa: 'persiska', ru: 'ryska', uk: 'ukrainska' };

const L6 = (sv, en, ar, fa, ru, uk) => ({ sv, en, ar, fa, ru, uk });

// Whether the reply is a "begäran om omprövning" (review first) or an "överklagande" (appeal).
const reviewFirst = (r) => ['fk', 'skv', 'af'].includes(r.sender?.id);
const isDecision = (r) => r.type.actions.includes('appeal') || /beslut/i.test(r.type.sv.title) || !!r.bistand;
const isDebt = (r) => ['inkasso', 'kfm_forelaggande', 'faktura', 'fk_aterkrav', 'csn_betala'].includes(r.type.id) || r.type.actions.includes('pay');

export const REPLIES = [
  {
    id: 'appeal', icon: 'appeal',
    applies: isDecision,
    label: (r) => (reviewFirst(r)
      ? L6('Begär omprövning', 'Request a review', 'اطلب إعادة النظر في القرار', 'درخواست بازبینی تصمیم', 'Попросить пересмотр', 'Попросити перегляд')
      : L6('Överklaga beslutet', 'Appeal the decision', 'اطعن في القرار', 'اعتراض به تصمیم', 'Обжаловать решение', 'Оскаржити рішення')),
    desc: L6('Om du tycker att beslutet är fel. Välj dina skäl, så skriver appen brevet på svenska.',
      'If you think the decision is wrong. Choose your reasons and the app writes the letter in Swedish.',
      'إذا رأيت أن القرار خاطئ. اختر أسبابك، والتطبيق يكتب الرسالة بالسويدية.',
      'اگر فکر می‌کنید تصمیم اشتباه است. دلایلتان را انتخاب کنید تا برنامه نامه را به سوئدی بنویسد.',
      'Если решение кажется неправильным. Выберите причины — приложение напишет письмо по-шведски.',
      'Якщо рішення здається неправильним. Виберіть причини — застосунок напише лист шведською.'),
    wishes: [
      { id: 'grant', sv: 'så att jag får det jag har ansökt om', t: L6('Jag vill få det jag ansökt om', 'I want to get what I applied for', 'أريد الحصول على ما طلبته', 'می‌خواهم آنچه درخواست کرده‌ام را بگیرم', 'Хочу получить то, о чём просил(а)', 'Хочу отримати те, про що просив(ла)') },
      { id: 'nopay', sv: 'så att jag inte behöver betala tillbaka', t: L6('Jag vill inte behöva betala tillbaka', 'I do not want to have to pay back', 'لا أريد أن أُرجع المال', 'نمی‌خواهم مجبور به بازپرداخت باشم', 'Не хочу возвращать деньги', 'Не хочу повертати гроші') },
      { id: 'lower', sv: 'så att beloppet blir rätt', t: L6('Jag vill att beloppet blir rätt', 'I want the amount to be right', 'أريد أن يصبح المبلغ صحيحاً', 'می‌خواهم مبلغ درست شود', 'Хочу, чтобы сумма была правильной', 'Хочу, щоб сума була правильною') },
      { id: 'cancel', sv: 'eller upphävs', t: L6('Jag vill att beslutet tas bort', 'I want the decision to be cancelled', 'أريد إلغاء القرار', 'می‌خواهم تصمیم لغو شود', 'Хочу, чтобы решение отменили', 'Хочу, щоб рішення скасували') },
    ],
    defaultWish: (r) => (r.type.id === 'fk_aterkrav' || /tillbaka/i.test(r.type.sv.title) ? 'nopay' : r.bistand || r.type.id === 'mig_beslut' ? 'grant' : 'lower'),
    options: [
      { id: 'facts', sv: 'Uppgifterna som beslutet bygger på stämmer inte.', t: L6('Uppgifterna i beslutet stämmer inte', 'The facts in the decision are wrong', 'المعلومات في القرار غير صحيحة', 'اطلاعات تصمیم درست نیست', 'Сведения в решении неверны', 'Відомості в рішенні неправильні') },
      { id: 'docs', sv: 'Jag har nu de handlingar som saknades och bifogar dem.', t: L6('Jag har nu papperen som saknades', 'I now have the missing papers', 'لدي الآن الأوراق التي كانت ناقصة', 'حالا مدارکی که کم بود را دارم', 'Теперь у меня есть недостающие документы', 'Тепер у мене є документи, яких бракувало') },
      { id: 'reason', sv: 'Jag hade ett giltigt skäl, till exempel sjukdom, som jag inte kunde visa i tid.', t: L6('Jag hade ett giltigt skäl, till exempel sjukdom', 'I had a valid reason, for example illness', 'كان لدي سبب مقبول، مثل المرض', 'دلیل موجهی داشتم، مثلاً بیماری', 'У меня была уважительная причина, например болезнь', 'У мене була поважна причина, наприклад хвороба') },
      { id: 'need', sv: 'Kostnaden är nödvändig för mig och min familj.', t: L6('Kostnaden är nödvändig för min familj', 'The cost is necessary for my family', 'هذه التكلفة ضرورية لي ولعائلتي', 'این هزینه برای خانواده‌ام لازم است', 'Этот расход необходим для моей семьи', 'Ця витрата необхідна для моєї родини') },
      { id: 'children', sv: 'Mina barns behov har inte beaktats tillräckligt.', t: L6('Mina barns behov har inte tagits med', 'My children’s needs were not considered', 'لم تؤخذ احتياجات أطفالي في الاعتبار', 'نیازهای فرزندانم در نظر گرفته نشده', 'Потребности моих детей не учтены', 'Потреби моїх дітей не враховано') },
      { id: 'language', sv: 'Jag förstod inte vad som begärdes av mig, eftersom jag inte behärskar svenska.', t: L6('Jag förstod inte på grund av språket', 'I did not understand because of the language', 'لم أفهم المطلوب بسبب اللغة', 'به‌خاطر زبان متوجه نشدم', 'Я не понял(а) из-за языка', 'Я не зрозумів(ла) через мову') },
      { id: 'cantpay', sv: 'Jag har mycket svag ekonomi och kan inte betala tillbaka beloppet.', t: L6('Jag har mycket svag ekonomi', 'My finances are very weak', 'وضعي المالي ضعيف جداً', 'وضع مالی‌ام بسیار ضعیف است', 'У меня очень тяжёлое финансовое положение', 'У мене дуже скрутне фінансове становище'), only: (r) => r.type.actions.includes('pay') },
    ],
    build(r, f, o) {
      const review = reviewFirst(r);
      const wish = this.wishes.find((w) => w.id === f.wish) || this.wishes[0];
      const head = review ? 'Begäran om omprövning' : 'Överklagande';
      const body = [
        `${review ? 'Jag begär omprövning av beslutet' : 'Jag överklagar beslutet'}${o.dated}.`,
        `Jag vill att beslutet ändras ${wish.sv}.`,
        '',
        'Mina skäl:',
        ...o.reasons.map((x) => `– ${x}`),
        ...(f.free ? ['', f.free.trim()] : []),
        ...(f.attach ? ['', 'Jag bifogar handlingar som visar detta.'] : []),
      ];
      return { head, body };
    },
    tip: (r) => (r.sender?.id === 'fk'
      ? L6('Skicka till: Försäkringskassan, FE 179, 839 88 Östersund. Den ska ha kommit in inom 2 månader från att du fick beslutet.',
        'Send to: Försäkringskassan, FE 179, 839 88 Östersund. It must arrive within 2 months of receiving the decision.',
        'أرسلها إلى: Försäkringskassan, FE 179, 839 88 Östersund. يجب أن تصل خلال شهرين من استلام القرار.',
        'بفرستید به: Försäkringskassan, FE 179, 839 88 Östersund. باید ظرف ۲ ماه از دریافت تصمیم برسد.',
        'Отправьте: Försäkringskassan, FE 179, 839 88 Östersund. Должно прийти в течение 2 месяцев после получения решения.',
        'Надішліть: Försäkringskassan, FE 179, 839 88 Östersund. Має надійти протягом 2 місяців після отримання рішення.')
      : r.sender?.id === 'mig'
        ? L6('Skicka överklagandet till Migrationsverket, inte till domstolen, inom tiden som står i beslutet.',
          'Send the appeal to Migrationsverket, not to the court, within the time stated in the decision.',
          'أرسل الطعن إلى Migrationsverket وليس إلى المحكمة، خلال المدة المكتوبة في القرار.',
          'اعتراض را به Migrationsverket بفرستید، نه به دادگاه، در مهلتی که در تصمیم آمده.',
          'Отправьте жалобу в Migrationsverket, а не в суд, в срок, указанный в решении.',
          'Надішліть скаргу до Migrationsverket, а не до суду, у строк, зазначений у рішенні.')
        : L6('Skicka det till den som fattade beslutet, så som det står i beslutet (e-tjänst, post eller reception). Oftast inom tre veckor.',
          'Send it to whoever made the decision, as the decision says (e-service, post or reception). Usually within three weeks.',
          'أرسلها إلى الجهة التي اتخذت القرار، كما هو مكتوب في القرار (خدمة إلكترونية أو بريد أو استقبال). غالباً خلال ثلاثة أسابيع.',
          'آن را همان‌طور که در تصمیم آمده برای تصمیم‌گیرنده بفرستید (خدمات اینترنتی، پست یا پذیرش). معمولاً ظرف سه هفته.',
          'Отправьте тому, кто принял решение, как указано в решении (e-сервис, почта или приёмная). Обычно в течение трёх недель.',
          'Надішліть тому, хто ухвалив рішення, як зазначено в рішенні (e-сервіс, пошта чи приймальня). Зазвичай протягом трьох тижнів.')),
  },
  {
    id: 'moretime', icon: 'clock',
    applies: (r) => r.type.actions.some((a) => ['submit', 'reply', 'pay'].includes(a)) && !r.type.sections,
    label: () => L6('Be om mer tid', 'Ask for more time', 'اطلب وقتاً إضافياً', 'درخواست زمان بیشتر', 'Попросить больше времени', 'Попросити більше часу'),
    desc: L6('Om du inte hinner skicka in, svara eller betala till sista dagen.', 'If you cannot send in, answer or pay by the last day.', 'إذا لم تستطع الإرسال أو الرد أو الدفع قبل آخر موعد.', 'اگر تا آخرین روز نمی‌توانید بفرستید، پاسخ دهید یا بپردازید.', 'Если не успеваете прислать, ответить или заплатить к сроку.', 'Якщо не встигаєте надіслати, відповісти чи сплатити до терміну.'),
    fields: ['newDate'],
    options: [
      { id: 'waiting', sv: 'Jag väntar på handlingar från en annan myndighet, en bank eller en arbetsgivare.', t: L6('Jag väntar på papper från någon annan', 'I am waiting for papers from someone else', 'أنتظر أوراقاً من جهة أخرى', 'منتظر مدارک از جای دیگری هستم', 'Жду документы от других', 'Чекаю документи від інших') },
      { id: 'ill', sv: 'Jag har varit sjuk.', t: L6('Jag har varit sjuk', 'I have been ill', 'كنت مريضاً', 'بیمار بوده‌ام', 'Я болел(а)', 'Я хворів(ла)') },
      { id: 'language', sv: 'Jag behöver hjälp med språket för att förstå vad som begärs.', t: L6('Jag behöver hjälp med språket', 'I need help with the language', 'أحتاج مساعدة في اللغة', 'برای زبان کمک لازم دارم', 'Мне нужна помощь с языком', 'Мені потрібна допомога з мовою') },
      { id: 'away', sv: 'Jag har varit bortrest och fick brevet sent.', t: L6('Jag var bortrest och fick brevet sent', 'I was away and got the letter late', 'كنت مسافراً ووصلتني الرسالة متأخرة', 'سفر بودم و نامه دیر به دستم رسید', 'Я был(а) в отъезде и получил(а) письмо поздно', 'Я був(ла) у від’їзді й отримав(ла) лист пізно') },
    ],
    build(r, f, o) {
      const a = r.type.actions;
      const what = a.includes('submit') ? 'skicka in de handlingar ni begär' : a.includes('pay') && !a.includes('reply') ? 'betala' : 'svara';
      return {
        head: 'Begäran om mer tid',
        body: [
          `Jag har fått ert brev${o.dated}. Jag behöver mer tid för att ${what}.`,
          ...(o.reasons.length ? ['', ...o.reasons] : []),
          ...(f.free ? ['', f.free.trim()] : []),
          '',
          `Jag ber därför om anstånd till och med ${f.newDate || '[datum]'}.`,
          'Tack på förhand.',
        ],
      };
    },
  },
  {
    id: 'reschedule', icon: 'cal',
    applies: (r) => r.type.actions.includes('attend'),
    label: () => L6('Byt tid för mötet', 'Change the appointment', 'غيّر موعد المقابلة', 'تغییر وقت ملاقات', 'Перенести встречу', 'Перенести зустріч'),
    desc: L6('Om du inte kan komma. Hör alltid av dig före mötet.', 'If you cannot come. Always get in touch before the meeting.', 'إذا لم تستطع الحضور. تواصل معهم دائماً قبل الموعد.', 'اگر نمی‌توانید بیایید. همیشه قبل از جلسه خبر دهید.', 'Если не можете прийти. Всегда сообщайте до встречи.', 'Якщо не можете прийти. Завжди повідомляйте до зустрічі.'),
    options: [
      { id: 'ill', sv: 'jag är sjuk', t: L6('Jag är sjuk', 'I am ill', 'أنا مريض', 'بیمار هستم', 'Я болен(а)', 'Я хворий(а)') },
      { id: 'child', sv: 'mitt barn är sjukt', t: L6('Mitt barn är sjukt', 'My child is ill', 'طفلي مريض', 'فرزندم بیمار است', 'Мой ребёнок болен', 'Моя дитина хвора') },
      { id: 'work', sv: 'jag arbetar eller studerar på den tiden', t: L6('Jag arbetar eller studerar då', 'I work or study at that time', 'أعمل أو أدرس في ذلك الوقت', 'آن موقع کار می‌کنم یا درس دارم', 'В это время я работаю или учусь', 'У цей час я працюю чи навчаюся') },
      { id: 'other', sv: 'jag har en annan tid hos en myndighet eller i vården', t: L6('Jag har en annan tid hos myndighet eller vård', 'I have another appointment (authority or health care)', 'لدي موعد آخر عند جهة حكومية أو طبيب', 'وقت دیگری نزد اداره یا درمان دارم', 'У меня другая запись (ведомство или врач)', 'У мене інший запис (установа чи лікар)') },
    ],
    build(r, f, o) {
      const when = o.meeting ? ` den ${o.meeting}` : '';
      const why = o.reasonsRaw.length ? o.reasonsRaw.join(' och ') : '[skäl]';
      return {
        head: 'Ändring av tid',
        body: [
          `Jag har fått en kallelse till ett möte${when}.`,
          `Jag kan tyvärr inte komma på den tiden eftersom ${why}.`,
          ...(f.free ? ['', f.free.trim()] : []),
          '',
          `Jag ber om en ny tid. Ni når mig på telefon ${f.phone || '[telefonnummer]'}.`,
        ],
      };
    },
  },
  {
    id: 'question', icon: 'help',
    applies: () => true,
    label: () => L6('Be dem förklara brevet', 'Ask them to explain the letter', 'اطلب منهم شرح الرسالة', 'از آن‌ها بخواهید نامه را توضیح دهند', 'Попросить объяснить письмо', 'Попросити пояснити лист'),
    desc: L6('Be om ett samtal, tolk eller information på ditt språk.', 'Ask for a call, an interpreter or information in your language.', 'اطلب اتصالاً هاتفياً أو مترجماً أو معلومات بلغتك.', 'تماس تلفنی، مترجم یا اطلاعات به زبان خودتان بخواهید.', 'Попросите звонок, переводчика или информацию на вашем языке.', 'Попросіть дзвінок, перекладача чи інформацію вашою мовою.'),
    options: [
      { id: 'call', sv: 'Kan ni ringa mig och förklara vad brevet betyder och vad jag behöver göra?', t: L6('Ring mig och förklara', 'Call me and explain', 'اتصلوا بي واشرحوا', 'به من زنگ بزنید و توضیح دهید', 'Позвоните мне и объясните', 'Зателефонуйте мені й поясніть'), on: true },
      { id: 'interp', sv: 'Jag behöver tolk på {lang} när vi har kontakt.', t: L6('Jag behöver tolk', 'I need an interpreter', 'أحتاج مترجماً', 'مترجم لازم دارم', 'Мне нужен переводчик', 'Мені потрібен перекладач') },
      { id: 'easy', sv: 'Kan ni skicka informationen på lätt svenska eller på {lang}?', t: L6('Skicka på lätt svenska eller mitt språk', 'Send it in easy Swedish or my language', 'أرسلوها بسويدية سهلة أو بلغتي', 'به سوئدی ساده یا زبان من بفرستید', 'Пришлите на простом шведском или моём языке', 'Надішліть простою шведською або моєю мовою') },
      { id: 'meet', sv: 'Jag vill gärna boka en tid för att träffas.', t: L6('Jag vill boka en tid', 'I want to book a meeting', 'أريد حجز موعد', 'می‌خواهم وقت ملاقات بگیرم', 'Хочу записаться на встречу', 'Хочу записатися на зустріч') },
    ],
    build(r, f, o) {
      return {
        head: 'Fråga om ert brev',
        body: [
          `Jag har fått ert brev${o.dated}. Jag förstår inte allt i brevet och behöver hjälp.`,
          '',
          ...o.reasons,
          ...(f.free ? ['', f.free.trim()] : []),
          '',
          `Ni når mig på telefon ${f.phone || '[telefonnummer]'}.`,
        ],
      };
    },
  },
  {
    id: 'payplan', icon: 'copy',
    applies: isDebt,
    label: () => L6('Be om avbetalningsplan', 'Ask for a payment plan', 'اطلب خطة تقسيط', 'درخواست قسط‌بندی', 'Попросить рассрочку', 'Попросити розстрочку'),
    desc: L6('Om du inte kan betala allt på en gång. Be om det före sista betalningsdagen.', 'If you cannot pay everything at once. Ask before the last payment day.', 'إذا لم تستطع دفع كل المبلغ مرة واحدة. اطلبها قبل آخر يوم للدفع.', 'اگر نمی‌توانید همه را یک‌جا بپردازید. قبل از آخرین روز پرداخت درخواست کنید.', 'Если не можете заплатить всё сразу. Просите до последнего дня оплаты.', 'Якщо не можете сплатити все одразу. Просіть до останнього дня оплати.'),
    fields: ['perMonth', 'startDate'],
    options: [],
    build(r, f, o) {
      return {
        head: 'Begäran om avbetalningsplan',
        body: [
          `Jag har fått ert krav${o.amount ? ` på ${o.amount}` : ''}${r.ocr ? ` (OCR-nummer ${r.ocr})` : ''}${o.dated}.`,
          'Jag kan inte betala hela beloppet på en gång.',
          `Jag ber därför om en avbetalningsplan och föreslår att jag betalar ${f.perMonth || '[belopp]'} kronor per månad från och med ${f.startDate || '[datum]'}.`,
          ...(f.free ? ['', f.free.trim()] : []),
          '',
          'Jag vill gärna lösa skulden. Hör av er om förslaget inte fungerar.',
        ],
      };
    },
  },
  {
    id: 'dispute', icon: 'appeal',
    applies: (r) => ['inkasso', 'kfm_forelaggande', 'faktura'].includes(r.type.id),
    label: () => L6('Bestrid kravet', 'Dispute the claim', 'اعترض على المطالبة', 'اعتراض به مطالبه', 'Оспорить требование', 'Оспорити вимогу'),
    desc: L6('Om du anser att du inte är skyldig pengarna. Gör det före sista dagen.', 'If you think you do not owe the money. Do it before the last day.', 'إذا رأيت أنك غير مدين بالمال. افعل ذلك قبل آخر موعد.', 'اگر فکر می‌کنید بدهکار نیستید. قبل از آخرین روز این کار را بکنید.', 'Если считаете, что не должны эти деньги. Сделайте это до срока.', 'Якщо вважаєте, що не винні ці гроші. Зробіть це до терміну.'),
    options: [
      { id: 'paid', sv: 'Jag har redan betalat.', t: L6('Jag har redan betalat', 'I have already paid', 'دفعت بالفعل', 'قبلاً پرداخت کرده‌ام', 'Я уже заплатил(а)', 'Я вже сплатив(ла)') },
      { id: 'notmine', sv: 'Jag har inte beställt varan eller tjänsten.', t: L6('Jag har inte beställt det', 'I did not order it', 'لم أطلب هذا الشيء', 'آن را سفارش نداده‌ام', 'Я это не заказывал(а)', 'Я це не замовляв(ла)') },
      { id: 'amount', sv: 'Beloppet är fel.', t: L6('Beloppet är fel', 'The amount is wrong', 'المبلغ خاطئ', 'مبلغ اشتباه است', 'Сумма неверна', 'Сума неправильна') },
      { id: 'unknown', sv: 'Jag känner inte till kravet och ber om underlag som visar vad det gäller.', t: L6('Jag känner inte till kravet', 'I do not know about this claim', 'لا أعرف هذه المطالبة', 'از این مطالبه خبر ندارم', 'Я не знаю об этом требовании', 'Я не знаю про цю вимогу') },
    ],
    build(r, f, o) {
      return {
        head: 'Bestridande',
        body: [
          `Jag bestrider kravet${o.amount ? ` på ${o.amount}` : ''}${o.dated}.`,
          '',
          'Skäl:',
          ...o.reasons.map((x) => `– ${x}`),
          ...(f.free ? ['', f.free.trim()] : []),
          '',
          r.type.id === 'kfm_forelaggande' ? 'Jag ber Kronofogden att skicka mitt bestridande till sökanden.' : 'Jag ber er att inte gå vidare med kravet innan ni har svarat på detta.',
        ],
      };
    },
  },
  // ---------- short messages to school, preschool or fritids ----------
  {
    id: 'sk_absent', icon: 'help', short: true,
    applies: (r) => r.type.id === 'skola',
    label: () => L6('Meddela frånvaro', 'Report that your child is away', 'أبلغ عن غياب طفلك', 'اطلاع غیبت فرزند', 'Сообщить об отсутствии', 'Повідомити про відсутність'),
    desc: L6('Om barnet är sjukt eller inte kan komma. Använd skolans app om den har en knapp för frånvaro.', 'If the child is ill or cannot come. Use the school app if it has an absence button.', 'إذا كان الطفل مريضاً أو لا يستطيع الحضور. استخدم تطبيق المدرسة إن كان فيه زر للغياب.', 'اگر کودک بیمار است یا نمی‌تواند بیاید. اگر برنامهٔ مدرسه دکمهٔ غیبت دارد از آن استفاده کنید.', 'Если ребёнок болен или не может прийти. Если в школьном приложении есть кнопка отсутствия, используйте её.', 'Якщо дитина хвора або не може прийти. Якщо в шкільному застосунку є кнопка відсутності, скористайтеся нею.'),
    fields: ['child', 'newDate'],
    wishes: [
      { id: 'ill', sv: 'är sjuk', t: L6('Barnet är sjukt', 'The child is ill', 'الطفل مريض', 'کودک بیمار است', 'Ребёнок болен', 'Дитина хвора') },
      { id: 'doctor', sv: 'har en tid hos läkare eller tandläkare', t: L6('Läkare eller tandläkare', 'Doctor or dentist', 'موعد عند الطبيب أو طبيب الأسنان', 'وقت دکتر یا دندان‌پزشک', 'Врач или стоматолог', 'Лікар або стоматолог') },
      { id: 'family', sv: 'är ledig av familjeskäl', t: L6('Familjeskäl', 'Family reasons', 'ظروف عائلية', 'دلایل خانوادگی', 'Семейные обстоятельства', 'Сімейні обставини') },
    ],
    defaultWish: () => 'ill',
    options: [],
    build(r, f) {
      const w = this.wishes.find((x) => x.id === f.wish) || this.wishes[0];
      const when = f.newDate ? `den ${f.newDateSv}` : 'i dag';
      return { body: [`${f.child || '[barnets namn]'} ${w.sv} och kommer inte ${when}.`, ...(f.free ? ['', f.free.trim()] : [])] };
    },
  },
  {
    id: 'sk_consent', icon: 'appeal', short: true,
    applies: (r) => r.type.id === 'skola' && (r.school?.tasks.some((x) => ['sign', 'reply'].includes(x.id)) || r.school?.events.some((x) => ['trip', 'photo', 'vaccin'].includes(x.id))),
    label: () => L6('Svara ja eller nej', 'Answer yes or no', 'ردّ بنعم أو لا', 'پاسخ بله یا نه', 'Ответить да или нет', 'Відповісти так чи ні'),
    desc: L6('Till exempel om barnet får följa med på utflykten eller fotograferas.', 'For example whether the child may join the trip or be photographed.', 'مثلاً هل يُسمح للطفل بالذهاب في الرحلة أو بتصويره.', 'مثلاً آیا کودک می‌تواند به گردش برود یا از او عکس گرفته شود.', 'Например, может ли ребёнок поехать на экскурсию или фотографироваться.', 'Наприклад, чи може дитина поїхати на екскурсію або фотографуватися.'),
    fields: ['child'],
    wishes: [
      { id: 'yes', sv: 'ja', t: L6('Ja, det går bra', 'Yes, that is fine', 'نعم، موافق', 'بله، اشکالی ندارد', 'Да, хорошо', 'Так, добре') },
      { id: 'no', sv: 'nej', t: L6('Nej', 'No', 'لا', 'نه', 'Нет', 'Ні') },
    ],
    defaultWish: () => 'yes',
    options: [
      { id: 'allergy', sv: 'Mitt barn har allergi. Jag berättar mer om ni hör av er.', t: L6('Mitt barn har allergi', 'My child has an allergy', 'طفلي عنده حساسية', 'فرزندم آلرژی دارد', 'У ребёнка аллергия', 'У дитини алергія') },
      { id: 'call', sv: 'Ring mig gärna om ni har frågor.', t: L6('Ring mig om ni har frågor', 'Call me if you have questions', 'اتصلوا بي إن كانت لديكم أسئلة', 'اگر سؤالی دارید به من زنگ بزنید', 'Позвоните, если есть вопросы', 'Зателефонуйте, якщо є питання') },
    ],
    build(r, f, o) {
      const what = { trip: 'utflykten', photo: 'fotograferingen', vaccin: 'vaccinationen' }[r.school?.events.find((x) => ['trip', 'photo', 'vaccin'].includes(x.id))?.id] || 'det ni frågar om';
      const yes = f.wish !== 'no';
      return { body: [yes ? `${f.child || '[barnets namn]'} får gärna vara med på ${what}.` : `${f.child || '[barnets namn]'} kommer inte att vara med på ${what}.`, ...o.reasons, ...(f.free ? ['', f.free.trim()] : [])] };
    },
  },
  {
    id: 'sk_meeting', icon: 'cal', short: true,
    applies: (r) => r.type.id === 'skola' && r.school?.events.some((x) => ['parents', 'talk'].includes(x.id)),
    label: () => L6('Svara om mötet', 'Answer about the meeting', 'ردّ بخصوص الاجتماع', 'پاسخ دربارهٔ جلسه', 'Ответить о встрече', 'Відповісти щодо зустрічі'),
    desc: L6('Säg om du kommer, och be om tolk om du behöver.', 'Say whether you will come, and ask for an interpreter if you need one.', 'قل إن كنت ستحضر، واطلب مترجماً إن احتجت.', 'بگویید می‌آیید یا نه و اگر لازم است مترجم بخواهید.', 'Скажите, придёте ли вы, и попросите переводчика, если нужно.', 'Скажіть, чи прийдете, і попросіть перекладача, якщо потрібно.'),
    fields: ['child'],
    wishes: [
      { id: 'come', sv: 'come', t: L6('Jag kommer', 'I will come', 'سأحضر', 'می‌آیم', 'Я приду', 'Я прийду') },
      { id: 'cant', sv: 'cant', t: L6('Jag kan inte komma', 'I cannot come', 'لا أستطيع الحضور', 'نمی‌توانم بیایم', 'Я не смогу прийти', 'Я не зможу прийти') },
    ],
    defaultWish: () => 'come',
    options: [
      { id: 'interp', sv: 'Jag behöver tolk på {lang}.', t: L6('Jag behöver tolk', 'I need an interpreter', 'أحتاج مترجماً', 'مترجم لازم دارم', 'Мне нужен переводчик', 'Мені потрібен перекладач'), on: true },
      { id: 'other', sv: 'Kan vi hitta en annan tid?', t: L6('Be om en annan tid', 'Ask for another time', 'اطلب موعداً آخر', 'وقت دیگری بخواهید', 'Попросить другое время', 'Попросити інший час') },
    ],
    build(r, f, o) {
      const talk = r.school?.events.some((x) => x.id === 'talk') && !r.school?.events.some((x) => x.id === 'parents');
      const what = talk ? 'utvecklingssamtalet' : 'föräldramötet';
      const first = f.wish === 'cant' ? `Jag kan tyvärr inte komma på ${what}.` : `Jag kommer på ${what}.`;
      return { body: [`${first}${f.child ? ` Jag är vårdnadshavare till ${f.child}.` : ''}`, ...o.reasons, ...(f.free ? ['', f.free.trim()] : [])] };
    },
  },
];

export const repliesFor = (r) => (r && r.type && !r.type.contract ? REPLIES.filter((x) => x.applies(r)) : []);

/** The whole letter in Swedish. f: the form, o: facts from the letter (dates already formatted). */
export function buildLetter(rep, r, f, facts, lang) {
  if (rep.short) {
    // A short message for the school app, e-mail or text: no letterhead, no personnummer.
    const chosen = (rep.options || []).filter((x) => f.opts?.includes(x.id)).map((x) => x.sv.replace('{lang}', LANG_SV[lang] || 'svenska'));
    const sv = (iso) => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' }) : '');
    const { body } = rep.build(r, { ...f, newDateSv: sv(f.newDate) }, { reasons: chosen });
    return ['Hej!', '', ...body, '', 'Med vänlig hälsning', f.name || '[Ditt namn]', ...(f.phone ? [f.phone] : [])].join('\n').replace(/\n{3,}/g, '\n\n');
  }
  const chosen = (rep.options || []).filter((x) => f.opts?.includes(x.id));
  const fill = (s) => s.replace('{lang}', LANG_SV[lang] || 'svenska');
  const o = { ...facts, reasons: chosen.map((x) => fill(x.sv)), reasonsRaw: chosen.map((x) => fill(x.sv)) };
  const { head, body } = rep.build(r, f, o);
  const lines = [
    `Till: ${f.to || r.sender?.name || '[mottagare]'}`,
    `Datum: ${facts.today}`,
    '',
    head.toUpperCase(),
    '',
    ...(f.caseNo ? [`Ärende/diarienummer: ${f.caseNo}`] : []),
    ...(facts.letterDate ? [`Brevets/beslutets datum: ${facts.letterDate}`] : []),
    ...(f.caseNo || facts.letterDate ? [''] : []),
    ...body,
    '',
    'Med vänlig hälsning',
    '',
    f.name || '[Ditt namn]',
    `Personnummer: ${f.pnr || '[ÅÅÅÅMMDD-XXXX]'}`,
    `Adress: ${f.address || '[Din adress]'}`,
    `Telefon: ${f.phone || '[Ditt telefonnummer]'}`,
    '',
    'Underskrift: ______________________',
  ];
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}
