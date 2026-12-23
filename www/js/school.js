// Messages from school, preschool and fritids (Vklass, Schoolsoft, Unikum, InfoMentor, e-mail or paper).
// Not a translation: the app takes out what the parent has to do, when, and what the child must bring.
// Rule-based and on the phone, like the rest of the app.

const L6 = (sv, en, ar, fa, ru, uk) => ({ sv, en, ar, fa, ru, uk });

// ---------- things the child should bring ----------
// re matches the Swedish words; t is shown in the reader's language. Order = order on the list.
export const ITEMS = [
  { id: 'matsack', re: /mats[äa]ck|lunchl[åa]da|egen lunch|picknick/i, t: L6('Matsäck (egen mat)', 'Packed lunch', 'طعام للرحلة (وجبة يحضّرها الطفل معه)', 'غذای همراه (ناهار بسته‌بندی)', 'Еда с собой', 'Їжа з собою') },
  { id: 'frukt', re: /\bfrukt\b|mellanm[åa]l/i, t: L6('Frukt eller mellanmål', 'Fruit or a snack', 'فاكهة أو وجبة خفيفة', 'میوه یا میان‌وعده', 'Фрукты или перекус', 'Фрукти або перекус') },
  { id: 'vatten', re: /vattenflaska|\bvatten\b|n[åa]got att dricka|dryck/i, t: L6('Vattenflaska', 'Water bottle', 'زجاجة ماء', 'بطری آب', 'Бутылка воды', 'Пляшка води') },
  { id: 'gympa', re: /idrottskl[äa]der|gympakl[äa]der|gymnastikkl[äa]der|idrottsp[åa]se|gympap[åa]se|inneskor|gympaskor|idrottsskor/i, t: L6('Idrottskläder och skor', 'PE clothes and shoes', 'ملابس وحذاء الرياضة', 'لباس و کفش ورزشی', 'Спортивная одежда и обувь', 'Спортивний одяг і взуття') },
  { id: 'handduk', re: /handduk|duschgrejer|tv[åa]l/i, t: L6('Handduk (för dusch)', 'Towel (for showering)', 'منشفة (للاستحمام)', 'حوله (برای دوش)', 'Полотенце (для душа)', 'Рушник (для душу)') },
  { id: 'bad', re: /badkl[äa]der|baddr[äa]kt|badbyxor|badm[öo]ssa|simgl[äa]sögon/i, t: L6('Badkläder', 'Swimwear', 'ملابس السباحة', 'لباس شنا', 'Купальник или плавки', 'Купальник або плавки') },
  { id: 'ombyte', re: /ombyteskl[äa]der|extrakl[äa]der|extra kl[äa]der|torra kl[äa]der/i, t: L6('Extra kläder att byta till', 'Extra clothes to change into', 'ملابس إضافية للتبديل', 'لباس اضافی برای تعویض', 'Запасная одежда', 'Запасний одяг') },
  { id: 'regn', re: /regnkl[äa]der|regnst[äa]ll|regnjacka|st[öo]vlar|gummist[öo]vlar/i, t: L6('Regnkläder och stövlar', 'Rain clothes and boots', 'ملابس المطر وحذاء مطاطي (بوت)', 'لباس بارانی و چکمه', 'Дождевик и резиновые сапоги', 'Дощовик і гумові чоботи') },
  { id: 'varmt', re: /varma kl[äa]der|vinterkl[äa]der|overall|m[öo]ssa|vantar|halsduk|kl[äa] (er|dig|barnen) efter v[äa]der|kl[äa]der efter v[äa]der|oms?t[äa]ndiga kl[äa]der/i, t: L6('Kläder efter väder (varma kläder, mössa, vantar)', 'Clothes for the weather (warm clothes, hat, gloves)', 'ملابس مناسبة للطقس (ملابس دافئة، قبعة، قفازات)', 'لباس مناسب هوا (لباس گرم، کلاه، دستکش)', 'Одежда по погоде (тёплая одежда, шапка, варежки)', 'Одяг за погодою (теплий одяг, шапка, рукавиці)') },
  { id: 'sol', re: /solkr[äa]m|solhatt|keps|solglas[öo]gon/i, t: L6('Solkräm och keps', 'Sunscreen and a cap', 'كريم واقٍ من الشمس وقبعة', 'کرم ضد آفتاب و کلاه', 'Солнцезащитный крем и кепка', 'Сонцезахисний крем і кепка') },
  { id: 'skridsko', re: /skridskor|hj[äa]lm|skidor|pulka|stjärtlapp/i, t: L6('Skridskor, skidor eller pulka och hjälm', 'Skates, skis or a sledge, and a helmet', 'أحذية التزلج على الجليد أو الزلاجات، وخوذة', 'اسکیت، اسکی یا سورتمه، و کلاه ایمنی', 'Коньки, лыжи или санки и шлем', 'Ковзани, лижі або санки й шолом') },
  { id: 'cykel', re: /\bcykel\b|cykelhj[äa]lm/i, t: L6('Cykel och cykelhjälm', 'Bike and bike helmet', 'دراجة وخوذة الدراجة', 'دوچرخه و کلاه دوچرخه', 'Велосипед и шлем', 'Велосипед і шолом') },
  { id: 'reflex', re: /reflexv[äa]st|reflex/i, t: L6('Reflexväst', 'Reflective vest', 'سترة عاكسة', 'جلیقهٔ شب‌رنگ', 'Светоотражающий жилет', 'Світловідбивний жилет') },
  { id: 'kort', re: /busskort|resekort|sl-kort|skolkort/i, t: L6('Busskort', 'Bus card', 'بطاقة الحافلة', 'کارت اتوبوس', 'Проездной', 'Проїзний') },
  { id: 'pengar', re: /fickpengar|pengar till|ta med \d+ ?kr|kontanter/i, t: L6('Pengar', 'Money', 'نقود', 'پول', 'Деньги', 'Гроші') },
  { id: 'bok', re: /biblioteksbok|l[äa]nebok|b[öo]cker|l[äa]xbok|l[äa]xan/i, t: L6('Böcker eller läxa', 'Books or homework', 'الكتب أو الواجب', 'کتاب یا تکلیف', 'Книги или домашнее задание', 'Книжки або домашнє завдання') },
  { id: 'dator', re: /dator|chromebook|ipad|laddare/i, t: L6('Dator eller iPad med laddare', 'Computer or iPad with charger', 'الكمبيوتر أو الآيباد مع الشاحن', 'رایانه یا آیپد با شارژر', 'Компьютер или iPad с зарядкой', 'Комп’ютер або iPad із зарядкою') },
  { id: 'lapp', re: /lappen|talongen|blanketten|samtyckesblankett|h[äa]lsodeklaration/i, t: L6('Den ifyllda lappen eller blanketten', 'The filled-in form or slip', 'الورقة أو الاستمارة بعد تعبئتها', 'برگه یا فرم پرشده', 'Заполненный бланк', 'Заповнений бланк') },
  { id: 'sittunderlag', re: /sittunderlag|sittdyna/i, t: L6('Sittunderlag', 'Something to sit on', 'شيء للجلوس عليه (وسادة صغيرة)', 'زیرانداز برای نشستن', 'Коврик, чтобы сидеть', 'Килимок, щоб сидіти') },
  { id: 'gosedjur', re: /gosedjur|nappflaska|napp\b|bl[öo]jor/i, t: L6('Gosedjur, napp eller blöjor', 'Cuddly toy, dummy or nappies', 'لعبة الطفل المفضلة أو اللهاية أو الحفاضات', 'عروسک، پستانک یا پوشک', 'Мягкая игрушка, соска или подгузники', 'М’яка іграшка, соска або підгузки') },
];
const BRING_RE = /(?:(?:barnen|eleverna|ditt barn|ert barn|alla) beh[öo]ver|ta(?:r)? med(?: sig)?|ha med(?: sig)?|packa|gl[öo]m inte|beh[öo]ver (?:ha med|ta med)|ska ha med|m[åa]ste ha med|skicka med|kom ih[åa]g)/i;

