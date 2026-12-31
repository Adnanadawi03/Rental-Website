-- جدولة يومية: تستدعي دالة notify كل يوم 06:00 UTC = 9:00 صباحاً بتوقيت عمّان.
-- قبل التشغيل: فعّل الإضافتين pg_cron و pg_net من Database ثم Extensions،
-- وغيّر PUT_CRON_SECRET_HERE إلى نفس قيمة السر CRON_SECRET الذي أضفته للدالة.
select cron.schedule(
  'rent-notify-daily',
  '0 6 * * *',
  $$
  select net.http_post(
    url := 'https://lpdihpqtkozwqgtjgqxv.supabase.co/functions/v1/smooth-function',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'PUT_CRON_SECRET_HERE'),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);

-- للمراجعة بعد يوم:  select * from cron.job_run_details order by start_time desc limit 5;
-- لإيقاف الجدولة:    select cron.unschedule('rent-notify-daily');
