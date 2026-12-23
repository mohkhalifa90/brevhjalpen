// Check a contract before you sign: a sublet (andrahand / private rental) or an employment contract.
// Rule-based and on the phone. The app never says a contract is "OK": it shows what it found,
// what is missing, and the clauses worth asking about, with the rule behind each one.
//
// Sources for the rules (checked December 2026):
// - Jordabalken 12 kap. (hyreslagen): subletting a hyresrätt needs the landlord's consent (39–40 §§);
//   unreasonable rent in a sublet can be repaid by decision of hyresnämnden (55 e §), application
//   at the latest three months after moving out; hyresnämnden usually accepts 10–15 % extra for furniture.
// - Privatuthyrningslagen (from 1 July 2026): a private person renting out an owned home; rent is agreed,
//   but "väsentligt högre" rent than comparable homes can be lowered by hyresnämnden (2 kap. 5–6 §§);
//   until-further-notice contracts end at a month's end at least three months after notice (6 kap. 2 §).
// - Lagen om anställningsskydd (LAS): written information on the terms (6 c §, the most important within
//   7 days); probation at most six months (6 §); notice at least one month (11 §).
// - Semesterlagen: 25 days of paid holiday a year.

const L6 = (sv, en, ar, fa, ru, uk) => ({ sv, en, ar, fa, ru, uk });
const flat = (t) => t.replace(/\s+/g, ' ');
const money = (s) => Number(String(s).replace(/[ .]/g, '').replace(',', '.'));
const AMT = '(\\d{1,3}(?:[ .]\\d{3})+|\\d{3,6})(?:[,.]\\d{2})?\\s*(?:kr|kronor|sek|:-)';
const PAYAMT = '(\\d{1,3}(?:[ .]\\d{3})+|\\d{2,6})(?:[,.]\\d{2})?\\s*(?:kr|kronor|sek|:-)';

export const isRentalContract = (t) => /andrahand|andra hand|uthyrning|hyresavtal|hyreskontrakt|hyresg[äa]st|hyresv[äa]rd|uthyrare|inneboende/i.test(t) && /hyra|hyran/i.test(t);
export const isJobContract = (t) => /anst[äa]llningsavtal|anst[äa]llningsbevis|arbetstagare(?:n)?|arbetsgivare(?:n)?|anst[äa]llningsform|provanst[äa]llning/i.test(t);

// ---------- what each finding means, in the reader's language ----------
export const TEXTS = {
  // rental: found facts
  rent: L6('Hyra per månad', 'Rent per month', 'الإيجار في الشهر', 'اجاره در ماه', 'Аренда в месяц', 'Оренда на місяць'),
  firstRent: L6('Förstahandshyra (det uthyraren själv betalar)', 'First-hand rent (what the landlord pays)', 'إيجار العقد الأصلي (ما يدفعه المؤجِّر نفسه)', 'اجارهٔ دست اول (آنچه موجر خودش می‌پردازد)', 'Аренда по основному договору (сколько платит сам арендодатель)', 'Оренда за основним договором (скільки платить сам орендодавець)'),
  deposit: L6('Deposition', 'Deposit', 'التأمين (deposition)', 'ودیعه', 'Залог', 'Застава'),
  period: L6('Hyrestid', 'Rental period', 'مدة الإيجار', 'مدت اجاره', 'Срок аренды', 'Строк оренди'),
  notice: L6('Uppsägningstid', 'Notice period', 'مدة الإنذار لإنهاء العقد', 'مهلت فسخ', 'Срок уведомления о расторжении', 'Строк попередження про розірвання'),
  furnished: L6('Möblerad', 'Furnished', 'مفروشة', 'مبله', 'С мебелью', 'З меблями'),
  // job: found facts
  form: L6('Anställningsform', 'Type of employment', 'نوع التوظيف', 'نوع استخدام', 'Вид трудоустройства', 'Вид працевлаштування'),
  start: L6('Första arbetsdag', 'First working day', 'أول يوم عمل', 'اولین روز کاری', 'Первый рабочий день', 'Перший робочий день'),
  pay: L6('Lön', 'Pay', 'الراتب', 'حقوق', 'Зарплата', 'Зарплата'),
  hours: L6('Arbetstid', 'Working hours', 'ساعات العمل', 'ساعات کار', 'Рабочее время', 'Робочий час'),
  holiday: L6('Semester', 'Holiday', 'الإجازة السنوية', 'مرخصی سالانه', 'Отпуск', 'Відпустка'),
  probation: L6('Provanställning', 'Probation', 'فترة التجربة', 'دورهٔ آزمایشی', 'Испытательный срок', 'Випробувальний строк'),
  cba: L6('Kollektivavtal', 'Collective agreement', 'اتفاقية جماعية (kollektivavtal)', 'قرارداد جمعی (kollektivavtal)', 'Коллективный договор', 'Колективний договір'),
};

