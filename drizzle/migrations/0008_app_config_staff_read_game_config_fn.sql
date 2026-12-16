CREATE OR REPLACE FUNCTION public.game_config()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  select cfg #- '{bots,skillAdj}' from public.app_config where id = 1;
$$;

REVOKE EXECUTE ON FUNCTION public.game_config() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.game_config() TO authenticated, service_role;

DROP POLICY IF EXISTS "config: signed-in players read" ON public.app_config;

CREATE POLICY "config: staff read" ON public.app_config
  FOR SELECT TO authenticated
  USING ((select public.is_staff((select auth.uid()))));