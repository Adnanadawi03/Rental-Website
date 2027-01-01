// دالة Supabase Edge: ترسل لكل مستخدم تنبيهات دفعاته (من بياناته هو) على أجهزته المسجّلة.
// تُشغَّل يومياً من pg_cron (انظر supabase/supabase-cron.sql). الأسرار: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import webpush from "npm:web-push@3.6.7";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VPUB = Deno.env.get("VAPID_PUBLIC_KEY") ?? "";
const VPRIV = Deno.env.get("VAPID_PRIVATE_KEY") ?? "";
const SUBJ = Deno.env.get("VAPID_SUBJECT") ?? "mailto:admin@example.com";
const CRON = Deno.env.get("CRON_SECRET") ?? "";
const TZ = "Asia/Amman";

// ---------- نفس منطق الحساب الموجود في الموقع ----------
const p = (n: number) => String(n).padStart(2, "0");
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
const U = (i: string) => { const [a, b, c] = i.split("-").map(Number); return Date.UTC(a, b - 1, c); };
const days = (a: string, b: string) => Math.round((U(a) - U(b)) / 864e5);
const nf = (n: number) => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
function addM(i: string, n: number) {
  const [y, m, d] = i.split("-").map(Number);
  const t = new Date(y, m - 1 + n, 1);
  const l = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return t.getFullYear() + "-" + p(t.getMonth() + 1) + "-" + p(Math.min(d, l));
}
function calc(c: any, S: any, t: string) {
  const o: any = { ...c, val: 0, rec: 0, part: 0, next: "", left: null, st: "فارغة", owed: 0 };
  if (!c.tenant) return o;
  const rent = +c.rent || 0, cy = +c.cycle || 0;
  o.val = rent * cy;
  o.rec = (S.payments ?? []).filter((x: any) => x.code === c.code && (!c.start || x.date >= c.start))
    .reduce((s: number, x: any) => s + +x.amount, 0);
  if (!cy || !rent || !c.firstDue) { o.st = "ناقص بيانات"; return o; }
  const cnt = Math.floor(o.rec / o.val + 1e-9);
  o.part = o.rec - cnt * o.val;
  o.next = addM(c.firstDue, cy * cnt);
  o.left = days(o.next, t);
  o.st = o.left < 0 ? "متأخرة" : o.left <= (S.alertPay ?? 1) ? "مستحقة قريباً" : "سارية";
  let dc = 0; while (dc < 600 && addM(c.firstDue, dc * cy) <= t) dc++;
  o.owed = Math.max(0, dc * cy * rent - o.rec);
  return o;
}
function digest(S: any, t: string) {
  const le = +(S.lateEvery ?? 1); // من الإعدادات: 0 = متوقف، وإلا كل كم يوم
  const items = (S.contracts ?? []).map((c: any) => calc(c, S, t));
  const when = (x: any) => x.left === 0 ? "اليوم" : x.left === 1 ? "غداً" : "بعد " + x.left + " أيام";
  const amt = (x: any) => nf(x.owed > 0 ? x.owed : x.val - x.part);
  const CUR: any = { USD: "دولار", ILS: "شيكل", SAR: "ريال سعودي", AED: "درهم إماراتي", KWD: "دينار كويتي", QAR: "ريال قطري", EGP: "جنيه مصري", IQD: "دينار عراقي", EUR: "يورو", SYP: "ليرة سورية" };
  const cur = (x: any) => CUR[x.cur] ?? "دينار";
  const soon = items.filter((x: any) => x.st === "مستحقة قريباً").sort((a: any, b: any) => a.left - b.left);
  const late = items.filter((x: any) => x.st === "متأخرة" && le > 0 && (Math.abs(x.left) - 1) % le === 0)
    .sort((a: any, b: any) => a.left - b.left);
  const lines = [
    ...late.map((x: any) => `${x.tenant} (${x.code}) متأخرة ${Math.abs(x.left)} يوم - ${amt(x)} ${cur(x)}`),
    ...soon.map((x: any) => `${x.tenant} (${x.code}) ${when(x)} - ${amt(x)} ${cur(x)}`),
  ];
  return { late: late.length, soon: soon.length, lines };
}

// نرسل فقط لخدمات الإشعارات المعروفة، حتى لا تُستعمل الدالة لضرب روابط عشوائية
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;
const okEndpoint = (e: string) => { try { const u = new URL(e); return u.protocol === "https:" && PUSH_HOSTS.test(u.hostname); } catch { return false; } };

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (!CRON || req.headers.get("x-cron-secret") !== CRON) return new Response("unauthorized", { status: 401 });
  if (!VPUB || !VPRIV) return json({ error: "missing VAPID keys" }, 500);
  const dry = new URL(req.url).searchParams.get("dry") === "1"; // dry=1: يحسب فقط ولا يرسل
  webpush.setVapidDetails(SUBJ, VPUB, VPRIV);
  const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });

  const [r1, r2] = await Promise.all([
    sb.from("rent_data").select("user_id,json"),
    sb.from("push_subs").select("user_id,endpoint,sub"),
  ]);
  if (r1.error || r2.error) return json({ error: (r1.error || r2.error)!.message }, 500);

  const byUser = new Map<string, any[]>();
  for (const s of r2.data ?? []) {
    if (!byUser.has(s.user_id)) byUser.set(s.user_id, []);
    byUser.get(s.user_id)!.push(s);
  }

  const t = today();
  const stats: any = { users: 0, withAlerts: 0, sent: 0, failed: 0, removed: 0, dry };
  for (const row of r1.data ?? []) {
    const devices = byUser.get(row.user_id);
    if (!devices?.length) continue;
    stats.users++;
    let S: any; try { S = JSON.parse(row.json); } catch { continue; }
    // بيانات تالفة عند مستخدم واحد لا توقف إشعارات الباقين
    let d: ReturnType<typeof digest>; try { d = digest(S, t); } catch { stats.failed++; continue; }
    if (!d.lines.length) continue;
    stats.withAlerts++;
    if (dry) continue;
    const title = d.late && d.soon ? `Renty: ${d.late} متأخرة، ${d.soon} مستحقة قريباً`
      : d.late ? `Renty: ${d.late} دفعة متأخرة` : `Renty: ${d.soon} دفعة مستحقة قريباً`;
    const shown = d.lines.slice(0, 6), more = d.lines.length - shown.length;
    const payload = JSON.stringify({ title, body: shown.join("\n") + (more > 0 ? `\nو${more} أخرى...` : ""), tag: "rent-daily" });
    for (const dev of devices) {
      if (!okEndpoint(dev.sub?.endpoint)) { stats.failed++; continue; }
      try { await webpush.sendNotification(dev.sub, payload, { TTL: 86400 }); stats.sent++; }
      catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await sb.from("push_subs").delete().eq("user_id", row.user_id).eq("endpoint", dev.endpoint);
          stats.removed++;
        } else { stats.failed++; stats.err = `${e?.statusCode ?? ""} ${String(e?.body ?? e?.message ?? e).slice(0, 200)}`; }
      }
    }
  }
  return json(stats);
});
