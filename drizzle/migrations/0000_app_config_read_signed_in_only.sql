DROP POLICY IF EXISTS "config: everyone reads" ON public.app_config;

CREATE POLICY "config: signed-in players read" ON public.app_config
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IS NOT NULL);