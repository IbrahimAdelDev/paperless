# Paperless

ماسح مستندات للأندرويد والآيفون: مسح بالكاميرا، قراءة النص العربي والإنجليزي بدون إنترنت، تنظيم وبحث، وتصدير PDF قابل للبحث.

## البناء على GitHub

كل push على `main` بيبني النسختين ويحطهم في صفحة [Releases](https://github.com/IbrahimAdelDev/paperless/releases/latest):

- `Paperless.apk` للأندرويد: نزّله على الموبايل وثبّته.
- `Paperless-unsigned.ipa` للآيفون: محتاج توقيع الأول.

لنسخة جديدة منفصلة، غيّر `version` في `app.json` قبل الـpush.

الـAPK موقّع بمفتاح تجريبي، والنشر على Google Play محتاج مفتاح خاص بيك وملف AAB.
الـIPA غير موقّع، فمش هيتثبت على آيفون غير بعد توقيعه بحساب Apple، والنشر على App Store محتاج حساب Apple Developer مدفوع.

## أوامر

| الأمر | بيعمل إيه |
|---|---|
| `npm install` | تنزيل المكتبات |
| `npm run typecheck` | فحص الكود |
| `npm run web` | معاينة في المتصفح بمستندات تجريبية |
| `npm run build:ocr` | إعادة بناء محرك القراءة `assets/ocr/ocr.html` |

## الملفات

- `src/screens` الشاشات، `src/ui.tsx` العناصر المشتركة، `src/theme.ts` الألوان والخط
- `src/Glass.tsx` الزجاج: Liquid Glass الأصلي على iOS 26 فأحدث، وبديل بضبابية ولمعة على أندرويد
- `src/capture.ts` الماسح (ML Kit على أندرويد، VisionKit على iOS)
- `src/ocrQueue.ts` و `scripts/ocr-page.js` قراءة النص (Tesseract)
- `src/store.ts` و `src/files.ts` البيانات والتخزين
- الملفات اللي آخرها `.web` لمعاينة المتصفح فقط
