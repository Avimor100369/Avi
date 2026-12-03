-- השלמת דיווח שנשלח חלקית (תמונות/פרטים) – רק על ידי הקבלן שדיווח, ורק כל עוד הדיווח לא אושר/נדחה.
-- הקבלן לא מקבל הרשאת עדכון כללית לטבלה (כדי שלא יוכל לשנות אישור, שם קבלן וכו'). מותר להריץ שוב – בטוח.
do $outer$
declare tp text; td text;
begin
  select format_type(atttypid, atttypmod) into tp from pg_attribute where attrelid = 'public.reports'::regclass and attname = 'photos';
  select format_type(atttypid, atttypmod) into td from pg_attribute where attrelid = 'public.reports'::regclass and attname = 'details';
  execute format($f$
    create or replace function public.contractor_complete_report(p_report_id text, p_photos text, p_details text)
    returns integer language plpgsql security definer set search_path = public as $b$
    declare n integer;
    begin
      update public.reports
         set photos = p_photos::%s, details = p_details::%s
       where report_id::text = p_report_id
         and contractor_name = public.my_contractor()
         and approval_status is null;
      get diagnostics n = row_count;
      return n;
    end $b$;
  $f$, tp, td);
end $outer$;

revoke all on function public.contractor_complete_report(text, text, text) from public, anon;
grant execute on function public.contractor_complete_report(text, text, text) to authenticated;
