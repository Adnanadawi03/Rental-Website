// notify.mjs: من أول يوم تدخل فيه الدفعة فترة «أيام التذكير» في إعدادات الموقع وحتى موعدها، يبعتلك تذكير كل يوم
// طرق الإرسال (بالأولوية): Push على الجوال، تيليجرام، CallMeBot، OpenWA. الأولى المفعّلة بالمتغيرات هي اللي تُستخدم.
import fs from 'node:fs';

const {
  SUPABASE_URL, SUPABASE_KEY, APP_EMAIL, APP_PASSWORD,
  VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT,
  TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID,
  CALLMEBOT_PHONE, CALLMEBOT_APIKEY,
  OPENWA_URL = 'http://localhost:2785', OPENWA_KEY, SESSION_ID, TO_CHAT,
  STATELESS = '0',           // 1 = بدون ملف حالة (للتشغيل على GitHub Actions)
  STATE_FILE = new URL('./sent.json', import.meta.url).pathname,
} = process.env;

const PUSH = !!VAPID_PRIVATE_KEY;
const TG = !PUSH && !!TELEGRAM_BOT_TOKEN;
const CMB = !PUSH && !TG && !!CALLMEBOT_APIKEY;
const need = { SUPABASE_URL, SUPABASE_KEY, APP_EMAIL, APP_PASSWORD,
  ...(PUSH ? { VAPID_PUBLIC_KEY } : TG ? { TELEGRAM_CHAT_ID } : CMB ? { CALLMEBOT_PHONE } : { OPENWA_KEY, SESSION_ID, TO_CHAT }) };
for (const [k, v] of Object.entries(need)) if (!v) { console.error('متغير ناقص: ' + k); process.exit(1); }

// ---------- نفس منطق الحساب الموجود في الموقع ----------
const p = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const U = i => { const [a, b, c] = i.split('-').map(Number); return Date.UTC(a, b - 1, c); };
const days = (a, b) => Math.round((U(a) - U(b)) / 864e5);
const fd = i => i ? i.split('-').reverse().join('/') : '';
const nf = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
function addM(i, n) {
  const [y, m, d] = i.split('-').map(Number);
  const t = new Date(y, m - 1 + n, 1);
  const l = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(Math.min(d, l));
}
function calc(c, S) {
  const o = { ...c, val: 0, rec: 0, part: 0, next: '', left: null, st: 'فارغة' };
  if (!c.tenant) return o;
  const pay = S.payments.filter(x => x.code === c.code);
  o.val = (+c.rent || 0) * (+c.cycle || 0);
  o.rec = pay.filter(x => !c.start || x.date >= c.start).reduce((s, x) => s + +x.amount, 0);
  if (!c.cycle || !c.rent || !c.firstDue) { o.st = 'ناقص بيانات'; return o; }
  const cnt = Math.floor(o.rec / o.val + 1e-9);
  o.part = o.rec - cnt * o.val;
  o.next = addM(c.firstDue, c.cycle * cnt);
  o.left = days(o.next, today());
  { let dc = 0; while (dc < 600 && addM(c.firstDue, dc * +c.cycle) <= today()) dc++; o.owed = Math.max(0, dc * +c.cycle * +c.rent - o.rec); }
  o.st = o.left < 0 ? 'متأخرة' : o.left <= (S.alertPay ?? 1) ? 'مستحقة قريباً' : 'سارية';
  return o;
}

// ---------- Supabase: تسجيل الدخول وقراءة البيانات (نفس حسابك في الموقع) ----------
let AUTH = {};
async function loadData() {
  const lr = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
    method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: APP_EMAIL, password: APP_PASSWORD }),
  });
  const login = await lr.json();
  if (!lr.ok) throw new Error('فشل تسجيل الدخول: ' + (login.error_description || login.msg || lr.status));
  AUTH = { token: login.access_token };
  const rr = await fetch(SUPABASE_URL + '/rest/v1/rent_data?select=json&user_id=eq.' + login.user.id, {
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + AUTH.token },
  });
  const rows = await rr.json();
  if (!rr.ok) throw new Error('فشل قراءة البيانات: ' + JSON.stringify(rows));
  if (!rows.length) throw new Error('لا توجد بيانات لهذا الحساب');
  return JSON.parse(rows[0].json);
}

