-- ============================================================================
-- KHAIR INTERNATIONAL — PRODUCTION SECURITY & RLS HARDENING (v2)
-- Execute this 100% idempotent script in Supabase Dashboard > SQL Editor.
-- Safe to re-run multiple times; supersedes production_security_patch.sql.
-- ============================================================================

-- ============================================================================
-- 1. REMOVE AUTO-EDITOR PRIVILEGE ESCALATION ON PUBLIC AUTH SIGNUP
-- ============================================================================
-- Staff accounts must be explicitly granted roles in public.profiles /
-- public.user_roles by a SUPER_ADMIN (never auto-provisioned on signup).
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- ============================================================================
-- 2. HARDEN ROLE-CHECK HELPER FUNCTIONS (STABLE + FIXED search_path)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid() AND role IN ('SUPER_ADMIN', 'ADMIN')
    ) OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('SUPER_ADMIN', 'ADMIN')
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid() AND role = 'SUPER_ADMIN'
    ) OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'SUPER_ADMIN'
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_editor_or_above()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid() AND role IN ('SUPER_ADMIN', 'ADMIN', 'EDITOR')
    ) OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('SUPER_ADMIN', 'ADMIN', 'EDITOR')
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- 3. DROP DIRECT ANON INSERT POLICIES ON PATIENT FORMS
-- ============================================================================
-- Public appointment & contact forms submit through server-side Next.js API
-- routes using the service-role client (enforcing rate limiting, honeypot,
-- and Zod validation). Direct anonymous PostgREST inserts are disallowed.
DROP POLICY IF EXISTS "Public insert appointments" ON public.appointments;
DROP POLICY IF EXISTS "Public insert contact_submissions" ON public.contact_submissions;

-- ============================================================================
-- 4. ENSURE PUBLIC READ POLICIES FOR PUBLISHED CONTENT REMAIN INTACT
-- ============================================================================
DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
    ON public.site_settings
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public read published pages" ON public.pages;
CREATE POLICY "Public read published pages"
    ON public.pages
    FOR SELECT
    USING (is_published = true OR public.is_editor_or_above());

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

DROP POLICY IF EXISTS "Public read published homepage_sections" ON public.homepage_sections;
CREATE POLICY "Public read published homepage_sections"
    ON public.homepage_sections
    FOR SELECT
    USING (is_visible = true OR public.is_editor_or_above());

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

DROP POLICY IF EXISTS "Public read published departments" ON public.departments;
CREATE POLICY "Public read published departments"
    ON public.departments
    FOR SELECT
    USING (is_published = true OR public.is_editor_or_above());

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

DROP POLICY IF EXISTS "Public read published doctors" ON public.doctors;
CREATE POLICY "Public read published doctors"
    ON public.doctors
    FOR SELECT
    USING (is_published = true OR public.is_editor_or_above());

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

DROP POLICY IF EXISTS "Public read gallery_categories" ON public.gallery_categories;
CREATE POLICY "Public read gallery_categories"
    ON public.gallery_categories
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public read gallery_category_translations" ON public.gallery_category_translations;
CREATE POLICY "Public read gallery_category_translations"
    ON public.gallery_category_translations
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public read published gallery_images" ON public.gallery_images;
CREATE POLICY "Public read published gallery_images"
    ON public.gallery_images
    FOR SELECT
    USING (is_published = true OR public.is_editor_or_above());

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

DROP POLICY IF EXISTS "Public read navigation_items" ON public.navigation_items;
CREATE POLICY "Public read navigation_items"
    ON public.navigation_items
    FOR SELECT
    USING (is_published = true OR public.is_editor_or_above());

DROP POLICY IF EXISTS "Public read navigation_translations" ON public.navigation_translations;
CREATE POLICY "Public read navigation_translations"
    ON public.navigation_translations
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.navigation_items n
            WHERE n.id = navigation_id AND (n.is_published = true OR public.is_editor_or_above())
        )
    );

DROP POLICY IF EXISTS "Public read seo_metadata" ON public.seo_metadata;
CREATE POLICY "Public read seo_metadata"
    ON public.seo_metadata
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public read social_links" ON public.social_links;
CREATE POLICY "Public read social_links"
    ON public.social_links
    FOR SELECT
    USING (is_active = true OR public.is_editor_or_above());

