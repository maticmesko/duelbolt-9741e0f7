create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('daily-cleanup', '14 3 * * *', $$select public.daily_cleanup()$$);