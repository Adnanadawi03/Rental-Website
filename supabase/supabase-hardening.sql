-- تشديد الحماية: شغّله مرة في SQL Editor (آمن لإعادة التشغيل)
alter table rent_data enable row level security;
alter table push_subs enable row level security;
revoke all on rent_data, push_subs from anon;

-- حد لحجم البيانات حتى لا يملأ أحد قاعدة البيانات
alter table rent_data drop constraint if exists rent_data_size;
alter table rent_data add constraint rent_data_size check (octet_length(json) <= 5000000) not valid;

alter table push_subs drop constraint if exists push_subs_shape;
alter table push_subs add constraint push_subs_shape check (
  endpoint like 'https://%' and length(endpoint) <= 1000
  and sub->>'endpoint' = endpoint and length(sub::text) <= 3000
) not valid;

-- للمراجعة: يجب أن تظهر سياسة واحدة لكل جدول، ولا شيء غيرها
select tablename, policyname, roles, qual, with_check from pg_policies where schemaname = 'public';
