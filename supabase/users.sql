-- 1) شغّله مرة واحدة الآن: الحسابات الحالية لا يُطلب منها تغيير كلمة المرور
update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data,'{}'::jsonb) || '{"pw_changed":true}';

-- 2) بعد إعادة تعيين كلمة مرور مستخدم: لإجباره على تغييرها (ضع بريده وأزل علامتي التعليق)
-- update auth.users set raw_user_meta_data = raw_user_meta_data - 'pw_changed' where email = 'user@example.com';
