-- שפת ממשק לכל משתמש באפליקציית השטח: 'he' (ברירת מחדל לכולם) או 'ru'.
-- רק אדמין יכול לשנות (לפי ההרשאות הקיימות על profiles). מותר להריץ שוב – בטוח.
alter table public.profiles add column if not exists lang text not null default 'he';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_lang_chk') then
    alter table public.profiles add constraint profiles_lang_chk check (lang in ('he', 'ru'));
  end if;
end $$;