// missing items: what it is and why it matters
export const MISSING = {
  r_rent: L6('Hyrans storlek', 'The amount of rent', 'قيمة الإيجار', 'مبلغ اجاره', 'Размер аренды', 'Розмір оренди'),
  r_period: L6('Från vilket datum och hur länge du hyr', 'From which date and for how long you rent', 'من أي تاريخ ولأي مدة تستأجر', 'از چه تاریخی و تا کی اجاره می‌کنید', 'С какой даты и на какой срок вы снимаете', 'З якої дати й на який строк ви орендуєте'),
  r_notice: L6('Uppsägningstid', 'Notice period', 'مدة الإنذار لإنهاء العقد', 'مهلت فسخ', 'Срок уведомления', 'Строк попередження'),
  r_included: L6('Vad som ingår i hyran (el, värme, internet)', 'What the rent includes (electricity, heating, internet)', 'ما يشمله الإيجار (الكهرباء، التدفئة، الإنترنت)', 'آنچه اجاره شامل می‌شود (برق، گرمایش، اینترنت)', 'Что входит в аренду (электричество, отопление, интернет)', 'Що входить в оренду (електрика, опалення, інтернет)'),
  r_address: L6('Bostadens adress', 'The address of the home', 'عنوان السكن', 'نشانی خانه', 'Адрес жилья', 'Адреса житла'),
  r_consent: L6('Att hyresvärden eller föreningen har godkänt uthyrningen', 'That the landlord or housing association has approved the sublet', 'موافقة المالك أو جمعية السكن على التأجير من الباطن', 'اینکه صاحبخانه یا انجمن مسکن اجارهٔ دست دوم را تأیید کرده', 'Согласие владельца или жилищного товарищества на субаренду', 'Згода власника або житлового товариства на суборенду'),
  j_form: L6('Anställningsform (tills vidare, tidsbegränsad eller provanställning)', 'Type of employment (permanent, fixed-term or probation)', 'نوع التوظيف (دائم، مؤقت، أو فترة تجربة)', 'نوع استخدام (دائم، موقت یا آزمایشی)', 'Вид трудоустройства (бессрочно, срочно или испытательный срок)', 'Вид працевлаштування (безстроково, строково або випробувальний строк)'),
  j_start: L6('Första arbetsdag', 'First working day', 'أول يوم عمل', 'اولین روز کاری', 'Первый рабочий день', 'Перший робочий день'),
  j_pay: L6('Lön och när den betalas', 'Pay and when it is paid', 'الراتب ومتى يُدفع', 'حقوق و زمان پرداخت', 'Зарплата и когда её платят', 'Зарплата й коли її виплачують'),
  j_hours: L6('Arbetstid per vecka eller dag', 'Working hours per week or day', 'ساعات العمل في الأسبوع أو اليوم', 'ساعات کار در هفته یا روز', 'Рабочие часы в неделю или день', 'Робочі години на тиждень або день'),
  j_place: L6('Arbetsplats', 'Workplace', 'مكان العمل', 'محل کار', 'Место работы', 'Місце роботи'),
  j_tasks: L6('Arbetsuppgifter eller titel', 'Duties or job title', 'المهام أو المسمى الوظيفي', 'وظایف یا عنوان شغلی', 'Обязанности или должность', 'Обов’язки або посада'),
  j_holiday: L6('Semester', 'Holiday', 'الإجازة السنوية', 'مرخصی سالانه', 'Отпуск', 'Відпустка'),
  j_notice: L6('Uppsägningstid', 'Notice period', 'مدة الإنذار', 'مهلت فسخ', 'Срок уведомления', 'Строк попередження'),
  j_cba: L6('Om kollektivavtal gäller', 'Whether a collective agreement applies', 'هل تنطبق اتفاقية جماعية (kollektivavtal)', 'آیا قرارداد جمعی اعمال می‌شود', 'Действует ли коллективный договор', 'Чи діє колективний договір'),
};