-- ============================================================================
-- 5. GRANULAR RBAC POLICIES (SPLIT BROAD "FOR ALL" POLICIES)
--    - SELECT / INSERT / UPDATE: public.is_editor_or_above()
--    - DELETE:                   public.is_admin() ONLY
--    - site_settings writes:     public.is_admin() ONLY
-- ============================================================================

-- 5a. site_settings (Admin+ only for writes)
DROP POLICY IF EXISTS "Admin manage site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin insert site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin update site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin delete site_settings" ON public.site_settings;

CREATE POLICY "Admin insert site_settings"
    ON public.site_settings FOR INSERT
    WITH CHECK (public.is_admin());
CREATE POLICY "Admin update site_settings"
    ON public.site_settings FOR UPDATE
    USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete site_settings"
    ON public.site_settings FOR DELETE
    USING (public.is_admin());

-- 5b. pages & page_translations
DROP POLICY IF EXISTS "Admin manage pages" ON public.pages;
DROP POLICY IF EXISTS "Staff select pages" ON public.pages;
DROP POLICY IF EXISTS "Staff insert pages" ON public.pages;
DROP POLICY IF EXISTS "Staff update pages" ON public.pages;
DROP POLICY IF EXISTS "Admin delete pages" ON public.pages;

CREATE POLICY "Staff select pages"
    ON public.pages FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert pages"
    ON public.pages FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update pages"
    ON public.pages FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete pages"
    ON public.pages FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Staff select page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Staff insert page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Staff update page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Admin delete page_translations" ON public.page_translations;

CREATE POLICY "Staff select page_translations"
    ON public.page_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert page_translations"
    ON public.page_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update page_translations"
    ON public.page_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete page_translations"
    ON public.page_translations FOR DELETE USING (public.is_admin());

-- 5c. homepage_sections & homepage_section_translations
DROP POLICY IF EXISTS "Admin manage homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Staff select homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Staff insert homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Staff update homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Admin delete homepage_sections" ON public.homepage_sections;

CREATE POLICY "Staff select homepage_sections"
    ON public.homepage_sections FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert homepage_sections"
    ON public.homepage_sections FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update homepage_sections"
    ON public.homepage_sections FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete homepage_sections"
    ON public.homepage_sections FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Staff select homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Staff insert homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Staff update homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Admin delete homepage_section_translations" ON public.homepage_section_translations;

CREATE POLICY "Staff select homepage_section_translations"
    ON public.homepage_section_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert homepage_section_translations"
    ON public.homepage_section_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update homepage_section_translations"
    ON public.homepage_section_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete homepage_section_translations"
    ON public.homepage_section_translations FOR DELETE USING (public.is_admin());

-- 5d. departments & department_translations
DROP POLICY IF EXISTS "Admin manage departments" ON public.departments;
DROP POLICY IF EXISTS "Staff select departments" ON public.departments;
DROP POLICY IF EXISTS "Staff insert departments" ON public.departments;
DROP POLICY IF EXISTS "Staff update departments" ON public.departments;
DROP POLICY IF EXISTS "Admin delete departments" ON public.departments;

CREATE POLICY "Staff select departments"
    ON public.departments FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert departments"
    ON public.departments FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update departments"
    ON public.departments FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete departments"
    ON public.departments FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Staff select department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Staff insert department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Staff update department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Admin delete department_translations" ON public.department_translations;

CREATE POLICY "Staff select department_translations"
    ON public.department_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert department_translations"
    ON public.department_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update department_translations"
    ON public.department_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete department_translations"
    ON public.department_translations FOR DELETE USING (public.is_admin());

-- 5e. doctors & doctor_translations
DROP POLICY IF EXISTS "Admin manage doctors" ON public.doctors;
DROP POLICY IF EXISTS "Staff select doctors" ON public.doctors;
DROP POLICY IF EXISTS "Staff insert doctors" ON public.doctors;
DROP POLICY IF EXISTS "Staff update doctors" ON public.doctors;
DROP POLICY IF EXISTS "Admin delete doctors" ON public.doctors;

