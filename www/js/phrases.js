// Sentences that authorities write again and again, explained in plain language.
// Built from real templates (Eskilstuna and Västerås: ekonomiskt bistånd, kallelse, förskola) and common
// phrases in letters from Försäkringskassan, Kronofogden and others.
// kind: reason (why the decision), consequence (what happens if…), duty, right, action, info.
// scope 'bistand': only in letters about financial assistance (the words are too common elsewhere).
// fa, ru and uk wait for review by a native speaker.

const BISTAND = /ekonomiskt bist[åa]nd|f[öo]rs[öo]rjningsst[öo]d|socialtj[äa]nstlagen|riksnorm/i;

export const PHRASES = [
  // ---------- why the decision (financial assistance) ----------
  {
    id: 'normoverskott', kind: 'reason', scope: 'bistand', re: /norm[öo]verskott|tillr[äa]ckliga tillg[åa]ngar till sin f[öo]rs[öo]rjning/i,
    sv: 'Dina (hushållets) inkomster är högre än vad du behöver enligt normen. Därför får du inget försörjningsstöd.',
    en: 'Your (household’s) income is higher than what you need according to the norm. That is why you get no financial support.',
    ar: 'دخلك (أو دخل أسرتك) أعلى مما تحتاجه حسب المبلغ المحدد (النورم). لذلك لا تحصل على مساعدة مالية.',
    fa: 'درآمد شما (یا خانوادهٔ شما) بیشتر از چیزی است که طبق معیار (نُرم) لازم دارید. به همین دلیل کمک مالی نمی‌گیرید.',
    ru: 'Ваш доход (доход семьи) выше, чем нужно по норме. Поэтому вы не получаете пособие.',
    uk: 'Ваш дохід (дохід родини) вищий, ніж потрібно за нормою. Тому ви не отримуєте допомогу.',
    act: {
      sv: 'Kontrollera normberäkningen. Är en inkomst eller kostnad fel, kontakta din handläggare eller överklaga.',
      en: 'Check the calculation (normberäkning). If an income or cost is wrong, contact your case worker or appeal.',
      ar: 'راجع الحساب المرفق (normberäkning). إذا كان دخل أو مصروف مكتوباً خطأ، اتصل بالموظف المسؤول أو قدّم طعناً.',
      fa: 'محاسبه (normberäkning) را بررسی کنید. اگر درآمد یا هزینه‌ای اشتباه است، با مسئول پرونده تماس بگیرید یا اعتراض کنید.',
      ru: 'Проверьте расчёт (normberäkning). Если доход или расход указан неверно, свяжитесь с handläggare или обжалуйте.',
      uk: 'Перевірте розрахунок (normberäkning). Якщо дохід чи витрату вказано неправильно, зверніться до handläggare або оскаржте.',
    },
  },
  {
    id: 'normunderskott', kind: 'reason', scope: 'bistand', re: /normunderskott/i,
    sv: 'Dina inkomster räcker inte till det du behöver enligt normen. Skillnaden betalas ut som försörjningsstöd.',
    en: 'Your income is not enough for what you need according to the norm. The difference is paid to you as financial support.',
    ar: 'دخلك لا يكفي لما تحتاجه حسب النورم. الفرق يُدفع لك كمساعدة مالية.',
    fa: 'درآمد شما برای آنچه طبق نُرم لازم دارید کافی نیست. تفاوت آن به‌عنوان کمک مالی پرداخت می‌شود.',
    ru: 'Вашего дохода не хватает на то, что нужно по норме. Разница выплачивается вам как пособие.',
    uk: 'Вашого доходу не вистачає на те, що потрібно за нормою. Різниця виплачується вам як допомога.',
  },
  {
    // Not when the reason is studies: students are "not at the labour market's disposal" by definition.
    id: 'arbetsmarknad', kind: 'reason', scope: 'bistand', except: ['studerande'], re: /inte st[åa]r till arbetsmarknadens f[öo]rfogande|inte (har )?medverkat i sin planering/i,
    sv: 'Kommunen bedömer att du inte står till arbetsmarknadens förfogande, till exempel att du inte söker jobb aktivt eller inte följer din planering. Den som kan arbeta måste göra det för att få stöd.',
    en: 'The municipality judges that you are not available for work, for example that you are not actively looking for a job or not following your plan. If you can work, you must do so to get support.',
    ar: 'ترى البلدية أنك غير متاح لسوق العمل، مثلاً لأنك لا تبحث عن عمل بنشاط أو لا تلتزم بخطتك. من يستطيع العمل يجب أن يفعل ذلك ليحصل على المساعدة.',
    fa: 'شهرداری ارزیابی کرده که شما در دسترس بازار کار نیستید، مثلاً فعالانه دنبال کار نمی‌گردید یا برنامه‌تان را دنبال نمی‌کنید. کسی که می‌تواند کار کند، برای گرفتن کمک باید این کار را بکند.',
    ru: 'Коммуна считает, что вы недоступны для рынка труда, например не ищете работу активно или не выполняете свой план. Кто может работать, должен это делать, чтобы получать помощь.',
    uk: 'Комуна вважає, що ви недоступні для ринку праці, наприклад не шукаєте роботу активно або не виконуєте свій план. Хто може працювати, мусить це робити, щоб отримувати допомогу.',
    act: {
      sv: 'Var inskriven på Arbetsförmedlingen och följ din plan. Är du sjuk: lämna ett läkarintyg.',
      en: 'Be registered at Arbetsförmedlingen and follow your plan. If you are ill, hand in a doctor’s certificate.',
      ar: 'سجّل نفسك في Arbetsförmedlingen والتزم بخطتك. إذا كنت مريضاً، قدّم شهادة طبية.',
      fa: 'در Arbetsförmedlingen ثبت‌نام کنید و برنامه‌تان را دنبال کنید. اگر بیمار هستید، گواهی پزشکی بدهید.',
      ru: 'Зарегистрируйтесь в Arbetsförmedlingen и выполняйте план. Если вы больны, сдайте справку от врача.',
      uk: 'Зареєструйтеся в Arbetsförmedlingen і виконуйте план. Якщо ви хворі, здайте довідку від лікаря.',
    },
  },
  {
    id: 'ejmedverkat', kind: 'reason', scope: 'bistand', re: /inte medverkat (till|i) (utredningens|utredningen)|r[äa]tt till bist[åa]nd (inte )?kunnat bed[öo]mas/i,
    sv: 'Du har inte gjort det som behövdes för att utredningen skulle bli klar, till exempel lämnat begärda papper eller kommit på möten. Därför kunde kommunen inte bedöma din rätt till stöd.',
    en: 'You did not do what was needed to finish the investigation, for example hand in the requested papers or come to meetings. So the municipality could not judge your right to support.',
    ar: 'لم تقم بما كان مطلوباً لإكمال دراسة طلبك، مثل تقديم الأوراق المطلوبة أو حضور المواعيد. لذلك لم تستطع البلدية تقييم حقك في المساعدة.',
    fa: 'کارهای لازم برای تکمیل بررسی را انجام نداده‌اید، مثلاً مدارک خواسته‌شده را نداده‌اید یا به جلسه‌ها نرفته‌اید. برای همین شهرداری نتوانست حق شما را بررسی کند.',
    ru: 'Вы не сделали того, что было нужно для завершения проверки, например не сдали документы или не пришли на встречи. Поэтому коммуна не смогла оценить ваше право на помощь.',
    uk: 'Ви не зробили того, що було потрібно для завершення перевірки, наприклад не здали документи або не прийшли на зустрічі. Тому комуна не змогла оцінити ваше право на допомогу.',
    act: {
      sv: 'Fråga din handläggare vad som saknas, lämna in det och ansök igen.',
      en: 'Ask your case worker what is missing, hand it in and apply again.',
      ar: 'اسأل الموظف المسؤول ما الناقص، قدّمه، ثم قدّم الطلب من جديد.',
      fa: 'از مسئول پرونده بپرسید چه چیزی کم است، آن را تحویل دهید و دوباره درخواست کنید.',
      ru: 'Спросите handläggare, чего не хватает, сдайте это и подайте заявление снова.',
      uk: 'Запитайте handläggare, чого бракує, здайте це й подайте заяву знову.',
    },
  },
  {
    id: 'avbojt', kind: 'reason', scope: 'bistand', re: /avb[öo]jt\s*\/?\s*uteblivit|uteblivit fr[åa]n (den )?anvisad(e)? aktivitet|avb[öo]jt (den )?anvisad(e)? aktivitet/i,
    sv: 'Du har tackat nej till, eller inte kommit till, en aktivitet som du blivit anvisad, utan ett godtagbart skäl.',
    en: 'You said no to, or did not come to, an activity you were assigned, without an acceptable reason.',
    ar: 'رفضت نشاطاً طُلب منك، أو لم تحضره، بدون سبب مقبول.',
    fa: 'فعالیتی را که به شما معرفی شده بود رد کرده‌اید یا به آن نرفته‌اید، بدون دلیل قابل قبول.',
    ru: 'Вы отказались от назначенной деятельности или не пришли на неё без уважительной причины.',
    uk: 'Ви відмовилися від призначеної діяльності або не прийшли на неї без поважної причини.',
    act: {
      sv: 'Hade du ett skäl, till exempel sjukdom eller barn som var sjuka? Berätta det för din handläggare och överklaga inom tre veckor.',
      en: 'Did you have a reason, for example illness or sick children? Tell your case worker and appeal within three weeks.',
      ar: 'هل كان لديك سبب، مثل المرض أو مرض أطفالك؟ أخبر الموظف المسؤول وقدّم طعناً خلال ثلاثة أسابيع.',
      fa: 'دلیلی داشتید، مثلاً بیماری یا بیماری فرزندان؟ به مسئول پرونده بگویید و ظرف سه هفته اعتراض کنید.',
      ru: 'Была причина, например болезнь или болезнь детей? Сообщите handläggare и обжалуйте в течение трёх недель.',
      uk: 'Була причина, наприклад хвороба чи хвороба дітей? Повідомте handläggare й оскаржте протягом трьох тижнів.',
    },
  },
  {
    id: 'riksnormdagar', kind: 'consequence', scope: 'bistand', re: /avsl[åa] del av riksnorm(en)? motsvarande/i,
    sv: 'En del av ditt stöd (riksnormen) dras av för ett antal dagar. Det är följden av att du inte deltagit i aktiviteten.',
    en: 'Part of your support (the riksnorm) is taken away for a number of days. This is the result of not taking part in the activity.',
    ar: 'يُخصم جزء من مساعدتك (riksnorm) لعدد من الأيام. هذا نتيجة عدم مشاركتك في النشاط.',
    fa: 'بخشی از کمک شما (riksnorm) برای چند روز کم می‌شود. این نتیجهٔ شرکت نکردن در فعالیت است.',
    ru: 'Часть вашего пособия (riksnorm) снимается на несколько дней. Это следствие того, что вы не участвовали в деятельности.',
    uk: 'Частину вашої допомоги (riksnorm) знімають на кілька днів. Це наслідок того, що ви не брали участі в діяльності.',
  },
  {
    id: 'lakarvard', kind: 'reason', scope: 'bistand', re: /l[äa]karv[åa]rd[^.]{0,80}h[öo]gkostnadsskydd|h[öo]gkostnadsskydd[^.]{0,80}l[äa]karv[åa]rd|l[äa]karbes[öo]k eller behandling godk[äa]nns/i,
    sv: 'Vård betalas oftast bara om den ingår i högkostnadsskyddet. Du kan få vården via regionen till lägre kostnad, om det inte var akut.',
    en: 'Health care is usually paid only if it is covered by the high-cost protection (högkostnadsskydd). You can get the care through the region at a lower cost, unless it was urgent.',
    ar: 'تُدفع تكاليف العلاج عادةً فقط إذا كان داخلاً في الحد الأقصى للتكاليف (högkostnadsskydd). يمكنك الحصول على العلاج من خلال الإقليم (Region) بتكلفة أقل، إلا إذا كانت الحالة طارئة.',
    fa: 'هزینهٔ درمان معمولاً فقط وقتی پرداخت می‌شود که در سقف هزینه (högkostnadsskydd) باشد. می‌توانید درمان را از طریق استان (Region) با هزینهٔ کمتر بگیرید، مگر اینکه فوری بوده باشد.',
    ru: 'Лечение обычно оплачивается, только если оно входит в защиту от высоких расходов (högkostnadsskydd). Лечение можно получить через регион дешевле, если случай не был срочным.',
    uk: 'Лікування зазвичай оплачують, лише якщо воно входить у захист від високих витрат (högkostnadsskydd). Лікування можна отримати через регіон дешевше, якщо випадок не був терміновим.',
    act: {
      sv: 'Var det akut? Visa det med papper från vården och överklaga. Annars: boka vård via 1177.',
      en: 'Was it urgent? Show it with papers from the clinic and appeal. Otherwise, book care through 1177.',
      ar: 'هل كانت الحالة طارئة؟ أثبت ذلك بأوراق من العيادة وقدّم طعناً. وإلا احجز العلاج عن طريق 1177.',
      fa: 'فوری بود؟ با مدارک درمانی نشان دهید و اعتراض کنید. وگرنه از طریق 1177 وقت بگیرید.',
      ru: 'Было срочно? Подтвердите бумагами из клиники и обжалуйте. Иначе запишитесь через 1177.',
      uk: 'Було терміново? Підтвердьте папірцями з клініки й оскаржте. Інакше запишіться через 1177.',
    },
  },
  {
    id: 'lakemedel', kind: 'reason', scope: 'bistand', re: /l[äa]kemedel[^.]{0,40}(utanf[öo]r|inte ing[åa]r i|utom f[öo]rm[åa]n)|l[äa]kemedel utom f[öo]rm[åa]n/i,
    sv: 'Medicin som inte ingår i högkostnadsskyddet betalas som regel inte. Undantag finns om läkaren visar att just den medicinen behövs och inte kan bytas.',
    en: 'Medicine outside the high-cost protection is normally not paid. An exception is possible if a doctor shows that exactly this medicine is needed and cannot be replaced.',
    ar: 'الدواء الذي لا يدخل في الحد الأقصى للتكاليف لا يُدفع عادةً. يوجد استثناء إذا أثبت الطبيب أن هذا الدواء بالذات ضروري ولا يمكن استبداله.',
    fa: 'دارویی که در سقف هزینه نیست معمولاً پرداخت نمی‌شود. اگر پزشک نشان دهد همین دارو لازم است و جایگزین ندارد، استثنا ممکن است.',
    ru: 'Лекарства вне защиты от высоких расходов обычно не оплачиваются. Исключение возможно, если врач подтвердит, что нужно именно это лекарство и его нельзя заменить.',
    uk: 'Ліки поза захистом від високих витрат зазвичай не оплачують. Виняток можливий, якщо лікар підтвердить, що потрібні саме ці ліки і їх не можна замінити.',
    act: {
      sv: 'Be läkaren om ett intyg eller en medicin som ingår i högkostnadsskyddet.',
      en: 'Ask the doctor for a certificate, or for a medicine that is covered by the high-cost protection.',
      ar: 'اطلب من الطبيب شهادة، أو دواءً يدخل في الحد الأقصى للتكاليف.',
      fa: 'از پزشک گواهی بخواهید، یا دارویی که در سقف هزینه است.',
      ru: 'Попросите у врача справку или лекарство, которое входит в защиту от высоких расходов.',
      uk: 'Попросіть у лікаря довідку або ліки, що входять у захист від високих витрат.',
    },
  },
  {
    id: 'studerande', kind: 'reason', scope: 'bistand', re: /vuxenstuderande inte st[åa]r|studiemedelssystemet/i,
    sv: 'Vuxna som studerar får som regel inte försörjningsstöd. Studier betalas med studiemedel från CSN eller aktivitetsstöd från Arbetsförmedlingen.',
    en: 'Adults who study normally do not get financial support. Studies are paid with student finance from CSN or activity support from Arbetsförmedlingen.',
    ar: 'البالغون الذين يدرسون لا يحصلون عادةً على المساعدة المالية. الدراسة تُموَّل بالدعم الدراسي من CSN أو بدعم النشاط من Arbetsförmedlingen.',
    fa: 'بزرگسالانی که درس می‌خوانند معمولاً کمک مالی نمی‌گیرند. هزینهٔ تحصیل با کمک تحصیلی CSN یا کمک فعالیت از Arbetsförmedlingen پرداخت می‌شود.',
    ru: 'Взрослые, которые учатся, обычно не получают пособие. Учёба оплачивается учебной помощью CSN или пособием от Arbetsförmedlingen.',
    uk: 'Дорослі, які навчаються, зазвичай не отримують допомогу. Навчання оплачується студентською допомогою CSN або допомогою від Arbetsförmedlingen.',
    act: {
      sv: 'Ansök om studiemedel hos CSN, eller fråga Arbetsförmedlingen om aktivitetsstöd.',
      en: 'Apply for student finance at CSN, or ask Arbetsförmedlingen about activity support.',
      ar: 'قدّم على الدعم الدراسي في CSN، أو اسأل Arbetsförmedlingen عن دعم النشاط (aktivitetsstöd).',
      fa: 'برای کمک تحصیلی از CSN درخواست دهید، یا از Arbetsförmedlingen دربارهٔ aktivitetsstöd بپرسید.',
      ru: 'Подайте на учебную помощь в CSN или спросите в Arbetsförmedlingen о aktivitetsstöd.',
      uk: 'Подайте на студентську допомогу в CSN або запитайте в Arbetsförmedlingen про aktivitetsstöd.',
    },
  },
  {
    id: 'underlag', kind: 'reason', scope: 'bistand', re: /underlag (p[åa] kostnaden )?saknas|g[åa]r (d[äa]rf[öo]r )?inte att utreda r[äa]tten/i,
    sv: 'Ett papper som visar kostnaden saknas, till exempel ett kvitto eller en faktura. Därför kunde kommunen inte pröva om du har rätt till pengar för den.',
    en: 'A paper that shows the cost is missing, for example a receipt or an invoice. So the municipality could not check if you have the right to money for it.',
    ar: 'تنقص ورقة تثبت التكلفة، مثل إيصال أو فاتورة. لذلك لم تستطع البلدية التحقق من حقك في المال لها.',
    fa: 'مدرکی که هزینه را نشان دهد کم است، مثلاً رسید یا فاکتور. برای همین شهرداری نتوانست بررسی کند که حق آن پول را دارید یا نه.',
    ru: 'Не хватает документа о расходе, например чека или счёта. Поэтому коммуна не смогла проверить ваше право на эти деньги.',
    uk: 'Бракує документа про витрату, наприклад чека чи рахунку. Тому комуна не змогла перевірити ваше право на ці гроші.',
    act: {
      sv: 'Skicka in kvittot eller fakturan och ansök igen.',
      en: 'Send in the receipt or invoice and apply again.',
      ar: 'أرسل الإيصال أو الفاتورة وقدّم الطلب من جديد.',
      fa: 'رسید یا فاکتور را بفرستید و دوباره درخواست کنید.',
      ru: 'Пришлите чек или счёт и подайте заявление снова.',
      uk: 'Надішліть чек або рахунок і подайте заяву знову.',
    },
  },
  {
    id: 'ingarnorm', kind: 'reason', scope: 'bistand', re: /ing[åa]r i riksnorm(en)?|ing[åa]r i normen/i,
    sv: 'Kostnaden ingår redan i riksnormen, det belopp du får varje månad för vanliga utgifter. Därför får du inga extra pengar för den.',
    en: 'The cost is already included in the riksnorm, the amount you get every month for normal expenses. So you get no extra money for it.',
    ar: 'التكلفة داخلة أصلاً في riksnorm، أي المبلغ الذي تحصل عليه كل شهر للمصاريف العادية. لذلك لا تحصل على مال إضافي لها.',
    fa: 'این هزینه از قبل در riksnorm هست، یعنی مبلغی که هر ماه برای هزینه‌های معمول می‌گیرید. پس پول اضافه برایش نمی‌گیرید.',
    ru: 'Этот расход уже входит в riksnorm — сумму, которую вы получаете каждый месяц на обычные расходы. Поэтому денег сверху не дают.',
    uk: 'Ця витрата вже входить у riksnorm — суму, яку ви отримуєте щомісяця на звичайні витрати. Тому грошей понад це не дають.',
  },
  {
    id: 'skulder', kind: 'info', scope: 'bistand', re: /bist[åa]nd f[öo]r att betala skulder|inte f[åa] ekonomiskt bist[åa]nd f[öo]r att betala skulder/i,
    sv: 'Du kan i regel inte få bistånd för att betala skulder, förseningsavgifter eller inkassoavgifter.',
    en: 'You normally cannot get assistance to pay debts, late fees or debt collection fees.',
    ar: 'لا يمكنك عادةً الحصول على مساعدة لدفع الديون أو رسوم التأخير أو رسوم التحصيل.',
    fa: 'معمولاً نمی‌توانید برای پرداخت بدهی، جریمهٔ دیرکرد یا هزینهٔ وصول طلب کمک بگیرید.',
    ru: 'Обычно нельзя получить помощь на оплату долгов, пеней или сборов за взыскание.',
    uk: 'Зазвичай не можна отримати допомогу на сплату боргів, пені чи зборів за стягнення.',
  },
  {
    id: 'barnperspektiv', kind: 'info', scope: 'bistand', re: /barnperspektiv/i,
    sv: 'Kommunen ska skriva hur dina barns behov har vägts in i beslutet. Läs den delen. Tycker du att barnens behov inte tagits med kan du skriva det i en överklagan.',
    en: 'The municipality must write how your children’s needs were considered in the decision. Read that part. If you think the children’s needs were left out, you can say so in an appeal.',
    ar: 'يجب أن تكتب البلدية كيف أخذت احتياجات أطفالك في الاعتبار في القرار. اقرأ هذا الجزء. إذا رأيت أن احتياجاتهم لم تؤخذ في الاعتبار، يمكنك كتابة ذلك في الطعن.',
    fa: 'شهرداری باید بنویسد نیازهای فرزندان شما چطور در تصمیم در نظر گرفته شده. آن بخش را بخوانید. اگر فکر می‌کنید نیازهای آن‌ها در نظر گرفته نشده، می‌توانید در اعتراض بنویسید.',
    ru: 'Коммуна должна написать, как учтены потребности ваших детей. Прочитайте эту часть. Если считаете, что их не учли, напишите это в обжаловании.',
    uk: 'Комуна має написати, як враховано потреби ваших дітей. Прочитайте цю частину. Якщо вважаєте, що їх не врахували, напишіть це в оскарженні.',
  },
  {
    id: 'akt4a', kind: 'info', scope: 'bistand', re: /aktivitetskrav/i,
    sv: 'Aktivitetskravet: har du fått ekonomiskt bistånd tre månader i rad ska du delta i aktiviteter, upp till 40 timmar i veckan. Deltar du inte kan stödet minska eller nekas.',
    en: 'The activity requirement: if you have received financial assistance three months in a row, you must take part in activities, up to 40 hours a week. If you do not take part, the support can be reduced or refused.',
    ar: 'شرط النشاط: إذا حصلت على المساعدة المالية ثلاثة أشهر متتالية، يجب أن تشارك في أنشطة حتى 40 ساعة في الأسبوع. إذا لم تشارك قد تقل المساعدة أو تُرفض.',
    fa: 'الزام فعالیت: اگر سه ماه پشت سر هم کمک مالی گرفته‌اید، باید تا ۴۰ ساعت در هفته در فعالیت‌ها شرکت کنید. اگر شرکت نکنید، کمک ممکن است کم یا رد شود.',
    ru: 'Требование активности: если вы получаете помощь три месяца подряд, нужно участвовать в деятельности до 40 часов в неделю. Если не участвовать, помощь могут уменьшить или отказать.',
    uk: 'Вимога активності: якщо ви отримуєте допомогу три місяці поспіль, потрібно брати участь у діяльності до 40 годин на тиждень. Якщо не брати участі, допомогу можуть зменшити або відмовити.',
  },
  {
    id: 'aktundantag', kind: 'reason', scope: 'bistand', re: /inte omfattas av aktivitetskravet/i,
    sv: 'Just nu behöver du inte delta i aktiviteter, till exempel för att du hör till en undantagsgrupp. Det kan bedömas igen om du fortsätter att behöva stöd.',
    en: 'Right now you do not have to take part in activities, for example because you belong to an exception group. This can be assessed again if you keep needing support.',
    ar: 'حالياً لا تحتاج للمشاركة في أنشطة، مثلاً لأنك ضمن فئة مستثناة. قد يُعاد التقييم إذا استمرت حاجتك للمساعدة.',
    fa: 'فعلاً لازم نیست در فعالیت‌ها شرکت کنید، مثلاً چون جزو گروه مستثنا هستید. اگر همچنان کمک لازم داشته باشید، ممکن است دوباره بررسی شود.',
    ru: 'Сейчас участвовать в деятельности не нужно, например потому что вы относитесь к группе исключений. Это могут пересмотреть, если помощь будет нужна дальше.',
    uk: 'Зараз брати участь у діяльності не потрібно, наприклад бо ви належите до групи винятків. Це можуть переглянути, якщо допомога буде потрібна далі.',
  },
  {
    id: 'tillgangar', kind: 'duty', scope: 'bistand', re: /realiserbara tillg[åa]ngar/i,
    sv: 'Du måste först använda det du äger. Saker med värde, till exempel bil, smycken eller hus (även utomlands), ska säljas innan du kan få stöd.',
    en: 'You must first use what you own. Things of value, for example a car, jewellery or a house (also abroad), must be sold before you can get support.',
    ar: 'يجب أن تستخدم أولاً ما تملكه. الأشياء ذات القيمة، مثل السيارة أو المجوهرات أو البيت (حتى خارج السويد)، يجب بيعها قبل أن تحصل على المساعدة.',
    fa: 'اول باید از دارایی خودتان استفاده کنید. چیزهای باارزش، مثل ماشین، جواهر یا خانه (حتی خارج از کشور)، باید قبل از گرفتن کمک فروخته شوند.',
    ru: 'Сначала нужно использовать то, что у вас есть. Ценные вещи, например машину, украшения или дом (и за границей), нужно продать, прежде чем получать помощь.',
    uk: 'Спершу потрібно використати те, що у вас є. Цінні речі, наприклад авто, прикраси чи будинок (і за кордоном), треба продати, перш ніж отримувати допомогу.',
  },
  {
    id: 'forandringar', kind: 'duty', scope: 'bistand', re: /meddela (eventuella )?f[öo]r[äa]ndringar|skyldighet att meddela f[öo]r[äa]ndringar/i,
    sv: 'Du måste berätta för kommunen varje gång något ändras i din familj, ditt boende, ditt arbete eller din ekonomi.',
    en: 'You must tell the municipality every time something changes in your family, housing, work or money.',
    ar: 'يجب أن تُبلغ البلدية كل مرة يتغير فيها شيء في عائلتك أو سكنك أو عملك أو وضعك المالي.',
    fa: 'هر بار که چیزی در خانواده، مسکن، کار یا وضع مالی شما تغییر کند، باید به شهرداری بگویید.',
    ru: 'Нужно сообщать коммуне каждый раз, когда меняется что-то в семье, жилье, работе или деньгах.',
    uk: 'Потрібно повідомляти комуну щоразу, коли змінюється щось у родині, житлі, роботі чи грошах.',
  },
  {
    id: 'bidragsbrott', kind: 'consequence', scope: 'bistand', re: /bidragsbrott|[åa]terbetalningsskyldig/i,
    sv: 'Lämnar du fel uppgifter, eller berättar inte om ändringar, kan du behöva betala tillbaka pengarna och bli anmäld till polisen.',
    en: 'If you give wrong information, or do not report changes, you may have to pay the money back and be reported to the police.',
    ar: 'إذا قدّمت معلومات خاطئة أو لم تُبلغ عن التغييرات، قد يُطلب منك إرجاع المال وقد يُبلَّغ عنك للشرطة.',
    fa: 'اگر اطلاعات نادرست بدهید یا تغییرات را اطلاع ندهید، ممکن است مجبور شوید پول را برگردانید و به پلیس گزارش شوید.',
    ru: 'Если дать неверные сведения или не сообщить об изменениях, придётся вернуть деньги и вас могут заявить в полицию.',
    uk: 'Якщо дати неправдиві відомості або не повідомити про зміни, доведеться повернути гроші, і на вас можуть заявити в поліцію.',
  },
  {
    id: 'kontroller', kind: 'info', scope: 'bistand', re: /regelbundna kontroller|g[öo]r kontroller hos|kontroll kommer att g[öo]ras/i,
    sv: 'Kommunen kontrollerar dina uppgifter hos andra myndigheter och i register. Allt du skriver ska du kunna visa med papper, till exempel kvitton.',
    en: 'The municipality checks your information with other authorities and in registers. You must be able to show everything you write with papers, for example receipts.',
    ar: 'تتحقق البلدية من معلوماتك لدى جهات حكومية أخرى وفي السجلات. يجب أن تستطيع إثبات كل ما تكتبه بأوراق، مثل الإيصالات.',
    fa: 'شهرداری اطلاعات شما را نزد اداره‌های دیگر و در ثبت‌ها کنترل می‌کند. هر چه می‌نویسید باید بتوانید با مدرک، مثلاً رسید، نشان دهید.',
    ru: 'Коммуна проверяет ваши данные в других ведомствах и реестрах. Всё, что вы пишете, нужно подтвердить документами, например чеками.',
    uk: 'Комуна перевіряє ваші дані в інших установах і реєстрах. Усе, що ви пишете, треба підтвердити документами, наприклад чеками.',
  },
  {
    id: 'gemensam', kind: 'duty', scope: 'bistand', re: /gifta och sammanboende ska (ans[öo]ka|l[äa]mna en) gemensam/i,
    sv: 'Är ni gifta eller sambo ansöker ni tillsammans, eftersom ni ansvarar för varandras försörjning.',
    en: 'If you are married or live together, you apply together, because you are responsible for supporting each other.',
    ar: 'إذا كنتما متزوجين أو تعيشان معاً، تقدّمان الطلب معاً، لأنكما مسؤولان عن إعالة بعضكما.',
    fa: 'اگر متأهل هستید یا با هم زندگی می‌کنید، با هم درخواست می‌دهید، چون مسئول تأمین هزینهٔ یکدیگرید.',
    ru: 'Если вы в браке или живёте вместе, подаёте заявление вместе, потому что отвечаете за содержание друг друга.',
    uk: 'Якщо ви в шлюбі чи живете разом, подаєте заяву разом, бо відповідаєте за утримання одне одного.',
  },
  {
    id: 'folkbokford', kind: 'duty', scope: 'bistand', re: /folkbokf[öo]rd p[åa] (den )?adress/i,
    sv: 'Du ska vara folkbokförd där du bor och berätta för handläggaren om du reser utomlands eller bor någon annanstans en tid.',
    en: 'You must be registered (folkbokförd) where you live, and tell your case worker if you travel abroad or stay somewhere else for a while.',
    ar: 'يجب أن تكون مسجلاً في السجل السكاني (folkbokförd) على عنوان سكنك، وأن تُخبر الموظف المسؤول إذا سافرت إلى الخارج أو أقمت في مكان آخر فترة.',
    fa: 'باید در جایی که زندگی می‌کنید ثبت محل اقامت (folkbokförd) داشته باشید و اگر به خارج سفر می‌کنید یا مدتی جای دیگری هستید، به مسئول پرونده بگویید.',
    ru: 'Нужно быть зарегистрированным (folkbokförd) там, где вы живёте, и сообщать handläggare о поездках за границу или о временном проживании в другом месте.',
    uk: 'Потрібно бути зареєстрованим (folkbokförd) там, де ви живете, і повідомляти handläggare про поїздки за кордон або тимчасове проживання деінде.',
  },
  // ---------- meetings ----------
  {
    id: 'utebliven', kind: 'consequence', re: /bed[öo]mas att inte medverka|uteblivet bes[öo]k riskerar|vid uteblivet bes[öo]k/i,
    sv: 'Kommer du inte, och hör inte av dig innan, kan kommunen bedöma att du inte samarbetar. Det kan påverka din rätt till stöd.',
    en: 'If you do not come, and do not get in touch before, the municipality can judge that you are not cooperating. This can affect your right to support.',
    ar: 'إذا لم تحضر ولم تتصل قبلها، قد تعتبر البلدية أنك لا تتعاون. هذا قد يؤثر على حقك في المساعدة.',
    fa: 'اگر نروید و قبلش هم خبر ندهید، شهرداری ممکن است فکر کند همکاری نمی‌کنید. این می‌تواند روی حق شما برای کمک اثر بگذارد.',
    ru: 'Если вы не придёте и не предупредите заранее, коммуна может решить, что вы не сотрудничаете. Это может повлиять на ваше право на помощь.',
    uk: 'Якщо ви не прийдете й не попередите заздалегідь, комуна може вирішити, що ви не співпрацюєте. Це може вплинути на ваше право на допомогу.',
    act: {
      sv: 'Kan du inte komma: ring din handläggare under telefontiden före mötet.',
      en: 'If you cannot come, call your case worker during phone hours before the meeting.',
      ar: 'إذا لم تستطع الحضور، اتصل بالموظف المسؤول في ساعات الهاتف قبل الموعد.',
      fa: 'اگر نمی‌توانید بیایید، قبل از جلسه در ساعت تلفنی به مسئول پرونده زنگ بزنید.',
      ru: 'Если не можете прийти, позвоните handläggare в телефонные часы до встречи.',
      uk: 'Якщо не можете прийти, зателефонуйте handläggare в телефонні години до зустрічі.',
    },
  },
  {
    id: 'komplettering', kind: 'action', re: /samtliga beg[äa]rda handlingar ska l[äa]mnas in|kompletteringsbrev/i,
    sv: 'Ett brev om komplettering följer med. Lämna in alla papper som begärs före mötet, eller senast datumet i brevet.',
    en: 'A letter asking for more documents comes with this one. Hand in all the papers asked for before the meeting, or by the date in the letter.',
    ar: 'مع هذه الرسالة رسالة أخرى تطلب أوراقاً إضافية. قدّم كل الأوراق المطلوبة قبل الموعد، أو قبل التاريخ المكتوب في الرسالة.',
    fa: 'همراه این نامه، نامه‌ای برای تکمیل مدارک هست. همهٔ مدارک خواسته‌شده را قبل از جلسه یا تا تاریخ نامه تحویل دهید.',
    ru: 'Вместе с этим письмом идёт письмо о дополнительных документах. Сдайте все документы до встречи или до даты в письме.',
    uk: 'Разом із цим листом іде лист про додаткові документи. Здайте всі документи до зустрічі або до дати в листі.',
  },
  {
    id: 'checkin', kind: 'info', re: /incheckningsautomat/i,
    sv: 'I receptionen kan du checka in själv i automaten, under ”Boka möte”.',
    en: 'At reception you can check in yourself at the machine, under “Boka möte”.',
    ar: 'في الاستقبال يمكنك تسجيل حضورك بنفسك من الجهاز، تحت «Boka möte».',
    fa: 'در پذیرش می‌توانید خودتان با دستگاه حضورتان را ثبت کنید، زیر «Boka möte».',
    ru: 'В приёмной можно отметиться самому в автомате, в разделе «Boka möte».',
    uk: 'У приймальні можна відмітитися самому в автоматі, у розділі «Boka möte».',
  },
  {
    id: 'tolk', kind: 'info', re: /tolk[^.\n]{0,30}(bokad|bokat)/i,
    sv: 'Kommunen har bokat en tolk till mötet.',
    en: 'The municipality has booked an interpreter for the meeting.',
    ar: 'حجزت البلدية مترجماً لك في هذا الموعد.',
    fa: 'شهرداری برای این جلسه مترجم رزرو کرده است.',
    ru: 'Коммуна заказала переводчика на эту встречу.',
    uk: 'Комуна замовила перекладача на цю зустріч.',
    act: {
      sv: 'Om tolken har fel språk, eller om du inte behöver tolk, säg det till din handläggare före mötet.',
      en: 'If the interpreter has the wrong language, or you do not need one, tell your case worker before the meeting.',
      ar: 'إذا كانت لغة المترجم غير لغتك، أو لا تحتاج مترجماً، أخبر الموظف المسؤول عن ملفك قبل الموعد.',
      fa: 'اگر زبان مترجم اشتباه است یا مترجم لازم ندارید، قبل از جلسه به مسئول پرونده‌تان بگویید.',
      ru: 'Если язык переводчика не ваш или переводчик не нужен, скажите своему handläggare до встречи.',
      uk: 'Якщо мова перекладача не ваша або перекладач не потрібен, скажіть своєму handläggare до зустрічі.',
    },
  },
  // ---------- rights ----------
  {
    id: 'overklaga', kind: 'right', except: ['fkomprovning', 'migoverklaga'], re: /[öo]verklag[\s\S]{0,160}?(tre|3) veckor|(tre|3) veckor[^.]{0,80}[öo]verklag/i,
    sv: 'Du har rätt att överklaga om du tycker att beslutet är fel. Skriv vad du vill ändra och varför, och skicka det inom tre veckor från att du fick beslutet. Myndigheten tittar på det igen och skickar det sedan vidare till förvaltningsrätten.',
    en: 'You have the right to appeal if you think the decision is wrong. Write what you want changed and why, and send it within three weeks of receiving the decision. The authority looks at it again and then sends it on to the administrative court (förvaltningsrätten).',
    ar: 'من حقك الطعن إذا رأيت أن القرار خاطئ. اكتب ما تريد تغييره ولماذا، وأرسله خلال ثلاثة أسابيع من استلام القرار. الجهة تراجع القرار مرة أخرى ثم ترسله إلى المحكمة الإدارية (förvaltningsrätten).',
    fa: 'اگر فکر می‌کنید تصمیم اشتباه است، حق اعتراض دارید. بنویسید چه چیزی را می‌خواهید تغییر کند و چرا، و ظرف سه هفته پس از دریافت تصمیم بفرستید. اداره دوباره بررسی می‌کند و بعد آن را به دادگاه اداری (förvaltningsrätten) می‌فرستد.',
    ru: 'Вы можете обжаловать решение, если считаете его неправильным. Напишите, что хотите изменить и почему, и отправьте в течение трёх недель после получения. Ведомство пересмотрит его и затем передаст в административный суд (förvaltningsrätten).',
    uk: 'Ви можете оскаржити рішення, якщо вважаєте його неправильним. Напишіть, що хочете змінити і чому, і надішліть протягом трьох тижнів після отримання. Установа перегляне його й потім передасть до адміністративного суду (förvaltningsrätten).',
  },
  // ---------- preschool ----------
  {
    id: 'badavh', kind: 'duty', re: /b[åa]da v[åa]rdnadshavar(e|na) (m[åa]ste|ska) svara|v[åa]rdnadshavare (m[åa]ste|ska) b[åa]da svara/i,
    sv: 'Båda vårdnadshavarna måste svara. Svarar bara en av er avslutas ansökan och ni måste söka på nytt.',
    en: 'Both guardians must answer. If only one of you answers, the application is closed and you have to apply again.',
    ar: 'يجب أن يرد وليّا الأمر الاثنان. إذا ردّ واحد فقط يُغلق الطلب ويجب أن تقدّموا من جديد.',
    fa: 'هر دو سرپرست باید پاسخ دهند. اگر فقط یکی پاسخ دهد، درخواست بسته می‌شود و باید دوباره درخواست کنید.',
    ru: 'Ответить должны оба опекуна. Если ответит только один, заявление закроют, и придётся подавать снова.',
    uk: 'Відповісти мають обидва опікуни. Якщо відповість лише один, заяву закриють, і доведеться подавати знову.',
  },
  {
    id: 'hogstaavgift', kind: 'consequence', re: /ingen inkomst[^.]{0,60}h[öo]gsta avgift/i,
    sv: 'Registrerar du ingen inkomst får du betala den högsta avgiften för förskolan.',
    en: 'If you do not register your income, you pay the highest fee for preschool.',
    ar: 'إذا لم تسجّل دخلك، ستدفع أعلى رسوم للحضانة.',
    fa: 'اگر درآمدتان را ثبت نکنید، بیشترین هزینهٔ مهدکودک را می‌پردازید.',
    ru: 'Если не указать доход, платить за детский сад придётся по максимуму.',
    uk: 'Якщо не вказати дохід, платити за садок доведеться за максимумом.',
  },
  {
    id: 'avslutas', kind: 'consequence', re: /(svarar du inte|tackar nej)[^.]{0,60}avslutas/i,
    sv: 'Svarar du inte i tid, eller tackar nej, avslutas ansökan om plats.',
    en: 'If you do not answer in time, or say no, the application for a place is closed.',
    ar: 'إذا لم ترد في الوقت المحدد أو رفضت العرض، يُغلق طلب المكان.',
    fa: 'اگر به‌موقع پاسخ ندهید یا پیشنهاد را رد کنید، درخواست جا بسته می‌شود.',
    ru: 'Если не ответить вовремя или отказаться, заявление на место закроют.',
    uk: 'Якщо не відповісти вчасно або відмовитися, заяву на місце закриють.',
  },
  // ---------- common in many letters ----------
  {
    id: 'fkomprovning', kind: 'right', when: /f[öo]rs[äa]kringskassan/i, re: /ompr[öo]vning/i,
    sv: 'Du kan begära omprövning om du tycker att beslutet är fel. Det ska vara skriftligt och ha kommit in inom 2 månader från att du fick beslutet. Först omprövning, sedan kan du överklaga omprövningsbeslutet.',
    en: 'You can request a review (omprövning) if you think the decision is wrong. It must be in writing and arrive within 2 months of receiving the decision. First the review; then you can appeal the review decision.',
    ar: 'يمكنك طلب إعادة النظر (omprövning) إذا رأيت أن القرار خاطئ. يجب أن يكون الطلب مكتوباً ويصل خلال شهرين من استلام القرار. أولاً إعادة النظر، ثم يمكنك الطعن في قرارها.',
    fa: 'اگر فکر می‌کنید تصمیم اشتباه است، می‌توانید درخواست بازبینی (omprövning) کنید. باید کتبی باشد و ظرف ۲ ماه از دریافت تصمیم برسد. اول بازبینی، بعد می‌توانید به تصمیم بازبینی اعتراض کنید.',
    ru: 'Если решение кажется неправильным, можно попросить пересмотр (omprövning). Просьба должна быть письменной и прийти в течение 2 месяцев после получения решения. Сначала пересмотр, потом можно обжаловать его решение.',
    uk: 'Якщо рішення здається неправильним, можна попросити перегляд (omprövning). Прохання має бути письмовим і надійти протягом 2 місяців після отримання рішення. Спершу перегляд, потім можна оскаржити його рішення.',
  },
  {
    id: 'avbetalning', kind: 'right', re: /avbetalningsplan|dela upp betalningen|delbetala/i,
    sv: 'Kan du inte betala allt på en gång kan du be om en avbetalningsplan. Be om den före sista betalningsdagen. Ränta kan tillkomma.',
    en: 'If you cannot pay everything at once, you can ask for a payment plan. Ask before the last payment day. Interest may be added.',
    ar: 'إذا لم تستطع دفع المبلغ كله مرة واحدة، يمكنك طلب خطة تقسيط. اطلبها قبل آخر يوم للدفع. قد تُضاف فائدة.',
    fa: 'اگر نمی‌توانید همه را یک‌جا بپردازید، می‌توانید درخواست قسط‌بندی کنید. قبل از آخرین روز پرداخت درخواست دهید. ممکن است بهره اضافه شود.',
    ru: 'Если не можете заплатить всё сразу, можно попросить рассрочку. Просите до последнего дня оплаты. Могут добавиться проценты.',
    uk: 'Якщо не можете сплатити все одразу, можна попросити розстрочку. Просіть до останнього дня оплати. Можуть додатися відсотки.',
  },
  {
    id: 'eftergift', kind: 'right', re: /eftergift|s[äa]rskilda sk[äa]l[^.]{0,80}(inte )?(beh[öo]ver|ska) betala tillbaka/i,
    sv: 'Om det finns särskilda skäl, till exempel att du har mycket svag ekonomi, kan du be att slippa betala tillbaka hela eller en del av beloppet (eftergift).',
    en: 'If there are special reasons, for example very weak finances, you can ask not to have to pay back all or part of the amount (eftergift).',
    ar: 'إذا كانت هناك أسباب خاصة، مثل وضع مالي ضعيف جداً، يمكنك طلب الإعفاء من إرجاع المبلغ كله أو جزء منه (eftergift).',
    fa: 'اگر دلایل خاصی وجود دارد، مثلاً وضع مالی بسیار ضعیف، می‌توانید درخواست کنید که تمام یا بخشی از مبلغ را برنگردانید (eftergift).',
    ru: 'При особых причинах, например очень плохом финансовом положении, можно попросить освободить от возврата всей суммы или её части (eftergift).',
    uk: 'За особливих причин, наприклад дуже скрутного фінансового становища, можна попросити звільнити від повернення всієї суми чи її частини (eftergift).',
  },
  {
    id: 'sanktionsavgift', kind: 'consequence', re: /sanktionsavgift/i,
    sv: 'Utöver det du ska betala tillbaka kan du få betala en extra avgift (sanktionsavgift), till exempel för att en ändring inte anmäldes i tid.',
    en: 'On top of what you pay back, you may have to pay an extra fee (sanktionsavgift), for example because a change was not reported in time.',
    ar: 'بالإضافة إلى ما يجب إرجاعه، قد تدفع رسماً إضافياً (sanktionsavgift)، مثلاً لأن تغييراً لم يُبلَّغ عنه في الوقت المناسب.',
    fa: 'علاوه بر بازپرداخت، ممکن است جریمهٔ اضافه (sanktionsavgift) بپردازید، مثلاً چون تغییری به‌موقع اطلاع داده نشده.',
    ru: 'Помимо возврата может взиматься дополнительный сбор (sanktionsavgift), например если изменение не сообщили вовремя.',
    uk: 'Окрім повернення, може стягуватися додатковий збір (sanktionsavgift), наприклад якщо про зміну не повідомили вчасно.',
  },
  {
    id: 'tillkronofogden', kind: 'consequence', re: /(l[äa]mna[rs]?|skicka[rs]?|[öo]verl[äa]mna[rs]?)( [a-zåäö]+){0,3} till kronofogden/i,
    sv: 'Betalar du inte i tid kan skulden lämnas till Kronofogden. Då kan det bli dyrare och du kan få en betalningsanmärkning.',
    en: 'If you do not pay in time, the debt can be handed to Kronofogden. It can then cost more and you may get a payment remark.',
    ar: 'إذا لم تدفع في الوقت المحدد، قد يُحوَّل الدين إلى Kronofogden. عندها قد تزيد التكلفة وقد تحصل على ملاحظة دفع.',
    fa: 'اگر به‌موقع نپردازید، بدهی ممکن است به Kronofogden برود. آن وقت گران‌تر می‌شود و ممکن است سابقهٔ بدحسابی بگیرید.',
    ru: 'Если не заплатить вовремя, долг могут передать в Kronofogden. Тогда выйдет дороже, и может появиться отметка о неплатеже.',
    uk: 'Якщо не сплатити вчасно, борг можуть передати до Kronofogden. Тоді вийде дорожче, і може з’явитися позначка про неплатіж.',
  },
  {
    id: 'forlangitid', kind: 'action', when: /migrationsverket/i, re: /(innan|f[öo]re)[^.]{0,40}(tillst[åa]nd|uppeh[åa]llstillst[åa]nd)[^.]{0,20}(slutar g[äa]lla|g[åa]r ut)|ans[öo]ka om f[öo]rl[äa]ng/i,
    sv: 'Ansök om förlängning innan ditt tillstånd slutar gälla, tidigast två månader innan. Då får du stanna och oftast fortsätta arbeta medan du väntar.',
    en: 'Apply for an extension before your permit ends, at the earliest two months before. Then you may stay, and usually keep working, while you wait.',
    ar: 'قدّم طلب التمديد قبل انتهاء تصريحك، وليس قبل شهرين من انتهائه. عندها يحق لك البقاء، وغالباً مواصلة العمل، أثناء الانتظار.',
    fa: 'قبل از پایان اجازه‌تان، و زودتر از دو ماه مانده نه، درخواست تمدید بدهید. آن وقت در زمان انتظار می‌توانید بمانید و معمولاً کار کنید.',
    ru: 'Подайте на продление до окончания разрешения, но не раньше чем за два месяца. Тогда можно оставаться и обычно работать, пока ждёте.',
    uk: 'Подайте на продовження до закінчення дозволу, але не раніше ніж за два місяці. Тоді можна залишатися й зазвичай працювати, поки чекаєте.',
  },
  {
    id: 'migoverklaga', kind: 'right', when: /migrationsverket/i, re: /[öo]verklag/i,
    sv: 'Du kan överklaga beslutet. Skicka överklagandet till Migrationsverket, inte till domstolen, inom den tid som står i beslutet (oftast tre veckor). Migrationsverket skickar det vidare till domstolen.',
    en: 'You can appeal the decision. Send the appeal to Migrationsverket, not to the court, within the time stated in the decision (usually three weeks). Migrationsverket passes it on to the court.',
    ar: 'يمكنك الطعن في القرار. أرسل الطعن إلى Migrationsverket وليس إلى المحكمة، خلال المدة المكتوبة في القرار (غالباً ثلاثة أسابيع). Migrationsverket ترسله إلى المحكمة.',
    fa: 'می‌توانید به تصمیم اعتراض کنید. اعتراض را به Migrationsverket بفرستید، نه به دادگاه، در مهلتی که در تصمیم آمده (معمولاً سه هفته). Migrationsverket آن را به دادگاه می‌فرستد.',
    ru: 'Решение можно обжаловать. Отправьте жалобу в Migrationsverket, а не в суд, в срок, указанный в решении (обычно три недели). Migrationsverket передаст её в суд.',
    uk: 'Рішення можна оскаржити. Надішліть скаргу до Migrationsverket, а не до суду, у строк, зазначений у рішенні (зазвичай три тижні). Migrationsverket передасть її до суду.',
  },
  {
    id: 'beslututan', kind: 'consequence', re: /om (vi|du) inte (f[åa]r|skickar|svarar|h[öo]r)[^.]{0,80}(fattar vi beslut|kommer vi att fatta|kan vi (komma att )?(avsl[åa]|fatta))/i,
    sv: 'Svarar du inte, eller skickar inte det som begärs, fattar myndigheten beslut utifrån det de redan vet. Det blir ofta ett nej.',
    en: 'If you do not answer, or do not send what they ask for, the authority decides from what it already knows. This is often a no.',
    ar: 'إذا لم ترد أو لم ترسل المطلوب، تتخذ الجهة قرارها بناءً على ما تعرفه فقط. وغالباً يكون القرار بالرفض.',
    fa: 'اگر پاسخ ندهید یا آنچه خواسته‌اند را نفرستید، اداره بر اساس همان چیزی که می‌داند تصمیم می‌گیرد. اغلب جواب منفی است.',
    ru: 'Если не ответить или не прислать нужное, ведомство решит по тому, что уже знает. Часто это отказ.',
    uk: 'Якщо не відповісти або не надіслати потрібне, установа вирішить за тим, що вже знає. Часто це відмова.',
  },
  {
    id: 'betalningsanmarkning', kind: 'consequence', re: /betalningsanm[äa]rkning/i,
    sv: 'Hamnar skulden hos Kronofogden kan du få en betalningsanmärkning. Då blir det svårt att hyra bostad, få lån eller teckna mobilabonnemang.',
    en: 'If the debt goes to Kronofogden you can get a payment remark. Then it becomes hard to rent a home, get a loan or a phone contract.',
    ar: 'إذا وصل الدين إلى Kronofogden قد تحصل على ملاحظة دفع (betalningsanmärkning). عندها يصعب استئجار سكن أو الحصول على قرض أو عقد هاتف.',
    fa: 'اگر بدهی به Kronofogden برسد، ممکن است سابقهٔ بدحسابی (betalningsanmärkning) بگیرید. آن وقت اجارهٔ خانه، وام یا قرارداد تلفن سخت می‌شود.',
    ru: 'Если долг попадёт в Kronofogden, у вас может появиться отметка о неплатеже. Тогда трудно снять жильё, получить кредит или договор на телефон.',
    uk: 'Якщо борг потрапить до Kronofogden, у вас може з’явитися позначка про неплатіж. Тоді важко винайняти житло, отримати кредит чи договір на телефон.',
  },
  {
    id: 'bestrida', kind: 'right', re: /bestrid/i,
    sv: 'Tycker du att du inte är skyldig pengarna kan du bestrida. Säg det skriftligt till avsändaren före sista dagen och förklara varför.',
    en: 'If you think you do not owe the money, you can dispute it (bestrida). Tell the sender in writing before the last day and explain why.',
    ar: 'إذا رأيت أنك غير مدين بالمال، يمكنك الاعتراض عليه (bestrida). أخبر الجهة كتابياً قبل آخر موعد واشرح السبب.',
    fa: 'اگر فکر می‌کنید بدهکار نیستید، می‌توانید اعتراض (bestrida) کنید. قبل از آخرین مهلت کتبی به فرستنده بگویید و دلیلش را توضیح دهید.',
    ru: 'Если вы считаете, что не должны эти деньги, их можно оспорить (bestrida). Сообщите отправителю письменно до последнего дня и объясните почему.',
    uk: 'Якщо вважаєте, що не винні ці гроші, їх можна оспорити (bestrida). Повідомте відправника письмово до останнього дня й поясніть чому.',
  },
];