// warnings: text + what to do. level: 'stop' (do not sign before you have checked), 'ask' (ask about it)
export const FLAGS = {
  r_buy: { level: 'stop', t: L6('Du ska betala för att få kontraktet (nyckelpengar eller "ersättning för kontraktet"). Att ta betalt för ett hyreskontrakt är ett brott i Sverige.', 'You are asked to pay to get the contract (key money or a "fee for the contract"). Taking money for a rental contract is a crime in Sweden.', 'يُطلب منك دفع مال للحصول على العقد (مال المفتاح أو «مقابل العقد»). أخذ مال مقابل عقد إيجار جريمة في السويد.', 'از شما می‌خواهند برای گرفتن قرارداد پول بدهید (پول کلید یا «هزینهٔ قرارداد»). گرفتن پول برای قرارداد اجاره در سوئد جرم است.', 'С вас просят деньги за сам договор («ключевые» или «плата за контракт»). Брать деньги за договор аренды в Швеции — преступление.', 'З вас просять гроші за сам договір («ключові» або «плата за контракт»). Брати гроші за договір оренди у Швеції — злочин.'),
    act: L6('Betala inte. Kontakta Hyresgästföreningen eller polisen.', 'Do not pay. Contact Hyresgästföreningen or the police.', 'لا تدفع. تواصل مع Hyresgästföreningen أو الشرطة.', 'پرداخت نکنید. با Hyresgästföreningen یا پلیس تماس بگیرید.', 'Не платите. Обратитесь в Hyresgästföreningen или в полицию.', 'Не платіть. Зверніться до Hyresgästföreningen або в поліцію.') },
  r_cash: { level: 'ask', t: L6('Hyran eller depositionen ska betalas kontant.', 'The rent or the deposit is to be paid in cash.', 'الإيجار أو التأمين يُدفع نقداً.', 'اجاره یا ودیعه باید نقدی پرداخت شود.', 'Аренду или залог нужно платить наличными.', 'Оренду або заставу треба платити готівкою.'),
    act: L6('Be att få betala till ett konto, eller få ett kvitto varje gång. Annars kan du inte visa att du har betalat.', 'Ask to pay into an account, or get a receipt every time. Otherwise you cannot show that you paid.', 'اطلب أن تدفع إلى حساب بنكي، أو أن تحصل على إيصال كل مرة. وإلا لن تستطيع إثبات أنك دفعت.', 'بخواهید به حساب بانکی واریز کنید یا هر بار رسید بگیرید. وگرنه نمی‌توانید ثابت کنید پرداخت کرده‌اید.', 'Попросите платить на счёт или каждый раз получать квитанцию. Иначе вы не докажете оплату.', 'Попросіть платити на рахунок або щоразу отримувати квитанцію. Інакше ви не доведете оплату.') },
  r_folkbok: { level: 'stop', t: L6('Avtalet säger att du inte får folkbokföra dig på adressen. Enligt lag ska du vara folkbokförd där du bor.', 'The contract says you may not register your address there. By law you must be registered where you live.', 'يقول العقد إنه لا يُسمح لك بتسجيل عنوانك (folkbokföring) في السكن. بحسب القانون يجب أن تُسجَّل حيث تسكن.', 'قرارداد می‌گوید نمی‌توانید نشانی‌تان را آنجا ثبت کنید (folkbokföring). طبق قانون باید جایی ثبت شوید که زندگی می‌کنید.', 'В договоре сказано, что регистрироваться по адресу нельзя. По закону вы должны быть зарегистрированы там, где живёте.', 'У договорі сказано, що реєструватися за адресою не можна. За законом ви маєте бути зареєстровані там, де живете.'),
    act: L6('Fråga varför. Ofta betyder det att uthyrningen inte är godkänd. Skatteverket har regler om folkbokföring.', 'Ask why. It often means the sublet is not approved. Skatteverket has the rules on registration.', 'اسأل عن السبب. غالباً يعني ذلك أن التأجير غير موافق عليه. القواعد عند Skatteverket.', 'بپرسید چرا. معمولاً یعنی اجاره تأیید نشده. قوانین ثبت نشانی نزد Skatteverket است.', 'Спросите почему. Часто это значит, что субаренда не одобрена. Правила регистрации — у Skatteverket.', 'Запитайте чому. Часто це означає, що суборенду не схвалено. Правила реєстрації — у Skatteverket.') },
  r_noconsent: { level: 'ask', t: L6('Det står inte att hyresvärden eller föreningen har godkänt uthyrningen. Utan godkännande kan uthyraren förlora bostaden, och då måste du flytta.', 'It does not say that the landlord or association approved the sublet. Without approval the person renting it out can lose the home, and then you must move.', 'لا يذكر العقد أن المالك أو الجمعية وافقا على التأجير من الباطن. بدون موافقة قد يفقد المؤجِّر السكن، وعندها يجب أن تنتقل.', 'نوشته نشده که صاحبخانه یا انجمن اجاره را تأیید کرده. بدون تأیید ممکن است موجر خانه را از دست بدهد و شما مجبور به رفتن شوید.', 'Не указано, что владелец или товарищество одобрили субаренду. Без одобрения арендодатель может потерять жильё, и вам придётся съехать.', 'Не зазначено, що власник або товариство схвалили суборенду. Без схвалення орендодавець може втратити житло, і вам доведеться виїхати.'),
    act: L6('Be att få se godkännandet (samtycke från hyresvärden eller beslut från föreningen eller hyresnämnden).', 'Ask to see the approval (consent from the landlord, or a decision from the association or hyresnämnden).', 'اطلب رؤية الموافقة (موافقة المالك، أو قرار الجمعية أو hyresnämnden).', 'بخواهید تأییدیه را ببینید (رضایت صاحبخانه یا تصمیم انجمن یا hyresnämnden).', 'Попросите показать согласие (владельца или решение товарищества или hyresnämnden).', 'Попросіть показати згоду (власника або рішення товариства чи hyresnämnden).') },
  r_highrent: { level: 'ask', t: L6('Hyran är mer än 15 % högre än förstahandshyran. Vid andrahand i en hyresrätt får uthyraren i regel bara ta ut sin egen hyra plus ett tillägg för möbler (hyresnämnden brukar godta 10–15 %).', 'The rent is more than 15 % above the first-hand rent. When subletting a rental apartment, the person renting it out may usually only charge their own rent plus an extra for furniture (hyresnämnden usually accepts 10–15 %).', 'الإيجار أعلى بأكثر من 15٪ من إيجار العقد الأصلي. في التأجير من الباطن لشقة إيجار (hyresrätt) يحق للمؤجِّر عادةً أن يأخذ إيجاره فقط مع زيادة مقابل الأثاث (hyresnämnden تقبل عادةً 10–15٪).', 'اجاره بیش از ۱۵٪ بالاتر از اجارهٔ دست اول است. در اجارهٔ دست دوم آپارتمان اجاره‌ای، موجر معمولاً فقط اجارهٔ خودش به‌اضافهٔ مبلغی برای مبلمان را می‌تواند بگیرد (hyresnämnden معمولاً ۱۰ تا ۱۵٪ را قبول می‌کند).', 'Аренда более чем на 15 % выше основной. При субаренде съёмной квартиры обычно можно брать только свою аренду плюс надбавку за мебель (hyresnämnden обычно допускает 10–15 %).', 'Оренда більш ніж на 15 % вища за основну. При суборенді орендованої квартири зазвичай можна брати лише свою оренду плюс надбавку за меблі (hyresnämnden зазвичай допускає 10–15 %).'),
    act: L6('Du kan ansöka hos hyresnämnden om att få tillbaka för hög hyra, senast tre månader efter att du har flyttat.', 'You can apply to hyresnämnden to get too high rent back, at the latest three months after you move out.', 'يمكنك التقدّم إلى hyresnämnden لاسترداد الإيجار الزائد، في موعد أقصاه ثلاثة أشهر بعد انتقالك.', 'می‌توانید از hyresnämnden درخواست بازپرداخت اجارهٔ اضافی کنید، حداکثر سه ماه بعد از نقل مکان.', 'Можно обратиться в hyresnämnden, чтобы вернуть переплату, не позже трёх месяцев после выезда.', 'Можна звернутися до hyresnämnden, щоб повернути переплату, не пізніше трьох місяців після виїзду.') },
  r_shortnotice: { level: 'ask', t: L6('Uppsägningstiden är kortare än tre månader. För avtal som gäller tills vidare ger lagen oftast tre månader. Villkor som är sämre för dig än lagen gäller i regel inte (ett rum i uthyrarens egen bostad kan ha andra regler).', 'The notice period is shorter than three months. For contracts until further notice, the law usually gives three months. Terms that are worse for you than the law usually do not apply (a room in the landlord’s own home can have other rules).', 'مدة الإنذار أقل من ثلاثة أشهر. في العقود غير محددة المدة يعطي القانون عادةً ثلاثة أشهر. الشروط الأسوأ لك من القانون لا تسري عادةً (غرفة في بيت المؤجِّر نفسه قد تكون لها قواعد أخرى).', 'مهلت فسخ کمتر از سه ماه است. برای قراردادهای نامحدود قانون معمولاً سه ماه می‌دهد. شرایط بدتر از قانون معمولاً اعتبار ندارد (اتاق در خانهٔ خود موجر ممکن است قوانین دیگری داشته باشد).', 'Срок уведомления меньше трёх месяцев. Для бессрочных договоров закон обычно даёт три месяца. Условия хуже закона обычно не действуют (для комнаты в квартире самого арендодателя правила могут отличаться).', 'Строк попередження менший за три місяці. Для безстрокових договорів закон зазвичай дає три місяці. Умови, гірші за закон, зазвичай не діють (для кімнати в житлі самого орендодавця правила можуть відрізнятися).'),
    act: L6('Fråga Hyresgästföreningen vad som gäller för just ditt boende.', 'Ask Hyresgästföreningen what applies to your home.', 'اسأل Hyresgästföreningen عمّا ينطبق على سكنك تحديداً.', 'از Hyresgästföreningen بپرسید برای خانهٔ شما چه قانونی صدق می‌کند.', 'Спросите в Hyresgästföreningen, что действует для вашего жилья.', 'Запитайте в Hyresgästföreningen, що діє для вашого житла.') },
  r_bigdeposit: { level: 'ask', t: L6('Depositionen är två månadshyror eller mer.', 'The deposit is two months’ rent or more.', 'التأمين يساوي إيجار شهرين أو أكثر.', 'ودیعه دو ماه اجاره یا بیشتر است.', 'Залог — две месячные аренды или больше.', 'Застава — дві місячні оренди або більше.'),
    act: L6('Se till att det står skriftligt när och hur du får tillbaka depositionen. Betala till ett konto.', 'Make sure it says in writing when and how you get the deposit back. Pay into an account.', 'تأكد أن يُكتب متى وكيف تسترد التأمين. ادفع إلى حساب بنكي.', 'مطمئن شوید کتبی نوشته شده کی و چطور ودیعه را پس می‌گیرید. به حساب بانکی واریز کنید.', 'Убедитесь, что письменно указано, когда и как вернут залог. Платите на счёт.', 'Переконайтеся, що письмово вказано, коли й як повернуть заставу. Платіть на рахунок.') },
  r_landlordenter: { level: 'ask', t: L6('Uthyraren får gå in i bostaden när hen vill.', 'The landlord may enter the home whenever they want.', 'يحق للمؤجِّر دخول السكن متى شاء.', 'موجر هر وقت بخواهد می‌تواند وارد خانه شود.', 'Арендодатель может входить в жильё когда хочет.', 'Орендодавець може заходити в житло коли захоче.'),
    act: L6('Du har rätt till ditt hem. Be att det står att uthyraren bara får komma in efter överenskommelse.', 'You have a right to your home. Ask for it to say the landlord may only enter by agreement.', 'لك الحق في خصوصية سكنك. اطلب أن يُكتب أن المؤجِّر لا يدخل إلا باتفاق.', 'شما حق حریم خانه دارید. بخواهید نوشته شود موجر فقط با توافق وارد می‌شود.', 'У вас есть право на своё жильё. Попросите указать, что входить можно только по договорённости.', 'Ви маєте право на своє житло. Попросіть зазначити, що заходити можна лише за домовленістю.') },
  j_unpaid: { level: 'stop', t: L6('Det står att du ska arbeta utan lön (till exempel "provjobba gratis").', 'It says you are to work without pay (for example a "free trial").', 'مكتوب أنك ستعمل بدون أجر (مثلاً «تجربة عمل مجانية»).', 'نوشته شده بدون حقوق کار کنید (مثلاً «آزمایشی رایگان»).', 'Указано, что вы будете работать без оплаты (например, «бесплатная пробная работа»).', 'Зазначено, що ви працюватимете без оплати (наприклад, «безкоштовна пробна робота»).'),
    act: L6('Arbete som görs åt en arbetsgivare ska betalas. Fråga ett fackförbund innan du börjar.', 'Work done for an employer must be paid. Ask a trade union before you start.', 'العمل لصالح صاحب عمل يجب أن يُدفع أجره. اسأل نقابة عمال قبل أن تبدأ.', 'کاری که برای کارفرما انجام می‌شود باید پرداخت شود. قبل از شروع از یک اتحادیه بپرسید.', 'Работа на работодателя должна оплачиваться. Спросите в профсоюзе, прежде чем начать.', 'Робота на роботодавця має оплачуватися. Запитайте у профспілці, перш ніж почати.') },
  j_cash: { level: 'ask', t: L6('Lönen ska betalas kontant.', 'The pay is to be paid in cash.', 'الراتب يُدفع نقداً.', 'حقوق نقدی پرداخت می‌شود.', 'Зарплату будут платить наличными.', 'Зарплату платитимуть готівкою.'),
    act: L6('Be om lön till ditt bankkonto och en lönespecifikation varje månad. Det visar att skatt och pension betalas.', 'Ask for pay into your bank account and a payslip each month. It shows that tax and pension are paid.', 'اطلب أن يُحوَّل الراتب إلى حسابك البنكي مع كشف راتب (lönespecifikation) كل شهر. هذا يُثبت دفع الضرائب والتقاعد.', 'بخواهید حقوق به حساب بانکی‌تان واریز شود و هر ماه فیش حقوقی بگیرید. این نشان می‌دهد مالیات و بازنشستگی پرداخت می‌شود.', 'Попросите зарплату на банковский счёт и расчётный листок каждый месяц. Это подтверждает уплату налогов и пенсии.', 'Попросіть зарплату на банківський рахунок і розрахунковий лист щомісяця. Це підтверджує сплату податків і пенсії.') },
  j_selfemployed: { level: 'stop', t: L6('Du ska själv betala skatt, ha F-skatt eller skicka faktura. Då är det ingen anställning, och du får inte samma skydd (semester, sjuklön, uppsägningstid).', 'You are to pay tax yourself, have F-skatt or send invoices. Then it is not employment, and you do not get the same protection (holiday, sick pay, notice).', 'يُطلب منك دفع الضرائب بنفسك أو امتلاك F-skatt أو إرسال فواتير. عندها لا يكون هذا توظيفاً، ولا تحصل على نفس الحماية (الإجازة، أجر المرض، مدة الإنذار).', 'باید خودتان مالیات بدهید، F-skatt داشته باشید یا فاکتور بفرستید. در این صورت استخدام نیست و همان حمایت‌ها را ندارید (مرخصی، حقوق بیماری، مهلت فسخ).', 'Вы должны сами платить налоги, иметь F-skatt или выставлять счета. Тогда это не трудоустройство и нет той же защиты (отпуск, больничные, уведомление).', 'Ви маєте самі платити податки, мати F-skatt або виставляти рахунки. Тоді це не працевлаштування й немає такого ж захисту (відпустка, лікарняні, попередження).'),
    act: L6('Fråga om du kan bli anställd i stället. Kontakta ett fackförbund eller Skatteverket om du är osäker.', 'Ask if you can be employed instead. Contact a trade union or Skatteverket if you are unsure.', 'اسأل إن كان بإمكانك أن تُوظَّف بدلاً من ذلك. تواصل مع نقابة أو Skatteverket إن لم تكن متأكداً.', 'بپرسید آیا می‌توانید به‌جای آن استخدام شوید. اگر مطمئن نیستید با اتحادیه یا Skatteverket تماس بگیرید.', 'Спросите, можно ли вместо этого оформиться на работу. Если не уверены — профсоюз или Skatteverket.', 'Запитайте, чи можна натомість оформитися на роботу. Якщо не впевнені — профспілка або Skatteverket.') },
  j_longprobation: { level: 'stop', t: L6('Provanställningen är längre än sex månader. Lagen tillåter högst sex månader.', 'The probation is longer than six months. The law allows at most six months.', 'فترة التجربة أطول من ستة أشهر. القانون يسمح بستة أشهر كحد أقصى.', 'دورهٔ آزمایشی بیش از شش ماه است. قانون حداکثر شش ماه اجازه می‌دهد.', 'Испытательный срок больше шести месяцев. Закон разрешает максимум шесть.', 'Випробувальний строк понад шість місяців. Закон дозволяє максимум шість.'),
    act: L6('Fråga arbetsgivaren eller facket. En längre prövotid gäller inte enligt lagen om anställningsskydd.', 'Ask the employer or the union. A longer probation is not valid under the employment protection act.', 'اسأل صاحب العمل أو النقابة. فترة التجربة الأطول غير سارية بحسب قانون حماية التوظيف (LAS).', 'از کارفرما یا اتحادیه بپرسید. دورهٔ آزمایشی طولانی‌تر طبق قانون حمایت از استخدام (LAS) اعتبار ندارد.', 'Спросите работодателя или профсоюз. Более долгий срок не действует по закону о защите занятости (LAS).', 'Запитайте роботодавця або профспілку. Довший строк не діє за законом про захист зайнятості (LAS).') },
  j_shortnotice: { level: 'ask', t: L6('Uppsägningstiden är kortare än en månad. Lagen ger minst en månad (kollektivavtal kan ha andra regler).', 'The notice period is shorter than one month. The law gives at least one month (collective agreements can have other rules).', 'مدة الإنذار أقل من شهر. القانون يعطي شهراً على الأقل (قد تختلف القواعد في الاتفاقيات الجماعية).', 'مهلت فسخ کمتر از یک ماه است. قانون حداقل یک ماه می‌دهد (قرارداد جمعی ممکن است قوانین دیگری داشته باشد).', 'Срок уведомления меньше месяца. Закон даёт минимум месяц (в коллективном договоре могут быть другие правила).', 'Строк попередження менший за місяць. Закон дає щонайменше місяць (у колективному договорі можуть бути інші правила).'),
    act: L6('Fråga varför, och om ett kollektivavtal gäller.', 'Ask why, and whether a collective agreement applies.', 'اسأل عن السبب، وهل تنطبق اتفاقية جماعية.', 'بپرسید چرا، و آیا قرارداد جمعی اعمال می‌شود.', 'Спросите почему и действует ли коллективный договор.', 'Запитайте чому та чи діє колективний договір.') },
  j_fewholiday: { level: 'ask', t: L6('Avtalet ger färre än 25 semesterdagar per år. Semesterlagen ger 25 dagar.', 'The contract gives fewer than 25 days of holiday a year. The Annual Leave Act gives 25 days.', 'العقد يعطي أقل من 25 يوم إجازة في السنة. قانون الإجازات يعطي 25 يوماً.', 'قرارداد کمتر از ۲۵ روز مرخصی در سال می‌دهد. قانون مرخصی ۲۵ روز می‌دهد.', 'В договоре меньше 25 дней отпуска в год. Закон об отпусках даёт 25 дней.', 'У договорі менше 25 днів відпустки на рік. Закон про відпустки дає 25 днів.'),
    act: L6('Fråga arbetsgivaren. Du har rätt till 25 dagars ledighet även om du inte har tjänat in betald semester än.', 'Ask the employer. You have the right to 25 days off even if you have not yet earned paid holiday.', 'اسأل صاحب العمل. لك الحق في 25 يوم إجازة حتى لو لم تكسب بعد إجازة مدفوعة.', 'از کارفرما بپرسید. حق ۲۵ روز مرخصی دارید حتی اگر هنوز مرخصی با حقوق کسب نکرده باشید.', 'Спросите работодателя. У вас есть право на 25 дней, даже если оплачиваемый отпуск ещё не заработан.', 'Запитайте роботодавця. Ви маєте право на 25 днів, навіть якщо оплачувану відпустку ще не зароблено.') },
  j_deduct: { level: 'ask', t: L6('Arbetsgivaren får göra avdrag på lönen, till exempel för skador eller misstag.', 'The employer may deduct from your pay, for example for damage or mistakes.', 'يحق لصاحب العمل الخصم من راتبك، مثلاً مقابل الأضرار أو الأخطاء.', 'کارفرما می‌تواند از حقوق کم کند، مثلاً برای خسارت یا اشتباه.', 'Работодатель может удерживать из зарплаты, например за ущерб или ошибки.', 'Роботодавець може утримувати із зарплати, наприклад за шкоду або помилки.'),
    act: L6('Fråga exakt när avdrag görs och hur mycket. Ett fackförbund kan hjälpa dig.', 'Ask exactly when deductions are made and how much. A trade union can help you.', 'اسأل بالتحديد متى يتم الخصم وكم. يمكن للنقابة مساعدتك.', 'دقیقاً بپرسید کی و چقدر کسر می‌شود. اتحادیه می‌تواند کمک کند.', 'Уточните, когда и сколько удерживают. Профсоюз может помочь.', 'Уточніть, коли й скільки утримують. Профспілка може допомогти.') },
  j_overtime: { level: 'ask', t: L6('Övertid ingår i lönen.', 'Overtime is included in the pay.', 'العمل الإضافي مشمول في الراتب.', 'اضافه‌کاری در حقوق گنجانده شده.', 'Сверхурочные включены в зарплату.', 'Понаднормові включено в зарплату.'),
    act: L6('Fråga hur mycket övertid det handlar om, så att lönen per timme blir rimlig.', 'Ask how much overtime it is, so that the pay per hour is reasonable.', 'اسأل كم ساعة عمل إضافي متوقعة، حتى يكون الأجر بالساعة معقولاً.', 'بپرسید چقدر اضافه‌کاری است تا دستمزد ساعتی معقول باشد.', 'Спросите, сколько сверхурочных, чтобы оплата за час была разумной.', 'Запитайте, скільки понаднормових, щоб оплата за годину була розумною.') },
};

