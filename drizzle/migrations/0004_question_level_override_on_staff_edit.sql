create or replace function public.questions_level_override()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.level is distinct from old.level and auth.uid() is not null then
    new.level_override := true;
  end if;
  return new;
end $$;
revoke execute on function public.questions_level_override() from public, anon, authenticated;
create trigger questions_level_override before update on public.questions
  for each row execute function public.questions_level_override();