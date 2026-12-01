# Brevhjälpen

**Förstå brev från myndigheter.** Fotografera brevet, så förklarar appen på lätt svenska, arabiska eller engelska vad brevet handlar om, vad du ska göra och när.

> Pilot. Inte en officiell app från någon kommun eller myndighet.

## Vad appen gör

- **Läser brevet på telefonen.** Text­igenkänning (OCR, svensk modell) körs i appen. Bilden skickas aldrig till någon server.
- **Förstår vilket brev det är.** Avsändare (Skatteverket, Försäkringskassan, CSN, Arbetsförmedlingen, Migrationsverket, Kronofogden, vården, kommunen, inkasso) och 16 vanliga brevtyper.
- **Hittar det viktiga.** Sista dag (även "inom tre veckor"), mötestid och plats, belopp, OCR-nummer med kontroll av kontrollsiffran, bankgiro, plusgiro och ärendenummer.
- **Säger vad du ska göra.** Steg för steg, med en förklaring som alltid hänvisar till datumet i ditt eget brev.
- **Hjälper dig komma ihåg.** Lägg sista dagen i kalendern med påminnelse, spara en kort sammanfattning, lyssna på förklaringen.
- **Förklarar svåra ord.** Ordlista med 44 vanliga myndighetsord.
- **Kommunprofil.** Kommunens kontaktcenter visas direkt i appen (Västerås och Eskilstuna finns med).
- **Integritet.** Inga konton, ingen spårning, personnummer döljs automatiskt.
- **Tillgänglighet.** Skärmläsare, tangentbord, större text, mörkt läge och höger-till-vänster för arabiska.

---

## بالعربي: إزاي المشروع شغال

### الفكرة

تطبيق مجاني يصوّر الجواب الرسمي، ويقرأه **على الموبايل نفسه**، ويشرح:
- الجواب ده من مين وعن إيه
- المطلوب منك إيه، خطوة بخطوة
- آخر ميعاد، والمبلغ، ورقم الـ OCR، ورقم الملف

الشرح بثلاث لغات: سويدي مبسّط، وعربي، وإنجليزي. ولأن مافيش أي بيانات بتخرج من الموبايل، الموضوع آمن من ناحية GDPR.

### شكل الملفات

```
www/                    التطبيق كله (HTML/CSS/JS عادي، من غير build)
  index.html
  css/app.css
  js/app.js             الشاشات والتنقل والتقويم والقراءة بالصوت
  js/analyzer.js        تحليل الجواب: الجهة، النوع، المواعيد، المبالغ، OCR
  js/content.js         أنواع الجوابات والشرح والقاموس وبيانات البلديات (٣ لغات)
  js/i18n.js            نصوص الواجهة
  js/ocr.js             قراءة النص من الصورة (Tesseract) على الجهاز
  js/samples.js         جوابات وهمية للتجربة
  vendor/               محرك القراءة + بيانات اللغة السويدية (بيشتغل من غير إنترنت)
  sw.js, manifest.webmanifest   نسخة الويب تشتغل كتطبيق (PWA) ومن غير نت
android/                مشروع Android (Capacitor)
test/                   اختبارات التحليل
.github/workflows/      رفع نسخة الويب + بناء ملف APK أوتوماتيك
```

### التشغيل

**نسخة الويب:** كل `push` على `main` بيشغّل الاختبارات وبيرفع الموقع على GitHub Pages:
`https://mohkhalifa90.github.io/brevhjalpen/`

> أول مرة بس: في الريبو روح على **Settings ← Pages** واختار **Source: GitHub Actions**.

**تطبيق Android:** كل `push` بيبني ملف APK. آخر نسخة موجودة دايماً على اللينك ده:
`https://github.com/mohkhalifa90/brevhjalpen/releases/latest/download/Brevhjalpen.apk`

**على الكمبيوتر:**
```bash
npm install
npm test          # اختبارات التحليل
npm run serve     # افتح http://localhost:8080
```

### إضافة بلدية جديدة

افتح `www/js/content.js` وضيف البلدية في `KOMMUNER`: الاسم، ورقم السنترال، والموقع، ونص المساعدة باللغات الثلاث.

### إضافة نوع جواب جديد

ضيفه في `LETTER_TYPES` في نفس الملف: الكلمات اللي بيتعرف بيها، والشرح والخطوات باللغات الثلاث. الاختبارات بتتأكد إن كل نوع ليه ترجمة كاملة.

### الخطوة الجاية: المرحلة التانية

لما بلدية تدفع، ممكن نضيف شرح ذكي بالذكاء الاصطناعي **اختياري**، مستضاف في السويد (مثلاً Berget AI)، ويتم:
- إخفاء الرقم الشخصي والأسماء على الجهاز قبل الإرسال
- بموافقة المستخدم
- مع عقد معالجة بيانات (personuppgiftsbiträdesavtal) مع البلدية
