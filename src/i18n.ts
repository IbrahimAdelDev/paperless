export type Lang = 'ar' | 'en';

const ar = {
  docs: 'المستندات', folders: 'المجلدات', search: 'بحث', settings: 'الإعدادات',
  scan: 'مسح مستند', scanSub: 'الكاميرا بتلقط حواف الورقة لوحدها', importPhotos: 'استيراد من الصور', importSub: 'اختر صورة أو أكثر', addPages: 'إضافة صفحات',
  all: 'الكل', fav: 'المفضلة', invoice: 'فواتير', contract: 'عقود', study: 'دراسة', cert: 'شهادات', other: 'أخرى',
  emptyTitle: 'امسح أول ورقة', emptyBody: 'وجّه الكاميرا على أي مستند، وPaperless هيقصّه ويقرأ نصه العربي والإنجليزي ويرتّبه لك.',
  emptyFilter: 'لا توجد مستندات هنا بعد', newFolder: 'مجلد جديد', folderName: 'اسم المجلد', noFolder: 'بدون مجلد',
  rename: 'تغيير الاسم', move: 'نقل إلى مجلد', addFav: 'إضافة للمفضلة', delFav: 'إزالة من المفضلة', del: 'حذف', delDoc: 'نقل إلى المحذوفات',
  share: 'مشاركة', sharePdf: 'مشاركة PDF', sharePdfSub: 'النص داخله قابل للبحث والنسخ', print: 'طباعة', copyAll: 'نسخ النص كله', more: 'المزيد', text: 'النص', image: 'الصورة',
  copy: 'نسخ', copied: 'اتنسخ', rotate: 'تدوير', sharePage: 'مشاركة الصفحة كصورة', pageUp: 'تقديم الصفحة', pageDown: 'تأخير الصفحة', delPage: 'حذف الصفحة', reread: 'إعادة قراءة النص',
  reading: 'جارٍ قراءة النص', queued: 'في انتظار القراءة', readFail: 'تعذّرت قراءة النص', noText: 'لا يوجد نص في هذه الصفحة', editHint: 'اضغط على النص لتعديله',
  highlight: 'تحديد النص', tapLine: 'اضغط على أي سطر لنسخه',
  searchHint: 'ابحث داخل مستنداتك', searchEmpty: 'اكتب كلمة من أي ورقة', searchEmptyBody: 'رقم فاتورة، اسم شخص، أو بند في عقد. البحث يتجاهل التشكيل والهمزات.', noResults: 'لا توجد نتائج لـ',
  appearance: 'المظهر', auto: 'تلقائي', light: 'فاتح', dark: 'داكن', language: 'اللغة', arabic: 'العربية', english: 'English',
  autoOcr: 'قراءة النص تلقائيًا', autoOcrSub: 'بعد كل مسح، على الجهاز وبدون إنترنت', autoName: 'تسمية ذكية', autoNameSub: 'اسم المستند ونوعه من محتواه',
  lock: 'قفل بالبصمة', lockSub: 'أو برمز الجهاز', lockNA: 'فعّل قفل الشاشة على جهازك أولًا', unlock: 'فتح القفل', locked: 'Paperless مقفل', reading2: 'القراءة والتنظيم', privacy: 'الخصوصية والتخزين',
  storage: 'المساحة المستخدمة', trash: 'المحذوفات', trashSub: 'تُحذف نهائيًا بعد 30 يومًا', restore: 'استعادة', delForever: 'حذف نهائي', emptyTrash: 'إفراغ المحذوفات', trashEmpty: 'لا توجد محذوفات',
  confirmForever: 'حذف نهائي؟', confirmForeverBody: 'لا يمكن التراجع عن هذه الخطوة.', confirmPage: 'حذف هذه الصفحة؟', delFolder: 'حذف المجلد', delFolderBody: 'المستندات نفسها ستبقى بدون مجلد.',
  local: 'مستنداتك محفوظة على جهازك، والتطبيق لا يرفع منها شيئًا.', cancel: 'إلغاء', save: 'حفظ', done: 'تم', back: 'رجوع', deleted: 'نُقل إلى المحذوفات', undo: 'تراجع', restored: 'تمت الاستعادة',
  preparing: 'جارٍ تجهيز الملف', importing: 'جارٍ إضافة الصفحات', failed: 'حدث خطأ، حاول مرة أخرى', appOnly: 'هذه الخطوة تعمل داخل التطبيق على الموبايل', newDoc: 'مستند', demo: 'معاينة بمستندات تجريبية', demoReset: 'ما تضيفه هنا يُمسح عند إغلاق الصفحة', camDenied: 'اسمح للتطبيق باستخدام الكاميرا من إعدادات الجهاز',
  credit: 'Project initiated & engineered by', role: 'Project Lead · Backend Developer · Web Developer', prev: 'الصفحة السابقة', next: 'الصفحة التالية', clear: 'مسح', sortNew: 'الأحدث', sortName: 'بالاسم', sort: 'ترتيب',
};
const en: typeof ar = {
  docs: 'Documents', folders: 'Folders', search: 'Search', settings: 'Settings',
  scan: 'Scan document', scanSub: 'The camera finds the page edges', importPhotos: 'Import from Photos', importSub: 'Pick one photo or more', addPages: 'Add pages',
  all: 'All', fav: 'Favorites', invoice: 'Invoices', contract: 'Contracts', study: 'Study', cert: 'Certificates', other: 'Other',
  emptyTitle: 'Scan your first page', emptyBody: 'Point the camera at any document. Paperless crops it, reads its Arabic and English text, and files it.',
  emptyFilter: 'No documents here yet', newFolder: 'New folder', folderName: 'Folder name', noFolder: 'No folder',
  rename: 'Rename', move: 'Move to folder', addFav: 'Add to favorites', delFav: 'Remove from favorites', del: 'Delete', delDoc: 'Move to Trash',
  share: 'Share', sharePdf: 'Share PDF', sharePdfSub: 'Its text can be searched and copied', print: 'Print', copyAll: 'Copy all text', more: 'More', text: 'Text', image: 'Image',
  copy: 'Copy', copied: 'Copied', rotate: 'Rotate', sharePage: 'Share page as image', pageUp: 'Move page earlier', pageDown: 'Move page later', delPage: 'Delete page', reread: 'Read text again',
  reading: 'Reading text', queued: 'Waiting to be read', readFail: 'Could not read the text', noText: 'No text on this page', editHint: 'Tap the text to edit it',
  highlight: 'Highlight text', tapLine: 'Tap any line to copy it',
  searchHint: 'Search inside your documents', searchEmpty: 'Type a word from any page', searchEmptyBody: 'An invoice number, a name, or a clause in a contract. Arabic diacritics and hamzas are ignored.', noResults: 'No results for',
  appearance: 'Appearance', auto: 'Automatic', light: 'Light', dark: 'Dark', language: 'Language', arabic: 'العربية', english: 'English',
  autoOcr: 'Read text automatically', autoOcrSub: 'After every scan, on device and offline', autoName: 'Smart naming', autoNameSub: 'Name and type taken from the content',
  lock: 'Biometric lock', lockSub: 'Or your device passcode', lockNA: 'Set a screen lock on your device first', unlock: 'Unlock', locked: 'Paperless is locked', reading2: 'Reading and organizing', privacy: 'Privacy and storage',
  storage: 'Storage used', trash: 'Trash', trashSub: 'Deleted for good after 30 days', restore: 'Restore', delForever: 'Delete forever', emptyTrash: 'Empty Trash', trashEmpty: 'Trash is empty',
  confirmForever: 'Delete forever?', confirmForeverBody: 'This cannot be undone.', confirmPage: 'Delete this page?', delFolder: 'Delete folder', delFolderBody: 'Its documents stay, without a folder.',
  local: 'Your documents are stored on your device. The app uploads nothing.', cancel: 'Cancel', save: 'Save', done: 'Done', back: 'Back', deleted: 'Moved to Trash', undo: 'Undo', restored: 'Restored',
  preparing: 'Preparing the file', importing: 'Adding pages', failed: 'Something went wrong. Try again', appOnly: 'This step works in the phone app', newDoc: 'Document', demo: 'Preview with sample documents', demoReset: 'What you add here clears when you close the page', camDenied: 'Allow camera access in your device settings',
  credit: 'Project initiated & engineered by', role: 'Project Lead · Backend Developer · Web Developer', prev: 'Previous page', next: 'Next page', clear: 'Clear', sortNew: 'Newest', sortName: 'By name', sort: 'Sort',
};
export type Strings = typeof ar;
export const strings: Record<Lang, Strings> = { ar, en };

export function pagesLabel(n: number, lang: Lang) {
  if (lang === 'en') return n === 1 ? '1 page' : `${n} pages`;
  return n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : n <= 10 ? `${n} صفحات` : `${n} صفحة`;
}
export const ofLabel = (i: number, n: number, lang: Lang) => (lang === 'ar' ? `${i} من ${n}` : `${i} of ${n}`);
export const comma = (lang: Lang) => (lang === 'ar' ? '، ' : ', ');
export function docsLabel(n: number, lang: Lang) {
  if (lang === 'en') return n === 1 ? '1 document' : `${n} documents`;
  return n === 0 ? 'فارغ' : n === 1 ? 'مستند واحد' : n === 2 ? 'مستندان' : n <= 10 ? `${n} مستندات` : `${n} مستندًا`;
}
export function dateLabel(t: number, lang: Lang) {
  return new Date(t).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' });
}
export function sizeLabel(b: number, lang: Lang) {
  const mb = b / 1048576;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} ${lang === 'ar' ? 'ميجابايت' : 'MB'}`;
}
