-- ============================================================================
-- KHAIR INTERNATIONAL — PRODUCTION SECURITY & DATA PATCH
-- Execute this idempotent script in Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1. REMOVE AUTO-EDITOR PRIVILEGE ESCALATION ON PUBLIC SIGNUP
-- Prevents arbitrary Supabase Auth signups from auto-receiving EDITOR privileges.
-- Staff accounts must be explicitly granted roles in public.profiles / public.user_roles by SUPER_ADMIN.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 2. TIGHTEN AUDIT LOG INSERT POLICY (No anonymous log forging)
DROP POLICY IF EXISTS "Admin insert activity logs" ON public.admin_activity_logs;
CREATE POLICY "Admin insert activity logs"
  ON public.admin_activity_logs
  FOR INSERT
  WITH CHECK (public.is_editor_or_above());

-- 3. RESTRICT UNPUBLISHED DRAFT TRANSLATIONS FROM PUBLIC ANON READS
DROP POLICY IF EXISTS "Public read page_translations" ON public.page_translations;
CREATE POLICY "Public read page_translations"
  ON public.page_translations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.pages p
      WHERE p.id = page_id AND (p.is_published = true OR public.is_editor_or_above())
    )
  );

DROP POLICY IF EXISTS "Public read homepage_section_translations" ON public.homepage_section_translations;
CREATE POLICY "Public read homepage_section_translations"
  ON public.homepage_section_translations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.homepage_sections s
      WHERE s.id = section_id AND (s.is_visible = true OR public.is_editor_or_above())
    )
  );

DROP POLICY IF EXISTS "Public read department_translations" ON public.department_translations;
CREATE POLICY "Public read department_translations"
  ON public.department_translations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.departments d
      WHERE d.id = department_id AND (d.is_published = true OR public.is_editor_or_above())
    )
  );

DROP POLICY IF EXISTS "Public read doctor_translations" ON public.doctor_translations;
CREATE POLICY "Public read doctor_translations"
  ON public.doctor_translations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.doctors d
      WHERE d.id = doctor_id AND (d.is_published = true OR public.is_editor_or_above())
    )
  );

DROP POLICY IF EXISTS "Public read gallery_image_translations" ON public.gallery_image_translations;
CREATE POLICY "Public read gallery_image_translations"
  ON public.gallery_image_translations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.gallery_images g
      WHERE g.id = image_id AND (g.is_published = true OR public.is_editor_or_above())
    )
  );

-- 4. UPDATE VERIFIED PHONE & WHATSAPP NUMBER TO +91 94473 60870
UPDATE public.site_settings
SET
  phone_primary = '+91 94473 60870',
  whatsapp_number = '+91 94473 60870',
  updated_at = timezone('utc', now());

UPDATE public.seo_metadata
SET
  description = replace(description, '+91 94473 60670', '+91 94473 60870'),
  og_image = CASE
    WHEN og_image LIKE '%homepage-mockup%' THEN '/images/hero/hero-ayurveda-still-life.jpg'
    ELSE og_image
  END,
  updated_at = timezone('utc', now());