// ---------- days and events ----------
// kind decides the icon, the text and what the parent should do.
export const EVENTS = [
  { id: 'closed', re: /studiedag|planeringsdag|lovdag|(?:f[öo]rskolan|fritids|skolan|avdelningen) (?:[äa]r |h[åa]ller )?st[äa]ngt?|st[äa]nger (?:kl|klockan|tidigare|\d)|kompetensutvecklingsdag|klämdag|pedagogisk planering/i,
    t: L6('Stängt – barnet är ledigt', 'Closed – the child is off', 'مغلق – الطفل في إجازة', 'تعطیل – کودک مرخصی است', 'Закрыто – ребёнок дома', 'Зачинено – дитина вдома'),
    act: L6('Ordna så att någon tar hand om barnet den dagen. Fråga skolan om det finns fritids eller annan omsorg.', 'Arrange for someone to look after the child that day. Ask the school if fritids or other care is open.', 'رتّب من يعتني بالطفل في هذا اليوم. اسأل المدرسة إن كان هناك fritids أو رعاية أخرى مفتوحة.', 'برای آن روز کسی را برای مراقبت از کودک در نظر بگیرید. از مدرسه بپرسید آیا fritids یا مراقبت دیگری باز است.', 'Договоритесь, кто присмотрит за ребёнком в этот день. Спросите в школе, работает ли fritids.', 'Домовтеся, хто догляне дитину цього дня. Запитайте в школі, чи працює fritids.') },
  { id: 'lov', re: /(?:sport|h[öo]st|p[åa]sk|jul|sommar|vinter)lov(?:et)?\b|\blovet\b/i,
    t: L6('Lov', 'School holiday', 'عطلة مدرسية', 'تعطیلات مدرسه', 'Каникулы', 'Канікули'),
    act: L6('Behöver barnet fritids under lovet, anmäl det i tid.', 'If the child needs fritids during the holiday, sign up in time.', 'إذا احتاج الطفل fritids في العطلة، سجّله في الوقت المحدد.', 'اگر کودک در تعطیلات به fritids نیاز دارد، به‌موقع ثبت‌نام کنید.', 'Если ребёнку нужен fritids на каникулах, запишите вовремя.', 'Якщо дитині потрібен fritids на канікулах, запишіть вчасно.') },
  { id: 'trip', re: /utflykt|friluftsdag|studiebes[öo]k|exkursion|skolresa|l[äa]gerskola|temadag|idrottsdag|skidresa|skridskodag|museibes[öo]k|teaterbes[öo]k|bio(?:besök)?\b/i,
    t: L6('Utflykt eller aktivitetsdag', 'Trip or activity day', 'رحلة أو يوم أنشطة', 'گردش یا روز فعالیت', 'Экскурсия или день активности', 'Екскурсія або день активностей'),
    act: L6('Se till att barnet kommer i tid och har med sig det som står i meddelandet.', 'Make sure the child comes on time and brings what the message says.', 'تأكد أن الطفل يصل في الوقت ومعه ما هو مكتوب في الرسالة.', 'مطمئن شوید کودک به‌موقع می‌رسد و آنچه در پیام آمده را همراه دارد.', 'Проследите, чтобы ребёнок пришёл вовремя и взял всё, что указано.', 'Простежте, щоб дитина прийшла вчасно й мала все, що вказано.') },
  { id: 'parents', re: /f[öo]r[äa]ldram[öo]te|f[öo]r[äa]ldram[öo]ten|f[öo]r[äa]ldrakv[äa]ll|informationsm[öo]te f[öo]r (?:v[åa]rdnadshavare|f[öo]r[äa]ldrar)|v[åa]rdnadshavarm[öo]te/i,
    t: L6('Föräldramöte', 'Parents’ meeting', 'اجتماع أولياء الأمور', 'جلسهٔ اولیا', 'Родительское собрание', 'Батьківські збори'),
    act: L6('Gå dit om du kan. Du får veta vad som händer i klassen. Du kan be om tolk.', 'Go if you can. You learn what happens in the class. You can ask for an interpreter.', 'احضر إن استطعت. ستعرف ما يحدث في الفصل. يمكنك طلب مترجم.', 'اگر می‌توانید بروید. می‌فهمید در کلاس چه می‌گذرد. می‌توانید مترجم بخواهید.', 'Приходите, если можете. Вы узнаете, что происходит в классе. Можно попросить переводчика.', 'Приходьте, якщо можете. Дізнаєтеся, що відбувається в класі. Можна попросити перекладача.') },
  { id: 'talk', re: /utvecklingssamtal|kvartssamtal|uppf[öo]ljningssamtal|inskolningssamtal|elevsamtal|trepartssamtal/i,
    t: L6('Utvecklingssamtal', 'Progress meeting about your child', 'لقاء متابعة تقدّم طفلك', 'جلسهٔ پیشرفت تحصیلی', 'Встреча об успехах ребёнка', 'Зустріч щодо успіхів дитини'),
    act: L6('Boka en tid om det står att du ska boka. Samtalet handlar om hur ditt barn mår och lär sig. Du kan be om tolk.', 'Book a time if the message says so. The meeting is about how your child is doing and learning. You can ask for an interpreter.', 'احجز موعداً إذا طُلب منك. اللقاء عن حال طفلك وتعلّمه. يمكنك طلب مترجم.', 'اگر خواسته‌اند وقت بگیرید. گفتگو دربارهٔ حال و یادگیری فرزندتان است. می‌توانید مترجم بخواهید.', 'Запишитесь, если просят. Разговор о том, как ребёнок себя чувствует и учится. Можно попросить переводчика.', 'Запишіться, якщо просять. Розмова про те, як дитина почувається й навчається. Можна попросити перекладача.') },
  { id: 'photo', re: /skolfoto|fotografering|klassfoto|fotograf(?:en)? kommer/i,
    t: L6('Fotografering', 'Photo day', 'يوم التصوير', 'روز عکاسی', 'Фотографирование', 'Фотографування'),
    act: L6('Ingen behöver köpa bilderna. Säg till skolan om ditt barn inte får fotograferas.', 'Nobody has to buy the photos. Tell the school if your child may not be photographed.', 'لست مضطراً لشراء الصور. أخبر المدرسة إذا كنت لا تريد تصوير طفلك.', 'لازم نیست عکس‌ها را بخرید. اگر نمی‌خواهید از فرزندتان عکس گرفته شود به مدرسه بگویید.', 'Покупать фото не обязательно. Скажите школе, если ребёнка нельзя фотографировать.', 'Купувати фото не обов’язково. Скажіть школі, якщо дитину не можна фотографувати.') },
  { id: 'end', re: /skolavslutning|avslutningen|terminsavslutning|julavslutning|sommaravslutning|skolstart|terminsstart|f[öo]rsta skoldagen/i,
    t: L6('Avslutning eller skolstart', 'End of term or start of school', 'حفل نهاية الفصل أو بداية الدراسة', 'جشن پایان ترم یا شروع مدرسه', 'Окончание четверти или начало учёбы', 'Кінець семестру або початок навчання'),
    act: L6('Notera tiden. Ofta slutar skolan tidigare den dagen.', 'Note the time. School often ends earlier that day.', 'سجّل الموعد. غالباً تنتهي المدرسة مبكراً في هذا اليوم.', 'زمان را یادداشت کنید. معمولاً مدرسه آن روز زودتر تمام می‌شود.', 'Запишите время. Часто в этот день уроки заканчиваются раньше.', 'Запишіть час. Часто цього дня уроки закінчуються раніше.') },
  { id: 'swim', re: /simskola|simundervisning|simning|simhallen|badhuset/i,
    t: L6('Simning', 'Swimming', 'سباحة', 'شنا', 'Плавание', 'Плавання'),
    act: L6('Packa badkläder och handduk. Simning är en del av undervisningen.', 'Pack swimwear and a towel. Swimming is part of the teaching.', 'جهّز ملابس السباحة والمنشفة. السباحة جزء من المنهج الدراسي.', 'لباس شنا و حوله بگذارید. شنا بخشی از آموزش است.', 'Положите купальник и полотенце. Плавание входит в программу.', 'Покладіть купальник і рушник. Плавання є частиною навчання.') },
  { id: 'vaccin', re: /vaccination|vaccinera|vaccin\b|skolsk[öo]terska(?:n)? (?:kommer|erbjuder)|h[äa]lsobes[öo]k|h[äa]lsosamtal/i,
    t: L6('Vaccination eller hälsobesök', 'Vaccination or health visit', 'تطعيم أو زيارة صحية', 'واکسیناسیون یا معاینهٔ سلامت', 'Прививка или медосмотр', 'Щеплення або медогляд'),
    act: L6('Läs vad som behövs. Ofta måste vårdnadshavare svara eller skriva under före ett datum.', 'Read what is needed. Guardians often have to answer or sign before a date.', 'اقرأ ما هو مطلوب. غالباً يجب على أولياء الأمور الرد أو التوقيع قبل تاريخ معيّن.', 'ببینید چه لازم است. معمولاً اولیا باید تا تاریخی پاسخ دهند یا امضا کنند.', 'Прочитайте, что нужно. Часто родители должны ответить или подписать до даты.', 'Прочитайте, що потрібно. Часто батьки мають відповісти або підписати до дати.') },
  { id: 'nationella', re: /nationella prov|nationellt prov|provveckan?|prov i (?:matematik|svenska|engelska)/i,
    t: L6('Prov', 'Test', 'امتحان', 'امتحان', 'Контрольная', 'Контрольна'),
    act: L6('Se till att barnet sover och äter ordentligt och kommer i tid. Är barnet sjukt, kontakta skolan.', 'Make sure the child sleeps and eats well and comes on time. If the child is ill, contact the school.', 'تأكد أن الطفل ينام ويأكل جيداً ويصل في الوقت. إذا كان مريضاً، تواصل مع المدرسة.', 'مطمئن شوید کودک خوب می‌خوابد و می‌خورد و به‌موقع می‌رسد. اگر بیمار است با مدرسه تماس بگیرید.', 'Проследите, чтобы ребёнок выспался, поел и пришёл вовремя. Если болен — сообщите в школу.', 'Простежте, щоб дитина виспалася, поїла й прийшла вчасно. Якщо хвора — повідомте школу.') },
];