CREATE POLICY "Staff select doctors"
    ON public.doctors FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert doctors"
    ON public.doctors FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update doctors"
    ON public.doctors FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete doctors"
    ON public.doctors FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Staff select doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Staff insert doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Staff update doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Admin delete doctor_translations" ON public.doctor_translations;

CREATE POLICY "Staff select doctor_translations"
    ON public.doctor_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert doctor_translations"
    ON public.doctor_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update doctor_translations"
    ON public.doctor_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete doctor_translations"
    ON public.doctor_translations FOR DELETE USING (public.is_admin());

-- 5f. gallery_categories & gallery_category_translations
DROP POLICY IF EXISTS "Admin manage gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Staff select gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Staff insert gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Staff update gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Admin delete gallery_categories" ON public.gallery_categories;

CREATE POLICY "Staff select gallery_categories"
    ON public.gallery_categories FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_categories"
    ON public.gallery_categories FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_categories"
    ON public.gallery_categories FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_categories"
    ON public.gallery_categories FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Staff select gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Staff insert gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Staff update gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Admin delete gallery_category_translations" ON public.gallery_category_translations;

CREATE POLICY "Staff select gallery_category_translations"
    ON public.gallery_category_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_category_translations"
    ON public.gallery_category_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_category_translations"
    ON public.gallery_category_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_category_translations"
    ON public.gallery_category_translations FOR DELETE USING (public.is_admin());

-- 5g. gallery_images & gallery_image_translations
DROP POLICY IF EXISTS "Admin manage gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Staff select gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Staff insert gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Staff update gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Admin delete gallery_images" ON public.gallery_images;

CREATE POLICY "Staff select gallery_images"
    ON public.gallery_images FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_images"
    ON public.gallery_images FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_images"
    ON public.gallery_images FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_images"
    ON public.gallery_images FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Staff select gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Staff insert gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Staff update gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Admin delete gallery_image_translations" ON public.gallery_image_translations;

CREATE POLICY "Staff select gallery_image_translations"
    ON public.gallery_image_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_image_translations"
    ON public.gallery_image_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_image_translations"
    ON public.gallery_image_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_image_translations"
    ON public.gallery_image_translations FOR DELETE USING (public.is_admin());

-- 5h. navigation_items & navigation_translations
DROP POLICY IF EXISTS "Admin manage navigation" ON public.navigation_items;
DROP POLICY IF EXISTS "Staff select navigation_items" ON public.navigation_items;
DROP POLICY IF EXISTS "Staff insert navigation_items" ON public.navigation_items;
DROP POLICY IF EXISTS "Staff update navigation_items" ON public.navigation_items;
DROP POLICY IF EXISTS "Admin delete navigation_items" ON public.navigation_items;

CREATE POLICY "Staff select navigation_items"
    ON public.navigation_items FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert navigation_items"
    ON public.navigation_items FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update navigation_items"
    ON public.navigation_items FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete navigation_items"
    ON public.navigation_items FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Staff select navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Staff insert navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Staff update navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Admin delete navigation_translations" ON public.navigation_translations;

CREATE POLICY "Staff select navigation_translations"
    ON public.navigation_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert navigation_translations"
    ON public.navigation_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update navigation_translations"
    ON public.navigation_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete navigation_translations"
    ON public.navigation_translations FOR DELETE USING (public.is_admin());

-- 5i. seo_metadata
DROP POLICY IF EXISTS "Admin manage seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Staff select seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Staff insert seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Staff update seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Admin delete seo_metadata" ON public.seo_metadata;

CREATE POLICY "Staff select seo_metadata"
    ON public.seo_metadata FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert seo_metadata"
    ON public.seo_metadata FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update seo_metadata"
    ON public.seo_metadata FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete seo_metadata"
    ON public.seo_metadata FOR DELETE USING (public.is_admin());

-- 5j. social_links
DROP POLICY IF EXISTS "Admin manage social_links" ON public.social_links;
DROP POLICY IF EXISTS "Staff select social_links" ON public.social_links;
DROP POLICY IF EXISTS "Staff insert social_links" ON public.social_links;
DROP POLICY IF EXISTS "Staff update social_links" ON public.social_links;
DROP POLICY IF EXISTS "Admin delete social_links" ON public.social_links;