export const QUESTIONS = {
  rental: [
    L6('Har hyresvärden eller föreningen godkänt uthyrningen? Kan jag få se det?', 'Has the landlord or association approved the sublet? Can I see it?', 'هل وافق المالك أو الجمعية على التأجير؟ هل يمكنني رؤية الموافقة؟', 'آیا صاحبخانه یا انجمن اجاره را تأیید کرده؟ می‌توانم ببینم؟', 'Одобрили ли владелец или товарищество субаренду? Можно посмотреть?', 'Чи схвалили власник або товариство суборенду? Можна подивитися?'),
    L6('Vad ingår i hyran: el, värme, vatten, internet?', 'What does the rent include: electricity, heating, water, internet?', 'ماذا يشمل الإيجار: الكهرباء، التدفئة، الماء، الإنترنت؟', 'اجاره شامل چیست: برق، گرمایش، آب، اینترنت؟', 'Что входит в аренду: электричество, отопление, вода, интернет?', 'Що входить в оренду: електрика, опалення, вода, інтернет?'),
    L6('När och hur får jag tillbaka depositionen?', 'When and how do I get the deposit back?', 'متى وكيف أسترد التأمين؟', 'کی و چطور ودیعه را پس می‌گیرم؟', 'Когда и как мне вернут залог?', 'Коли й як мені повернуть заставу?'),
    L6('Får jag folkbokföra mig här?', 'May I register my address here?', 'هل يمكنني تسجيل عنواني هنا (folkbokföring)؟', 'می‌توانم نشانی‌ام را اینجا ثبت کنم؟', 'Могу ли я здесь зарегистрироваться?', 'Чи можу я тут зареєструватися?'),
    L6('Kan vi gå igenom möbler och skick tillsammans och skriva en lista (besiktning)?', 'Can we go through the furniture and condition together and write a list?', 'هل يمكننا مراجعة الأثاث وحالة السكن معاً وكتابة قائمة؟', 'می‌توانیم با هم مبلمان و وضعیت خانه را بررسی کنیم و فهرست بنویسیم؟', 'Можем вместе осмотреть мебель и состояние и составить список?', 'Можемо разом оглянути меблі та стан і скласти список?'),
  ],
  job: [
    L6('Gäller kollektivavtal på arbetsplatsen?', 'Does a collective agreement apply at the workplace?', 'هل توجد اتفاقية جماعية (kollektivavtal) في مكان العمل؟', 'آیا در محل کار قرارداد جمعی هست؟', 'Есть ли на работе коллективный договор?', 'Чи діє на роботі колективний договір?'),
    L6('Hur många timmar i veckan ska jag arbeta, och vilka tider?', 'How many hours a week will I work, and at what times?', 'كم ساعة في الأسبوع سأعمل، وفي أي أوقات؟', 'هفته‌ای چند ساعت و در چه ساعاتی کار می‌کنم؟', 'Сколько часов в неделю и в какое время я буду работать?', 'Скільки годин на тиждень і в який час я працюватиму?'),
    L6('Hur betalas övertid och OB (kvällar och helger)?', 'How are overtime and unsocial hours (evenings, weekends) paid?', 'كيف يُدفع العمل الإضافي والعمل في المساء وعطلة نهاية الأسبوع (OB)؟', 'اضافه‌کاری و کار شب و آخر هفته (OB) چطور پرداخت می‌شود؟', 'Как оплачиваются сверхурочные и работа вечером и в выходные (OB)?', 'Як оплачуються понаднормові й робота ввечері та у вихідні (OB)?'),
    L6('Får jag lönespecifikation varje månad?', 'Will I get a payslip every month?', 'هل سأحصل على كشف راتب كل شهر؟', 'هر ماه فیش حقوقی می‌گیرم؟', 'Буду ли я получать расчётный листок каждый месяц?', 'Чи отримуватиму я розрахунковий лист щомісяця?'),
    L6('Betalar ni tjänstepension och försäkring?', 'Do you pay occupational pension and insurance?', 'هل تدفعون تقاعداً مهنياً (tjänstepension) وتأميناً؟', 'آیا بازنشستگی شغلی و بیمه پرداخت می‌کنید؟', 'Платите ли вы профессиональную пенсию и страховку?', 'Чи сплачуєте ви професійну пенсію та страховку?'),
  ],
};

