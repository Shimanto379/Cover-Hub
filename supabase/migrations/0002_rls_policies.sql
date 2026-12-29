-- Enable Row Level Security on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.template_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Server-verified admin helper
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  );
$$;

-- profiles: users can read/update only their own row; admins can read all profiles
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- categories: public read, admin write
CREATE POLICY "categories_select_all"
  ON public.categories FOR SELECT
  USING (true);

CREATE POLICY "categories_admin_insert"
  ON public.categories FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_update"
  ON public.categories FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_delete"
  ON public.categories FOR DELETE
  USING (public.is_admin());

-- templates: public read for published, admin full access
CREATE POLICY "templates_select_published_or_admin"
  ON public.templates FOR SELECT
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "templates_admin_insert"
  ON public.templates FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "templates_admin_update"
  ON public.templates FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "templates_admin_delete"
  ON public.templates FOR DELETE
  USING (public.is_admin());

-- template_versions: public read for published parent template, admin full access
CREATE POLICY "template_versions_select_published_or_admin"
  ON public.template_versions FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.templates t
      WHERE t.id = template_versions.template_id
        AND t.status = 'published'
    )
  );

CREATE POLICY "template_versions_admin_insert"
  ON public.template_versions FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "template_versions_admin_update"
  ON public.template_versions FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "template_versions_admin_delete"
  ON public.template_versions FOR DELETE
  USING (public.is_admin());

-- designs: strict owner-only access (admins CANNOT read private user designs)
CREATE POLICY "designs_select_own"
  ON public.designs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "designs_insert_own"
  ON public.designs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "designs_update_own"
  ON public.designs FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "designs_delete_own"
  ON public.designs FOR DELETE
  USING (auth.uid() = user_id);

-- assets: strict owner-only access
CREATE POLICY "assets_select_own"
  ON public.assets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "assets_insert_own"
  ON public.assets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "assets_update_own"
  ON public.assets FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "assets_delete_own"
  ON public.assets FOR DELETE
  USING (auth.uid() = user_id);

-- reports: users can insert & read their own; admins can read & update all
CREATE POLICY "reports_select_own_or_admin"
  ON public.reports FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reports_insert_own"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "reports_admin_update"
  ON public.reports FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- audit_logs: admin read & insert only (immutable log)
CREATE POLICY "audit_logs_admin_select"
  ON public.audit_logs FOR SELECT
  USING (public.is_admin());

CREATE POLICY "audit_logs_admin_insert"
  ON public.audit_logs FOR INSERT
  WITH CHECK (public.is_admin());