// ---------- what the parent must do ----------
export const TASKS = [
  { id: 'sign', re: /skriv(?:a|er)? under|underteckna|signera|samtycke|godk[äa]nn(?:a|er)?|medgivande|l[äa]mna (?:in )?(?:den |det )?(?:ifyllda |underskrivna )?(?:lappen|talongen|blanketten|samtyckesblanketten)|fyll(?:a|er)? i (?:lappen|talongen|blanketten|h[äa]lsodeklarationen)|ge (?:ert|ditt) (?:godk[äa]nnande|samtycke)/i,
    t: L6('Skriv under eller ge ditt samtycke', 'Sign or give your consent', 'وقّع أو أعطِ موافقتك', 'امضا کنید یا رضایت دهید', 'Подпишите или дайте согласие', 'Підпишіть або дайте згоду'),
    both: /b[åa]da v[åa]rdnadshavar(?:na|e)/i },
  { id: 'reply', re: /svara(?:r)? (?:senast|innan|f[öo]re|p[åa] (?:detta|meddelandet))|osa\b|o\.s\.a|anm[äa]l(?:a|er)? (?:er|dig|ert barn|barnet|senast)|anm[äa]lan (?:g[öo]rs|ska)|anm[äa]l(?:a|er)? (?:i|via|p[åa]) (?:vklass|schoolsoft|unikum|infomentor|edlevo|tieto|appen|e-tj[äa]nsten)|anm[äa]l[^.\n]{0,40}senast|meddela (?:oss|mentor|l[äa]raren|personalen|f[öo]rskolan|skolan|fritids)|h[öo]r av (?:er|dig)|tacka (?:ja|nej)|vilka som kommer|om ditt barn ska|beh[öo]ver (?:ni|du) fritids|schema(?:t)? f[öo]r (?:lovet|ledigheten)|vistelsetider/i,
    t: L6('Svara skolan', 'Answer the school', 'ردّ على المدرسة', 'به مدرسه پاسخ دهید', 'Ответьте школе', 'Дайте відповідь школі') },
  { id: 'book', re: /boka (?:en )?(?:tid|samtal)|bokningsl[äa]nk|v[äa]lj (?:en )?tid|tidsbokning|boka i (?:vklass|schoolsoft|unikum|infomentor|tieto|edlevo)/i,
    t: L6('Boka en tid', 'Book a time', 'احجز موعداً', 'وقت رزرو کنید', 'Запишитесь на время', 'Запишіться на час') },
  { id: 'pay', re: /swisha|\bswish\b|kostar \d|kostnad(?:en)? (?:[äa]r|blir)|avgift(?:en)? (?:[äa]r|blir)|betala(?:s)? (?:in|till|senast)/i,
    t: L6('Betala', 'Pay', 'ادفع', 'پرداخت کنید', 'Оплатите', 'Оплатіть') },
  { id: 'check', re: /kontrollera (?:ert|ditt|era) barns? (?:h[åa]r|huvud)|kamma igenom|luskam|titta i h[åa]ret/i,
    t: L6('Kontrollera barnets hår (löss)', 'Check your child’s hair (lice)', 'افحص شعر طفلك (قمل)', 'موهای کودک را بررسی کنید (شپش)', 'Проверьте волосы ребёнка (вши)', 'Перевірте волосся дитини (воші)') },
  { id: 'leave', re: /ans[öo]k(?:a|er|an) om ledighet|ledighetsans[öo]kan|beviljas ledighet|ledighet (?:ska )?(?:s[öo]kas|ans[öo]kas)/i,
    t: L6('Ansök om ledighet i förväg', 'Apply for leave in advance', 'قدّم طلب إجازة مسبقاً', 'از قبل درخواست مرخصی بدهید', 'Подайте заявление на отгул заранее', 'Подайте заяву на відгул заздалегідь') },
  { id: 'absence', re: /sjukanm[äa]l|fr[åa]nvaroanm[äa]l|anm[äa]l(?:a|er)? fr[åa]nvaro|anm[äa]l(?:a|er)? (?:sjukdom|om ditt barn [äa]r sjukt)/i,
    t: L6('Anmäl frånvaro när barnet är sjukt', 'Report absence when the child is ill', 'بلّغ عن غياب الطفل عند مرضه', 'غیبت کودک را هنگام بیماری اطلاع دهید', 'Сообщайте об отсутствии, когда ребёнок болен', 'Повідомляйте про відсутність, коли дитина хвора') },
];