// ---------- الإرسال ----------
let webpush, subs;
async function sendPush(text) {
  if (!webpush) {
    const m = await import('web-push');
    webpush = m.default ?? m;
    webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:' + APP_EMAIL, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  }
  const H = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + AUTH.token };
  if (!subs) {
    const r = await fetch(SUPABASE_URL + '/rest/v1/push_subs?select=endpoint,sub', { headers: H });
    if (!r.ok) throw new Error('فشل قراءة push_subs (هل شغّلت supabase.sql؟): ' + (await r.text()).slice(0, 200));
    subs = await r.json();
  }
  if (!subs.length) throw new Error('لا يوجد جهاز مشترك. فعّل الإشعارات من إعدادات الموقع على الجوال.');
  const [title, ...rest] = text.replace(/\*/g, '').split('\n');
  const payload = JSON.stringify({ title, body: rest.join('\n').trim() });
  let ok = 0;
  for (const s of [...subs]) {
    try { await webpush.sendNotification(s.sub, payload); ok++; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) {
        await fetch(SUPABASE_URL + '/rest/v1/push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'DELETE', headers: H });
        subs = subs.filter(x => x !== s);
      } else console.error('خطأ Push:', e.statusCode || '', e.body || e.message);
    }
  }
  if (!ok) throw new Error('فشل إرسال الإشعار لكل الأجهزة');
}
async function send(text) {
  if (PUSH) return sendPush(text);
  let r;
  if (TG) {
    r = await fetch('https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: text.replace(/\*/g, '') }) });
  } else if (CMB) {
    r = await fetch('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(CALLMEBOT_PHONE) + '&apikey=' + encodeURIComponent(CALLMEBOT_APIKEY) + '&text=' + encodeURIComponent(text));
  } else {
    r = await fetch(`${OPENWA_URL}/api/sessions/${SESSION_ID}/messages/send-text`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-API-Key': OPENWA_KEY },
      body: JSON.stringify({ chatId: TO_CHAT, text }) });
  }
  if (!r.ok) throw new Error('فشل الإرسال: ' + r.status + ' ' + (await r.text()).slice(0, 200));
}

// ---------- التشغيل ----------
const S = await loadData();
S.contracts ||= []; S.payments ||= [];
let sent = {};
if (STATELESS !== '1') try { sent = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch {}

const all = S.contracts.map(c => calc(c, S));
const when = x => x.left === 0 ? 'اليوم' : x.left === 1 ? 'غداً' : 'بعد ' + x.left + ' أيام';
const tail = x => (x.phone ? `\nالهاتف: ${x.phone}` : '');
const todo = [];
const lateEvery = +(S.lateEvery ?? 1); // من الإعدادات: 0 = متوقف، وإلا كل كم يوم
const amt = x => nf(x.owed > 0 ? x.owed : x.val - x.part);
for (const x of all) {
  // بدون ملف حالة: نبعت يوم دخول الدفعة فترة التنبيه بالضبط (مرة وحدة)
  const enters = true; // تذكير يومي طوال فترة «أيام التذكير» المحددة في الموقع
  if (x.st === 'مستحقة قريباً' && enters) todo.push({ key: `${x.code}|${x.next}|soon|${today()}`,
    text: `🟠 *تذكير بدفعة إيجار*\n${x.tenant} (${x.code}) - ${x.building} ${x.flat}\nالموعد: ${fd(x.next)} (${when(x)})\nالمبلغ المطلوب: ${amt(x)} دينار` + tail(x) });
  if (x.st === 'متأخرة' && lateEvery > 0 && (Math.abs(x.left) - 1) % lateEvery === 0) todo.push({ key: `${x.code}|${x.next}|late|${today()}`,
    text: `🔴 *دفعة متأخرة*\n${x.tenant} (${x.code}) - ${x.building} ${x.flat}\nكانت مستحقة: ${fd(x.next)} (متأخرة ${Math.abs(x.left)} يوم)\nالمتبقي عليه: ${amt(x)} دينار` + tail(x) });
}

let n = 0;
for (const t of todo) {
  if (sent[t.key]) continue;
  await send(t.text);
  if (STATELESS !== '1') { sent[t.key] = today(); fs.writeFileSync(STATE_FILE, JSON.stringify(sent, null, 1)); }
  n++;
  await new Promise(r => setTimeout(r, 4000));
}
console.log(n ? `تم إرسال ${n} إشعار.` : 'لا توجد دفعات جديدة للتنبيه.');