const byLevel = (flags) => [...new Set(flags)].sort((a, b) => (FLAGS[a].level === 'stop' ? 0 : 1) - (FLAGS[b].level === 'stop' ? 0 : 1));

// ---------- reading a rental contract ----------
function readRental(text) {
  const f = flat(text);
  const found = {}, missing = [], flags = [];
  const grabAmt = (re) => { const m = f.match(re); return m ? money(m[1]) : null; };
  // rent: "Hyra: 8 500 kr per månad", "Hyran är 8500 kronor/månad", "månadshyra 8 500 kr"
  const rent = grabAmt(new RegExp(`(?:m[åa]nadshyra|hyran?(?: per m[åa]nad)?(?: uppg[åa]r till| [äa]r| blir)?)\\s*:?\\s*${AMT}`, 'i'));
  if (rent) found.rent = rent; else missing.push('r_rent');
  const first = grabAmt(new RegExp(`(?:f[öo]rstahandshyra|hyra enligt (?:f[öo]rstahands)?kontraktet|uthyrarens (?:egen )?hyra|hyran till hyresv[äa]rden|min hyra(?: till hyresv[äa]rden)?)\\s*:?\\s*(?:[äa]r\\s*)?${AMT}`, 'i'));
  if (first) found.firstRent = first;
  const dep = grabAmt(new RegExp(`deposition(?:en)?\\s*(?:p[åa]|om|:|[äa]r|uppg[åa]r till)?\\s*${AMT}`, 'i'));
  if (dep) found.deposit = dep;
  const per = f.match(/(?:fr(?:\.|[åa]n)?\s*o(?:\.|ch)?\s*m(?:ed)?\.?|fr[åa]n och med|fr[åa]n)\s*(\d{4}-\d{2}-\d{2}|\d{1,2} [a-zåäö]+ \d{4})\s*(?:(?:till och med|t(?:\.|ill)?\s*o(?:\.|ch)?\s*m(?:ed)?\.?|till|-)\s*(\d{4}-\d{2}-\d{2}|\d{1,2} [a-zåäö]+ \d{4}))?/i);
  if (per) found.period = per[2] ? `${per[1]} – ${per[2]}` : `${per[1]} –`;
  else if (/tills vidare/i.test(f)) found.period = 'tills vidare';
  else missing.push('r_period');
  const nm = f.match(/upps[äa]gningstid(?:en)?\s*(?:[äa]r|:)?\s*(\d{1,2}|en|ett|tv[åa]|tre|fyra|sex)\s*(dagar|dag|veckor|vecka|m[åa]nader|m[åa]nad)/i)
    || f.match(/(\d{1,2}|en|ett|tv[åa]|tre|fyra|sex)\s*(dagar|dag|veckor|vecka|m[åa]nader|m[åa]nad)s?\s*upps[äa]gningstid/i);
  const W = { en: 1, ett: 1, två: 2, tva: 2, tre: 3, fyra: 4, sex: 6 };
  let noticeMonths = null;
  if (nm) {
    const n = /^\d+$/.test(nm[1]) ? +nm[1] : W[nm[1].toLowerCase()];
    const u = nm[2].toLowerCase();
    noticeMonths = u.startsWith('dag') ? n / 30 : u.startsWith('veck') ? n / 4.3 : n;
    found.notice = `${nm[1]} ${nm[2]}`;
  } else if (/ingen upps[äa]gningstid|utan upps[äa]gningstid|omedelbar(?:t)? upps[äa]gning/i.test(f)) { noticeMonths = 0; found.notice = '0'; }
  else missing.push('r_notice');
  if (/m[öo]blerad|m[öo]blerat|fullt utrustad|inklusive m[öo]bler/i.test(f) && !/om[öo]blerad/i.test(f)) found.furnished = true;
  if (!/(?:ing[åa]r|inkluder|inklusive|ink\.?|exklusive|exkl\.?)[^.]{0,60}(?:el\b|elektricitet|v[äa]rme|vatten|internet|bredband|wifi)/i.test(f) && !/(?:el|v[äa]rme|internet|bredband)[^.]{0,30}(?:ing[åa]r|betalas)/i.test(f)) missing.push('r_included');
  if (!/(?:adress|bostaden|l[äa]genheten|fastigheten|bel[äa]gen)[^.]{0,40}\d{3}\s?\d{2}|gatan \d|v[äa]gen \d|gr[äa]nd \d|\b[A-ZÅÄÖ][a-zåäö]+(?:gatan|v[äa]gen|gr[äa]nd|backen|torget|all[ée]n|stigen|plan) \d/.test(text)) missing.push('r_address');
  const hyresratt = /hyresr[äa]tt|f[öo]rstahandshyresg[äa]st|f[öo]rstahandskontrakt|hyresv[äa]rden/i.test(f);
  const bostadsratt = /bostadsr[äa]tt|bostadsr[äa]ttsf[öo]rening|brf\b/i.test(f);
  const consent = /samtycke|godk[äa]nn(?:ande|t|s)|tillst[åa]nd|medgivande|beviljat/i.test(f) && /hyresv[äa]rd|f[öo]rening|styrelse|hyresn[äa]mnd/i.test(f);
  if ((hyresratt || bostadsratt) && !consent) { missing.push('r_consent'); flags.push('r_noconsent'); }
  // warnings
  if (/nyckelpengar|ersättning för (?:kontraktet|lägenheten|överlåtelse)|betala för kontraktet|köpa kontrakt|svartkontrakt|avgift för (?:att få )?kontraktet/i.test(f)) flags.unshift('r_buy');
  if (/kontant|i handen|cash/i.test(f) && /hyr|deposition/i.test(f)) flags.push('r_cash');
  if (/(?:inte|ej|icke) (?:f[åa]r |till[åa]tet att )?folkbokf[öo]ra|folkbokf[öo]ring (?:[äa]r )?(?:inte|ej) till[åa]ten|f[åa]r (?:inte|ej) skriva sig/i.test(f)) flags.unshift('r_folkbok');
  if (first && rent && rent > Math.round(first * 1.15) + 1 && hyresratt) flags.push('r_highrent');
  if (noticeMonths != null && noticeMonths < 2.9 && !/tidsbest[äa]md|f[öo]r viss tid|upph[öo]r utan upps[äa]gning/i.test(f)) flags.push('r_shortnotice');
  if (dep && rent && dep >= rent * 2) flags.push('r_bigdeposit');
  if (/(?:uthyraren|hyresv[äa]rden|jag) (?:har r[äa]tt att |f[åa]r )?(?:n[äa]r som helst |utan f[öo]rvarning )?(?:g[åa] in|tilltr[äa]de)[^.]{0,40}(?:n[äa]r som helst|utan f[öo]rvarning|utan att meddela)/i.test(f)) flags.push('r_landlordenter');
  return { kind: 'rental', found, missing, flags: byLevel(flags), law: bostadsratt || /villa|hus\b|egen bostad|privatperson/i.test(f) ? 'private' : hyresratt ? 'jb12' : 'unknown' };
}