// ---------- dates the way schools write them ----------
const WD = { måndag: 1, mandag: 1, tisdag: 2, onsdag: 3, torsdag: 4, fredag: 5, lördag: 6, lordag: 6, söndag: 0, sondag: 0 };
const MONTHS = { januari: 1, februari: 2, mars: 3, april: 4, maj: 5, juni: 6, juli: 7, augusti: 8, september: 9, oktober: 10, november: 11, december: 12, jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, okt: 10, nov: 11, dec: 12 };
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const at = (y, m, d) => { const x = new Date(y, m - 1, d, 12); return x.getMonth() === m - 1 ? x : null; };
const days = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
function isoWeekMonday(year, week) {
  const jan4 = new Date(year, 0, 4, 12);
  const mon = new Date(jan4); mon.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (week - 1) * 7);
  return mon;
}
function isoWeek(d) {
  const t = new Date(d); t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  const w1 = new Date(t.getFullYear(), 0, 4);
  return 1 + Math.round(((t - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7);
}
// The next date with no year written, seen from base (messages talk about the coming weeks).
function nextDate(base, m, d) {
  let x = at(base.getFullYear(), m, d);
  if (x && days(base, x) < -45) x = at(base.getFullYear() + 1, m, d);
  return x;
}

// "Fredag 13/3": when no year is written, take the year in which that date is the named weekday.
// If none fits, keep the date and flag it, so the parent can check with the school.
function withWeekday(word, date, noYear, mon, day, base) {
  if (!word || !date) return [date, {}];
  const want = WD[word.toLowerCase()] ?? WD[word.toLowerCase().replace('å', 'a').replace('ö', 'o')];
  if (want == null || date.getDay() === want) return [date, {}];
  if (noYear) for (const dy of [-1, 1]) { const alt = at(date.getFullYear() + dy, mon, day); if (alt && alt.getDay() === want && Math.abs(days(base, alt)) < 200) return [alt, {}]; }
  return [date, { mismatch: word.toLowerCase() }];
}

/** All dates in a school message, with their position. base: the message date or today. */
export function schoolDates(text, base) {
  const out = [];
  const add = (date, extra0, index, len, extra = {}) => {
    if (typeof extra0 !== 'object' || extra0 === null) { extra = len || {}; len = index; index = extra0; extra0 = {}; }
    extra = { ...extra0, ...extra };
    addRaw(date, index, len, extra);
  };
  const addRaw = (date, index, len, extra = {}) => { if (date && !out.some((o) => index < o.index + o.len && o.index < index + len)) out.push({ date, iso: iso(date), index, len, ...extra }); };
  let m;
  const names = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
  const re1 = new RegExp(`(?:(m[åa]ndag|tisdag|onsdag|torsdag|fredag|l[öo]rdag|s[öo]ndag)(?:en)?\\s+(?:den\\s+)?)?(\\d{1,2})(?::e|:a|e|a)?\\s+(${names})\\.?(?:\\s+(20\\d{2}))?`, 'gi');
  while ((m = re1.exec(text))) add(...withWeekday(m[1], m[4] ? at(+m[4], MONTHS[m[3].toLowerCase()], +m[2]) : nextDate(base, MONTHS[m[3].toLowerCase()], +m[2]), !m[4], MONTHS[m[3].toLowerCase()], +m[2], base), m.index, m[0].length);
  const re0 = /\b(20\d{2})-(\d{2})-(\d{2})\b/g;
  while ((m = re0.exec(text))) add(at(+m[1], +m[2], +m[3]), m.index, m[0].length);
  // "14/3", "den 4/11" (day/month, no year). Not times (10.30) and not fractions in a sum.
  const re2 = /(?:(m[åa]ndag|tisdag|onsdag|torsdag|fredag)(?:en)?\s+)?(?:den\s+)?\b(\d{1,2})\/(\d{1,2})\b(?!\/)/gi;
  while ((m = re2.exec(text))) if (+m[3] >= 1 && +m[3] <= 12) add(...withWeekday(m[1], nextDate(base, +m[3], +m[2]), true, +m[3], +m[2], base), m.index, m[0].length);
  // "vecka 12", "v. 12", "v12": the Monday of that week, and the whole week.
  const re3 = /\b(?:vecka|v\.?)\s?(\d{1,2})\b/gi;
  while ((m = re3.exec(text))) {
    const w = +m[1]; if (w < 1 || w > 53) continue;
    let y = base.getFullYear(); if (w < isoWeek(base) - 8) y += 1;
    add(isoWeekMonday(y, w), m.index, m[0].length, { week: w });
  }
  // "imorgon", "i morgon", "idag"
  const re4 = /\b(i ?morgon|imorn|i dag|idag)\b/gi;
  while ((m = re4.exec(text))) { const d = new Date(base); if (/morgon|morn/i.test(m[1])) d.setDate(d.getDate() + 1); add(d, m.index, m[0].length, { relative: true }); }
  // "på fredag", "nästa tisdag", "fredag" alone: the next such weekday.
  const re5 = /\b(?:(n[äa]sta|p[åa]|denna|kommande)\s+)?(m[åa]ndag|tisdag|onsdag|torsdag|fredag|l[öo]rdag|s[öo]ndag)(?:en)?\b/gi;
  while ((m = re5.exec(text))) {
    const wd = WD[m[2].toLowerCase()];
    const d = new Date(base); let diff = (wd - d.getDay() + 7) % 7; if (diff === 0) diff = 7;
    if (/n[äa]sta/i.test(m[1] || '') && diff < 7 && d.getDay() !== 0 && wd > d.getDay()) diff += 7;
    d.setDate(d.getDate() + diff);
    add(d, m.index, m[0].length, { relative: true });
  }
  return out.sort((a, b) => a.index - b.index);
}

// "kl 9.00", "klockan 18:30", "9.00-12.00", "kl. 8"
const TIME_RE = /(?:kl\.?|klockan)\s*(\d{1,2})(?:[.:](\d{2}))?(?:\s*[-–]\s*(\d{1,2})[.:](\d{2}))?|\b(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})\b/i;
function timeIn(s) {
  const m = s.match(TIME_RE);
  if (!m) return null;
  if (m[1]) return { from: `${pad(m[1])}:${m[2] || '00'}`, to: m[3] ? `${pad(m[3])}:${m[4]}` : null };
  return { from: `${pad(m[5])}:${m[6]}`, to: `${pad(m[7])}:${m[8]}` };
}

// Sentences of a message (messages from school apps have few full stops, so line breaks count too).
function sentences(text) {
  const out = [];
  // A full stop ends a sentence only before a capital letter or a line break, so "kl 15.00",
  // "v. 10" and "ca 13.00" stay inside their sentence.
  const re = /(?:[^\n.!?]|[.!?](?!\s+[A-ZÅÄÖ]|\s*\n|\s*$))+(?:[.!?]+|\n|$)/g;
  let m;
  while ((m = re.exec(text))) { const s = m[0].trim(); if (s.length > 1) out.push({ s, index: m.index }); }
  return out;
}

/** Everything a parent needs from a school message. */
export function readSchool(rawText, base = new Date()) {
  const text = String(rawText || '');
  const dates = schoolDates(text, base);
  const sents = sentences(text);
  const dateNear = (index, len, before = 90) => {
    // A date in the same sentence first, else the nearest one just before (a heading like "Fredag 14/3").
    const inside = dates.filter((d) => d.index >= index && d.index < index + len);
    if (inside.length) return inside[0];
    const prev = dates.filter((d) => d.index < index && index - d.index < before);
    return prev.length ? prev[prev.length - 1] : null;
  };

  // events: prefer a sentence that has its own date; otherwise a date in the next two sentences
  // ("Samtalen hålls vecka 41"), or in a short heading line just above ("Fredag 13/3").
  const events = [];
  for (const ev of EVENTS) {
    const hits = sents.map((x, i) => ({ ...x, i })).filter((x) => ev.re.test(x.s) && !/^om\b/i.test(x.s));
    if (!hits.length) continue;
    const withDate = hits.find((x) => dates.some((d) => d.index >= x.index && d.index < x.index + x.s.length));
    const hit = withDate || hits[0];
    let d = dates.find((x) => x.index >= hit.index && x.index < hit.index + hit.s.length) || null;
    if (!d && ev.id !== 'nationella') for (const nx of sents.slice(hit.i + 1, hit.i + 4)) {
      if (EVENTS.some((o) => o !== ev && o.re.test(nx.s))) break;
      d = dates.find((x) => x.index >= nx.index && x.index < nx.index + nx.s.length && !/(senast|innan|f[öo]re)\s+(den\s+)?$/i.test(text.slice(Math.max(0, x.index - 14), x.index)));
      if (d) break;
    }
    if (!d) {
      const prev = sents[hit.i - 1];
      if (prev && prev.s.length < 32) d = dates.find((x) => x.index >= prev.index && x.index < prev.index + prev.s.length) || null;
    }
    // A test mentioned in passing ("vi pratar om nationella proven") is not an event of its own.
    if (ev.id === 'nationella' && !d) continue;
    const time = timeIn(hit.s) || (sents[hit.i + 1] && !EVENTS.some((o) => o.re.test(sents[hit.i + 1].s)) && !dates.some((x) => x.index >= sents[hit.i + 1].index && x.index < sents[hit.i + 1].index + sents[hit.i + 1].s.length) ? timeIn(sents[hit.i + 1].s) : null);
    const every = hit.s.match(/varje (m[åa]ndag|tisdag|onsdag|torsdag|fredag)/i);
    const everyDay = every ? WD[every[1].toLowerCase()] ?? WD[every[1].toLowerCase().replace('å', 'a')] : null;
    let date = d?.iso || null;
    if (d && d.week && everyDay != null) { const x = new Date(d.date); x.setDate(x.getDate() + ((everyDay + 6) % 7)); date = iso(x); }
    events.push({ id: ev.id, date, mismatch: d?.mismatch || null, week: d?.week || null, time, every: everyDay, quote: hit.s.slice(0, 200) });
  }
  // the same date once: a trip that is also "matsäck" day is one event
  events.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

  // tasks, with their last day
  const tasks = [];
  const deadlineIn = (x) => {
    const dl = x.s.match(/(?:senast|innan|f[öo]re|sista dag(?:en)?(?: [äa]r)?)\s+(.{0,40})/i);
    if (!dl) return null;
    const pos = x.index + x.s.indexOf(dl[0]);
    const d = dates.find((y) => y.index >= pos && y.index < pos + dl[0].length + 5);
    return d ? d.iso : null;
  };
  const mismatchIn = (x) => dates.find((y) => y.mismatch && y.index >= x.index && y.index < x.index + x.s.length)?.mismatch || null;
  for (const tk of TASKS) {
    const hits = sents.filter((x) => tk.re.test(x.s) && !(tk.id === 'reply' && /^om\b/i.test(x.s)));
    if (!hits.length) continue;
    const hit = hits.find((x) => deadlineIn(x)) || hits[0];
    tasks.push({ id: tk.id, deadline: deadlineIn(hit), mismatch: mismatchIn(hit), both: tk.both ? tk.both.test(text) : false, quote: hit.s.slice(0, 200) });
  }
  tasks.sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));

  // things to bring: from sentences that ask to bring something, and from lists under such a sentence
  const bring = [];
  const lines = text.split('\n');
  let inList = false;
  for (const line of lines) {
    const askLine = BRING_RE.test(line);
    const listLine = inList && /^\s*[-•*·–]\s*\S|^\s*\S.{0,40}$/.test(line) && line.trim().length < 60;
    if (askLine || listLine) {
      for (const it of ITEMS) if (it.re.test(line) && !bring.includes(it.id)) bring.push(it.id);
      inList = askLine ? /:\s*$/.test(line.trim()) || line.trim().length < 50 : inList;
    } else inList = false;
  }
  // Some items are needed whatever the wording: swimming → swimwear.
  if (tasks.some((t) => t.id === 'sign') && /blankett|lappen|talong/i.test(text) && !bring.includes('lapp')) bring.push('lapp');
  if (events.some((e) => e.id === 'swim')) for (const id of ['bad', 'handduk']) if (!bring.includes(id)) bring.push(id);
  bring.sort((a, b) => ITEMS.findIndex((x) => x.id === a) - ITEMS.findIndex((x) => x.id === b));

  const firstDate = (x) => x.deadline || x.date;
  const upcoming = [...tasks.filter((x) => x.deadline), ...events.filter((x) => x.date)]
    .filter((x) => days(base, new Date(firstDate(x) + 'T12:00:00')) >= 0)
    .sort((a, b) => firstDate(a).localeCompare(firstDate(b)));
  return { events, tasks, bring, next: upcoming[0] || null };
}

export const isSchoolLike = (text) => /v[åa]rdnadshavare|f[öo]r[äa]ldrar|mentor|klassl[äa]rare|pedagog|rektor|fritids|f[öo]rskolan|skolan|klassen|eleverna|\bbarnen\b|avdelningen/i.test(text);