function sentenceFlat(text) {
  const lines = String(text || '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  let out = '';
  lines.forEach((l, i) => {
    if (i) {
      const prev = lines[i - 1];
      const brk = /[.!?:]$/.test(prev) || prev.length < 45 || /^[A-ZÅÄÖ][\wåäö ]{1,20}:/.test(l) || /^[-–•¤*]/.test(l);
      out += brk ? '\u2029' : ' ';
    }
    out += l;
  });
  return out;
}

const ORDER = { reason: 0, consequence: 1, duty: 2, action: 3, right: 4, info: 5 };

/** The phrases found in a letter, each with the sentence from the letter it was found in. */
export function explainPhrases(text) {
  const flat = String(text || '').replace(/\s+/g, ' ');
  const bistand = BISTAND.test(flat);
  const out = [];
  for (const p of PHRASES) {
    if (p.scope === 'bistand' && !bistand) continue;
    if (p.when && !p.when.test(flat)) continue;
    const m = flat.match(p.re);
    if (!m) continue;
    // The whole sentence around the match, for "In the letter: …". Sentences end at ". " or at a
    // line break that ends a heading, a field ("Datum: …") or a short line.
    const segs = sentenceFlat(text);
    const sm = segs.match(p.re) || m;
    const at = sm.index;
    const start = Math.max(segs.lastIndexOf('. ', at) + 2, segs.lastIndexOf('\u2029', at) + 1, segs.lastIndexOf('•', at) + 1, 0);
    const ends = [segs.indexOf('. ', at + sm[0].length), segs.indexOf('\u2029', at + sm[0].length)].filter((x) => x >= 0);
    const endAt = ends.length ? Math.min(...ends) : segs.length;
    const end = segs[endAt] === '.' ? endAt + 1 : endAt;
    const clean = (x) => x.replace(/\u2029/g, ' ').replace(/\s+/g, ' ').trim();
    let quote = clean(segs.slice(start, end)).replace(/^(?:[^A-Za-zÅÄÖåäö0-9"«(]+|[a-zåäö]{1,2}\s+)+(?=[A-ZÅÄÖ])/, '');
    if (quote.length > 240) quote = (start < at - 100 ? '… ' : '') + clean(segs.slice(Math.max(start, at - 100), Math.min(end, at + sm[0].length + 120))) + ' …';
    out.push({ id: p.id, kind: p.kind, quote });
  }
  const found = new Set(out.map((o) => o.id));
  return out.filter((o) => !(phraseById(o.id).except || []).some((x) => found.has(x)))
    .sort((a, b) => ORDER[a.kind] - ORDER[b.kind]).slice(0, 14);
}

export const phraseById = (id) => PHRASES.find((p) => p.id === id);
