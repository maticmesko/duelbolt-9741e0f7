create or replace function public.match_ctx(_uid uuid, _match uuid, _qi int default null)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  p public.profiles;
  m public.matches;
  r public.match_rounds;
  n int;
begin
  select * into p from public.profiles where user_id = _uid;
  if p.id is null then
    return jsonb_build_object('profile', null);
  end if;
  select * into m from public.matches where id = _match;
  if m.id is not null and _qi is not null and _qi >= 0 then
    n := coalesce(array_length(m.question_ids, 1), 0);
    if n > 0 and (m.mode = 'floor' or _qi < n) then
      insert into public.match_rounds (match_id, q_index, question_id, option_order)
      values (m.id, _qi, m.question_ids[(_qi % n) + 1],
              (select array_agg(x order by random()) from generate_series(0, 3) x)::int2[])
      on conflict (match_id, q_index) do nothing;
      select * into r from public.match_rounds where match_id = m.id and q_index = _qi;
    end if;
  end if;
  return jsonb_build_object(
    'profile', to_jsonb(p),
    'priv', (select to_jsonb(v) from public.player_private v where v.profile_id = p.id),
    'match', case when m.id is null then null else to_jsonb(m) end,
    'players', coalesce((select jsonb_agg(to_jsonb(x) order by x.seat) from public.match_players x where x.match_id = m.id), '[]'::jsonb),
    'answers', coalesce((select jsonb_agg(to_jsonb(a) order by a.q_index, a.seat) from public.match_answers a where a.match_id = m.id), '[]'::jsonb),
    'round', case when r.match_id is null then null else to_jsonb(r) end,
    'question', (select to_jsonb(q) from public.questions q where q.id = r.question_id)
  );
end
$$;

revoke all on function public.match_ctx(uuid, uuid, int) from public, anon, authenticated;
grant execute on function public.match_ctx(uuid, uuid, int) to service_role;