CREATE POLICY "Staff select social_links"
    ON public.social_links FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert social_links"
    ON public.social_links FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update social_links"
    ON public.social_links FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete social_links"
    ON public.social_links FOR DELETE USING (public.is_admin());

-- 5k. media_assets
DROP POLICY IF EXISTS "Admin manage media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Staff select media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Staff insert media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Staff update media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Admin delete media_assets" ON public.media_assets;

CREATE POLICY "Staff select media_assets"
    ON public.media_assets FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert media_assets"
    ON public.media_assets FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update media_assets"
    ON public.media_assets FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete media_assets"
    ON public.media_assets FOR DELETE USING (public.is_admin());

-- 5l. appointments & appointment_notes
DROP POLICY IF EXISTS "Staff read & manage appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff select appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff insert appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff update appointments" ON public.appointments;
DROP POLICY IF EXISTS "Admin delete appointments" ON public.appointments;

CREATE POLICY "Staff select appointments"
    ON public.appointments FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert appointments"
    ON public.appointments FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update appointments"
    ON public.appointments FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete appointments"
    ON public.appointments FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Staff read & manage appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Staff select appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Staff insert appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Staff update appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Admin delete appointment_notes" ON public.appointment_notes;

CREATE POLICY "Staff select appointment_notes"
    ON public.appointment_notes FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert appointment_notes"
    ON public.appointment_notes FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update appointment_notes"
    ON public.appointment_notes FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete appointment_notes"
    ON public.appointment_notes FOR DELETE USING (public.is_admin());

-- 5m. contact_submissions
DROP POLICY IF EXISTS "Staff read & manage contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Staff select contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Staff insert contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Staff update contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Admin delete contact_submissions" ON public.contact_submissions;

CREATE POLICY "Staff select contact_submissions"
    ON public.contact_submissions FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert contact_submissions"
    ON public.contact_submissions FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update contact_submissions"
    ON public.contact_submissions FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete contact_submissions"
    ON public.contact_submissions FOR DELETE USING (public.is_admin());

-- ============================================================================
-- 6. IMMUTABLE AUDIT LOGS (SERVICE-ROLE INSERT ONLY, ADMIN+ SELECT ONLY)
-- ============================================================================
DROP POLICY IF EXISTS "Admin insert activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Admin read activity logs" ON public.admin_activity_logs;
CREATE POLICY "Admin read activity logs"
    ON public.admin_activity_logs
    FOR SELECT
    USING (public.is_admin());

-- ============================================================================
-- 7. USER PROFILES & ROLES (SUPER_ADMIN MANAGEMENT)
-- ============================================================================
DROP POLICY IF EXISTS "User can view own profile" ON public.profiles;
CREATE POLICY "User can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Super admin can manage profiles" ON public.profiles;
CREATE POLICY "Super admin can manage profiles"
    ON public.profiles FOR ALL
    USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "User can view own roles" ON public.user_roles;
CREATE POLICY "User can view own roles"
    ON public.user_roles FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Super admin can manage user_roles" ON public.user_roles;
CREATE POLICY "Super admin can manage user_roles"
    ON public.user_roles FOR ALL
    USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- ============================================================================
-- 8. HELPFUL PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_appointments_created_at
    ON public.appointments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at
    ON public.contact_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_folder
    ON public.media_assets(folder);

-- ============================================================================
-- 9. AUTOMATIC updated_at TRIGGERS (IDEMPOTENT)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc', now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DO $$
DECLARE
    tbl TEXT;
    tables_with_updated_at TEXT[] := ARRAY[
        'profiles',
        'user_roles',
        'site_settings',
        'pages',
        'page_translations',
        'homepage_sections',
        'homepage_section_translations',
        'departments',
        'department_translations',
        'doctors',
        'doctor_translations',
        'gallery_categories',
        'gallery_category_translations',
        'gallery_images',
        'gallery_image_translations',
        'appointments',
        'contact_submissions',
        'media_assets',
        'navigation_items',
        'navigation_translations',
        'seo_metadata',
        'social_links'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables_with_updated_at LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
        EXECUTE format(
            'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
            tbl,
            tbl
        );
    END LOOP;
END $$;

-- ============================================================================
-- END OF PRODUCTION HARDENING v2
-- ============================================================================
