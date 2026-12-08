-- ============================================================================
-- Sterling Advisory — Safe & Repeatable Security Hardening Migration (001)
-- Do NOT run automatically; review and execute manually in Supabase SQL Editor.
-- ============================================================================

-- 1. Extend public.leads safely to match application fields & idempotency
ALTER TABLE public.leads
    ADD COLUMN IF NOT EXISTS business_type TEXT,
    ADD COLUMN IF NOT EXISTS timeline TEXT,
    ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '',
    ADD COLUMN IF NOT EXISTS request_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS leads_request_id_unique_idx
    ON public.leads (request_id)
    WHERE request_id IS NOT NULL;

-- 2. Non-recursive SECURITY DEFINER admin check helpers
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role IN ('SUPER_ADMIN', 'ADMIN')
    );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'SUPER_ADMIN'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- 3. Trigger to prevent ordinary users from escalating roles on public.profiles
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Allow SQL Editor (postgres / supabase_admin), service_role, and SUPER_ADMIN
    IF current_user IN ('postgres', 'supabase_admin')
       OR session_user IN ('postgres', 'supabase_admin')
       OR current_setting('request.jwt.claim.role', true) = 'service_role'
       OR auth.role() = 'service_role' THEN
        RETURN NEW;
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF NEW.role IS DISTINCT FROM 'VIEWER' AND NOT public.is_super_admin() THEN
            RAISE EXCEPTION 'Unauthorized role assignment';
        END IF;
    ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_super_admin() THEN
            RAISE EXCEPTION 'Unauthorized role modification';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
    BEFORE INSERT OR UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_role_escalation();

-- 4. Enable Row Level Security on profiles and leads
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 5. Recreate non-recursive policies on public.profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own viewer profile" ON public.profiles;
CREATE POLICY "Users can insert own viewer profile"
    ON public.profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id AND role = 'VIEWER');

DROP POLICY IF EXISTS "Users can update own profile without role change" ON public.profiles;
CREATE POLICY "Users can update own profile without role change"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id OR public.is_super_admin())
    WITH CHECK (auth.uid() = id OR public.is_super_admin());

-- 6. Recreate strict policies on public.leads
DROP POLICY IF EXISTS "Admins can view leads" ON public.leads;
CREATE POLICY "Admins can view leads"
    ON public.leads
    FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update leads" ON public.leads;
CREATE POLICY "Admins can update leads"
    ON public.leads
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Allow public lead submission" ON public.leads;
CREATE POLICY "Allow public lead submission"
    ON public.leads
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (status = 'NEW');