// ---------- reading an employment contract ----------
function readJob(text) {
  const f = flat(text);
  const found = {}, missing = [], flags = [];
  const form = f.match(/tills vidare|tillsvidare|provanst[äa]llning|s[äa]rskild visstidsanst[äa]llning|allm[äa]n visstidsanst[äa]llning|visstidsanst[äa]llning|vikariat|s[äa]songsanst[äa]llning|timanst[äa]llning|behovsanst[äa]llning|tidsbegr[äa]nsad anst[äa]llning/i);
  if (form) found.form = form[0]; else missing.push('j_form');
  const start = f.match(/(?:tilltr[äa]de(?:sdag)?|anst[äa]llningen (?:b[öo]rjar|p[åa]b[öo]rjas|g[äa]ller fr[åa]n och med)|fr[åa]n och med|f[öo]rsta arbetsdag(?:en)?|startdatum)\s*:?\s*(\d{4}-\d{2}-\d{2}|\d{1,2} [a-zåäö]+ \d{4})/i);
  if (start) found.start = start[1]; else missing.push('j_start');
  const pay = f.match(new RegExp(`(?:m[åa]nadsl[öo]n|timl[öo]n|l[öo]n(?:en)?)(?: per (?:m[åa]nad|timme))?(?: [äa]r| uppg[åa]r till| utg[åa]r med)?\\s*:?\\s*${PAYAMT}(?:\\s*(?:per|/|i)\\s*(m[åa]nad|timme|tim|h))?`, 'i'));
  if (pay) found.pay = `${pay[1]} kr${pay[2] ? ' / ' + pay[2] : ''}`; else missing.push('j_pay');
  const hrs = f.match(/(\d{1,2}(?:[,.]\d)?)\s*(?:timmar|tim|h)\s*(?:per|i|\/)\s*vecka|heltid|deltid\s*(?:\d{1,3}\s*%)?|(\d{1,3})\s*%\s*(?:av heltid|tj[äa]nstg[öo]ringsgrad)|arbetstid(?:en)?\s*(?:[äa]r|:)\s*[^.]{3,40}/i);
  if (hrs) found.hours = hrs[0].slice(0, 50); else missing.push('j_hours');
  if (!/arbetsplats|placering|placeringsort|tj[äa]nstg[öo]ringsort|arbetsort|arbetet utf[öo]rs/i.test(f)) missing.push('j_place');
  if (!/arbetsuppgifter|befattning|titel|tj[äa]nst som|anst[äa]lls som|yrke|roll(?:en)? som/i.test(f)) missing.push('j_tasks');
  const sem = f.match(/(\d{2})\s*(?:semesterdagar|dagars semester|dagar semester|dagar betald semester)|semester(?:dagar)?\s*:?\s*(\d{2})\s*dagar/i);
  if (sem) found.holiday = `${sem[1] || sem[2]}`; else if (/semesterlagen|semester enligt (?:lag|kollektivavtal)/i.test(f)) found.holiday = 'law'; else if (!/semester/i.test(f)) missing.push('j_holiday');
  const nm = f.match(/upps[äa]gningstid(?:en)?\s*(?:[äa]r|:|uppg[åa]r till)?\s*(\d{1,2}|en|ett|tv[åa]|tre)\s*(dagar|dag|veckor|vecka|m[åa]nader|m[åa]nad)/i);
  const W = { en: 1, ett: 1, två: 2, tva: 2, tre: 3 };
  let noticeMonths = null;
  if (nm) { const n = /^\d+$/.test(nm[1]) ? +nm[1] : W[nm[1].toLowerCase()]; const u = nm[2].toLowerCase(); noticeMonths = u.startsWith('dag') ? n / 30 : u.startsWith('veck') ? n / 4.3 : n; found.notice = `${nm[1]} ${nm[2]}`; }
  else if (/ingen upps[äa]gningstid|utan upps[äa]gningstid/i.test(f)) { noticeMonths = 0; found.notice = '0'; }
  else if (!/upps[äa]gningstid/i.test(f) && !/tidsbegr[äa]nsad|visstid|vikariat|s[äa]song/i.test(f)) missing.push('j_notice');
  const cba = /kollektivavtal/i.test(f);
  if (cba) found.cba = /(?:inget|ej|inte|saknar) kollektivavtal|kollektivavtal saknas|omfattas (?:inte|ej) av kollektivavtal/i.test(f) ? 'no' : 'yes';
  else missing.push('j_cba');
  const prob = f.match(/provanst[äa]llning(?:en)?[^.]{0,40}?(\d{1,2})\s*m[åa]nader|pr[öo]votid(?:en)?[^.]{0,30}?(\d{1,2})\s*m[åa]nader/i);
  if (prob) { found.probation = `${prob[1] || prob[2]}`; if (+(prob[1] || prob[2]) > 6) flags.push('j_longprobation'); }
  // warnings
  if (/utan l[öo]n|obetald(?:a)? (?:prov|introduktion|praktik|arbete)|provjobba(?:r)? (?:gratis|utan)|gratis provdag|ingen ers[äa]ttning (?:utg[åa]r )?f[öo]r (?:prov|introduktion)/i.test(f)) flags.unshift('j_unpaid');
  if (/(?:l[öo]n(?:en)?|ers[äa]ttning(?:en)?)[^.]{0,40}kontant|kontant(?:a)? (?:l[öo]n|betalning)/i.test(f)) flags.push('j_cash');
  if (/f-skatt|fakturera|faktura(?:n)? till|ansvarar (?:sj[äa]lv )?f[öo]r (?:sin(?:a)? )?(?:egen )?(?:skatt|sociala avgifter)|egen f[öo]retagare|uppdragstagare/i.test(f)) flags.unshift('j_selfemployed');
  if (noticeMonths != null && noticeMonths < 0.95 && !/provanst[äa]llning/i.test(f.slice(0, 200))) flags.push('j_shortnotice');
  if (sem && sem[1] && +(sem[1] || sem[2]) < 25) flags.push('j_fewholiday');
  if (sem && sem[2] && +sem[2] < 25) flags.push('j_fewholiday');
  if (/avdrag (?:p[åa]|fr[åa]n) l[öo]nen|dra(?:s)? av (?:p[åa]|fr[åa]n) l[öo]nen|ers[äa]tta (?:skador|f[öo]rluster)|l[öo]neavdrag vid/i.test(f)) flags.push('j_deduct');
  if (/[öo]vertid(?:s(?:ers[äa]ttning)?)? (?:[äa]r )?(?:inkluderad|ing[åa]r)|ing[åa]r i (?:m[åa]nads)?l[öo]nen[^.]{0,20}[öo]vertid|[öo]vertid ers[äa]tts (?:inte|ej)/i.test(f)) flags.push('j_overtime');
  return { kind: 'job', found, missing, flags: byLevel(flags) };
}

/** Check a contract. Returns null if the text is not a rental or employment contract. */
export function readContract(text, kind) {
  if (kind === 'rental' || (!kind && isRentalContract(text))) return readRental(text);
  if (kind === 'job' || (!kind && isJobContract(text))) return readJob(text);
  return null;
}
