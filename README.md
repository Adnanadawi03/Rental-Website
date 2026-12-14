# نظام إدارة الإيجارات

موقع ثابت (ملف index.html واحد) لإدارة الشقق والمستأجرين والدفعات وتصدير كشف Excel لكل مستأجر.

## ملاحظات
- البيانات تُحفظ في متصفح كل مستخدم (localStorage) ولا تُرسل لأي خادم.
- من الإعدادات انسخ النسخة الاحتياطية بشكل دوري.
- مفتاح التخزين: `rent-v2`. وبيانات الشقق الأولية موجودة في المتغير `DEF` داخل index.html.

## النشر على GitHub
```bash
git init
git add .
git commit -m "Rent manager"
git branch -M main
git remote add origin https://github.com/USERNAME/rent-manager.git
git push -u origin main
```

## النشر على Render
1. ادخل إلى render.com ثم New ثم Static Site.
2. اربط حساب GitHub واختر المستودع.
3. Build Command: اتركه فارغاً. Publish Directory: `.`
4. اضغط Create Static Site وانتظر الرابط.

(الملف render.yaml جاهز أيضاً: New ثم Blueprint، واختر المستودع.)

## بديل مجاني: GitHub Pages
Settings ثم Pages ثم Branch: main و Folder: /(root).

## الحفظ الدائم المجاني (Supabase)
الخطة المجانية لا تطلب بطاقة. بعد الإعداد تُحفظ بياناتك على السحابة وتفتحها من أي جهاز بحسابك.

1. افتح supabase.com وسجّل ثم New project (اختر كلمة مرور لقاعدة البيانات واحفظها، وأقرب منطقة).
2. من القائمة SQL Editor ثم New query، الصق محتوى الملف `supabase.sql` واضغط Run.
3. من Project Settings ثم API انسخ Project URL ومفتاح anon (يسمى أيضاً publishable key).
4. في index.html ابحث عن `SUPABASE_URL` و`SUPABASE_KEY` والصق القيمتين بين علامتي الاقتباس.
5. ارفع التعديل إلى GitHub فيتحدث Render تلقائياً.
6. لتسهيل الدخول: Authentication ثم Sign In / Providers ثم Email، وعطّل Confirm email (أو أبقه وأكّد من بريدك).
7. افتح الموقع واضغط «إنشاء حساب جديد» بالبريد وكلمة مرور.
8. بعد إنشاء حسابك: Authentication ثم Sign In / Providers وعطّل Allow new users to sign up حتى لا يسجل غيرك.

مفتاح anon ليس سراً، والحماية تأتي من سياسة RLS الموجودة في `supabase.sql`. لا تضع مفتاح service_role في الموقع أبداً.
أول دخول يرفع بياناتك الحالية في المتصفح إلى السحابة.

تنبيه: المشاريع المجانية في Supabase تتوقف مؤقتاً بعد أسبوع بلا نشاط، وتعود بضغطة Restore من لوحتهم دون ضياع بيانات. فتح الموقع مرة أسبوعياً يمنع ذلك.

## النشر على GitHub Pages (مجاني)
هذا المجلد لا يحتوي أي بيانات شخصية، فيصح أن يكون المستودع Public.
1. أنشئ مستودعاً على GitHub وارفع الملفات.
2. Settings ثم Pages، واختر Branch: main وFolder: /(root) ثم Save.
3. بعد دقيقة يظهر رابط `https://USERNAME.github.io/rent-manager/`.

## تحميل بيانات شققك بعد أول دخول
الملف `seed-data.json` (خارج المستودع، لا ترفعه إلى GitHub):
1. ادخل الموقع بحسابك.
2. الإعدادات ثم صندوق النسخة الاحتياطية: امسح النص والصق محتوى seed-data.json.
3. اضغط «استعادة من النص». تُحفظ البيانات في Supabase تلقائياً.

## إشعارات الجوال (تعمل والتطبيق مسكّر)
الملفات: push.js وsw.js وmanifest.webmanifest والأيقونات (في الموقع)، وnotify.mjs و.github/workflows/rent-notify.yml (يرسل كل يوم 9:00 صباحاً بتوقيت عمّان، قبل موعد الدفعة بعدد «أيام التنبيه»).
1. شغّل `supabase-push.sql` في SQL Editor مرة واحدة.
2. في GitHub: Settings ثم Secrets and variables ثم Actions، وأضف: SUPABASE_URL وSUPABASE_KEY وAPP_EMAIL وAPP_PASSWORD (حسابك في الموقع) وVAPID_PUBLIC_KEY وVAPID_PRIVATE_KEY.
3. لتوليد مفاتيح VAPID جديدة: `npx web-push generate-vapid-keys` وضع العام أيضاً في push.js (VAPID_PUBLIC).
4. اختبر: تبويب Actions ثم rent-notify ثم Run workflow.
5. على الجوال: افتح الموقع وادخل ثم الإعدادات ثم «تفعيل على هذا الجهاز». في الآيفون ثبّت الموقع على الشاشة الرئيسية أولاً.
