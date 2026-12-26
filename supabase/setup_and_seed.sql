-- ============================================================================
-- KHAIR INTERNATIONAL — SUPABASE DATABASE SETUP & SEED SCRIPT
-- Master Architecture: Tables, RLS, Indexes, Triggers, and Multilingual Seed Data
-- Safe to execute in Supabase SQL Editor (Idempotent)
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS & DOMAINS (IF NOT EXISTS)
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'appointment_status') THEN
        CREATE TYPE appointment_status AS ENUM ('New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'submission_status') THEN
        CREATE TYPE submission_status AS ENUM ('New', 'Contacted', 'Archived');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role_type') THEN
        CREATE TYPE user_role_type AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR');
    END IF;
END $$;

-- 3. PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role_type NOT NULL DEFAULT 'EDITOR',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 4. USER ROLES TABLE
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role_type NOT NULL DEFAULT 'EDITOR',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_user_role UNIQUE (user_id, role)
);

-- 5. SITE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_name TEXT NOT NULL DEFAULT 'KHAIR International',
    tagline TEXT DEFAULT 'Your Journey Back to Wellbeing',
    sub_tagline TEXT DEFAULT 'Kottakkal Heritage Ayurveda and Integrated Rehabilitation',
    phone_primary TEXT NOT NULL DEFAULT '+91 89215 46584',
    phone_secondary TEXT DEFAULT NULL,
    whatsapp_number TEXT NOT NULL DEFAULT '+91 89215 46584',
    email TEXT NOT NULL DEFAULT 'info@khairhealthcare.in',
    address_line TEXT NOT NULL DEFAULT 'Kondotty / Kottakkal, Malappuram, Kerala, India',
    location_details TEXT DEFAULT 'Close to Calicut International Airport',
    google_maps_url TEXT DEFAULT 'https://maps.google.com/?q=Kottakkal+Malappuram+Kerala',
    default_locale TEXT NOT NULL DEFAULT 'en',
    enabled_locales TEXT[] NOT NULL DEFAULT ARRAY['en', 'hi', 'ar'],
    logo_url TEXT DEFAULT '/images/branding/khair-logo-full.png',
    emblem_url TEXT DEFAULT '/images/branding/khair-emblem.png',
    favicon_url TEXT DEFAULT '/favicon.ico',
    footer_text TEXT DEFAULT '© 2026 KHAIR Healthcare Centre. All Rights Reserved.',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 6. PAGES TABLE
CREATE TABLE IF NOT EXISTS public.pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 7. PAGE TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.page_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    content JSONB DEFAULT '{}'::jsonb,
    meta_title TEXT,
    meta_description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_page_locale UNIQUE (page_id, locale)
);

-- 8. HOMEPAGE SECTIONS TABLE
CREATE TABLE IF NOT EXISTS public.homepage_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section_key TEXT NOT NULL UNIQUE,
    is_visible BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0,
    image_url TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 9. HOMEPAGE SECTION TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.homepage_section_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section_id UUID NOT NULL REFERENCES public.homepage_sections(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    cta_label TEXT,
    cta_link TEXT,
    content JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_section_locale UNIQUE (section_id, locale)
);

-- 10. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    icon TEXT NOT NULL DEFAULT 'Activity',
    featured_image TEXT,
    gallery_images TEXT[] DEFAULT ARRAY[]::TEXT[],
    sort_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 11. DEPARTMENT TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.department_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    name TEXT NOT NULL,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    treatments JSONB DEFAULT '[]'::jsonb,
    meta_title TEXT,
    meta_description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_department_locale UNIQUE (department_id, locale)
);

-- 12. DOCTORS TABLE
CREATE TABLE IF NOT EXISTS public.doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    photo_url TEXT,
    experience_years INT NOT NULL DEFAULT 5,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 13. DOCTOR TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.doctor_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    name TEXT NOT NULL,
    specialization TEXT NOT NULL,
    qualifications TEXT NOT NULL,
    biography TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_doctor_locale UNIQUE (doctor_id, locale)
);

-- 14. GALLERY CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.gallery_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 15. GALLERY CATEGORY TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.gallery_category_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES public.gallery_categories(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_gallery_cat_locale UNIQUE (category_id, locale)
);

-- 16. GALLERY IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.gallery_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES public.gallery_categories(id) ON DELETE SET NULL,
    image_url TEXT NOT NULL,
    cloudinary_public_id TEXT,
    width INT,
    height INT,
    sort_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 17. GALLERY IMAGE TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.gallery_image_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    image_id UUID NOT NULL REFERENCES public.gallery_images(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    title TEXT NOT NULL,
    caption TEXT,
    alt_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_gallery_img_locale UNIQUE (image_id, locale)
);

-- 18. APPOINTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference_no TEXT NOT NULL UNIQUE,
    patient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    preferred_date DATE NOT NULL,
    preferred_time TEXT,
    message TEXT,
    status appointment_status NOT NULL DEFAULT 'New',
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 19. APPOINTMENT NOTES TABLE
CREATE TABLE IF NOT EXISTS public.appointment_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 20. CONTACT SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.contact_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT,
    message TEXT NOT NULL,
    status submission_status NOT NULL DEFAULT 'New',
    internal_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 21. MEDIA ASSETS TABLE (Cloudinary tracked)
CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    public_id TEXT NOT NULL UNIQUE,
    secure_url TEXT NOT NULL,
    format TEXT,
    bytes BIGINT,
    width INT,
    height INT,
    folder TEXT NOT NULL DEFAULT 'khair',
    alt_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 22. NAVIGATION ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.navigation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    path TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 23. NAVIGATION TRANSLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.navigation_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    navigation_id UUID NOT NULL REFERENCES public.navigation_items(id) ON DELETE CASCADE,
    locale TEXT NOT NULL,
    label TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_nav_locale UNIQUE (navigation_id, locale)
);

-- 24. SEO METADATA TABLE
CREATE TABLE IF NOT EXISTS public.seo_metadata (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    route_path TEXT NOT NULL,
    locale TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    og_title TEXT,
    og_description TEXT,
    og_image TEXT,
    canonical_url TEXT,
    robots TEXT DEFAULT 'index, follow',
    json_ld JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    CONSTRAINT unique_route_locale UNIQUE (route_path, locale)
);

-- 25. SOCIAL LINKS TABLE
CREATE TABLE IF NOT EXISTS public.social_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform TEXT NOT NULL UNIQUE,
    url TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 26. ADMIN ACTIVITY LOGS TABLE
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    user_email TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ============================================================================
-- INDEXES FOR MAXIMUM QUERY EFFICIENCY
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_pages_slug ON public.pages(slug);
CREATE INDEX IF NOT EXISTS idx_departments_slug ON public.departments(slug);
CREATE INDEX IF NOT EXISTS idx_departments_order ON public.departments(sort_order);
CREATE INDEX IF NOT EXISTS idx_doctors_slug ON public.doctors(slug);
CREATE INDEX IF NOT EXISTS idx_doctors_dept ON public.doctors(department_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_cat ON public.gallery_images(category_id);
CREATE INDEX IF NOT EXISTS idx_appointments_ref ON public.appointments(reference_no);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(preferred_date);
CREATE INDEX IF NOT EXISTS idx_appointments_created_at ON public.appointments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.contact_submissions(status);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at ON public.contact_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON public.media_assets(folder);
CREATE INDEX IF NOT EXISTS idx_seo_route_locale ON public.seo_metadata(route_path, locale);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.admin_activity_logs(created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_section_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_category_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_image_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper security functions (STABLE + fixed search_path)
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

-- Public Read Policies (Published Content Only — Idempotent)
DROP POLICY IF EXISTS "Public read published pages" ON public.pages;
CREATE POLICY "Public read published pages" ON public.pages FOR SELECT USING (is_published = true OR public.is_editor_or_above());
DROP POLICY IF EXISTS "Public read page_translations" ON public.page_translations;
CREATE POLICY "Public read page_translations" ON public.page_translations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.pages p WHERE p.id = page_id AND (p.is_published = true OR public.is_editor_or_above()))
);

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read published homepage_sections" ON public.homepage_sections;
CREATE POLICY "Public read published homepage_sections" ON public.homepage_sections FOR SELECT USING (is_visible = true OR public.is_editor_or_above());
DROP POLICY IF EXISTS "Public read homepage_section_translations" ON public.homepage_section_translations;
CREATE POLICY "Public read homepage_section_translations" ON public.homepage_section_translations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.homepage_sections s WHERE s.id = section_id AND (s.is_visible = true OR public.is_editor_or_above()))
);

DROP POLICY IF EXISTS "Public read published departments" ON public.departments;
CREATE POLICY "Public read published departments" ON public.departments FOR SELECT USING (is_published = true OR public.is_editor_or_above());
DROP POLICY IF EXISTS "Public read department_translations" ON public.department_translations;
CREATE POLICY "Public read department_translations" ON public.department_translations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.departments d WHERE d.id = department_id AND (d.is_published = true OR public.is_editor_or_above()))
);

DROP POLICY IF EXISTS "Public read published doctors" ON public.doctors;
CREATE POLICY "Public read published doctors" ON public.doctors FOR SELECT USING (is_published = true OR public.is_editor_or_above());
DROP POLICY IF EXISTS "Public read doctor_translations" ON public.doctor_translations;
CREATE POLICY "Public read doctor_translations" ON public.doctor_translations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.doctors d WHERE d.id = doctor_id AND (d.is_published = true OR public.is_editor_or_above()))
);

DROP POLICY IF EXISTS "Public read gallery_categories" ON public.gallery_categories;
CREATE POLICY "Public read gallery_categories" ON public.gallery_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read gallery_category_translations" ON public.gallery_category_translations;
CREATE POLICY "Public read gallery_category_translations" ON public.gallery_category_translations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published gallery_images" ON public.gallery_images;
CREATE POLICY "Public read published gallery_images" ON public.gallery_images FOR SELECT USING (is_published = true OR public.is_editor_or_above());
DROP POLICY IF EXISTS "Public read gallery_image_translations" ON public.gallery_image_translations;
CREATE POLICY "Public read gallery_image_translations" ON public.gallery_image_translations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.gallery_images g WHERE g.id = image_id AND (g.is_published = true OR public.is_editor_or_above()))
);

DROP POLICY IF EXISTS "Public read navigation_items" ON public.navigation_items;
CREATE POLICY "Public read navigation_items" ON public.navigation_items FOR SELECT USING (is_published = true OR public.is_editor_or_above());
DROP POLICY IF EXISTS "Public read navigation_translations" ON public.navigation_translations;
CREATE POLICY "Public read navigation_translations" ON public.navigation_translations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.navigation_items n WHERE n.id = navigation_id AND (n.is_published = true OR public.is_editor_or_above()))
);

DROP POLICY IF EXISTS "Public read seo_metadata" ON public.seo_metadata;
CREATE POLICY "Public read seo_metadata" ON public.seo_metadata FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read social_links" ON public.social_links;
CREATE POLICY "Public read social_links" ON public.social_links FOR SELECT USING (is_active = true OR public.is_editor_or_above());

-- Public forms insert exclusively through server-side service-role API routes
DROP POLICY IF EXISTS "Public insert appointments" ON public.appointments;
DROP POLICY IF EXISTS "Public insert contact_submissions" ON public.contact_submissions;

-- Granular Staff / Admin CRUD Policies
-- site_settings writes: Admin+ only
DROP POLICY IF EXISTS "Admin manage site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin insert site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin update site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin delete site_settings" ON public.site_settings;
CREATE POLICY "Admin insert site_settings" ON public.site_settings FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update site_settings" ON public.site_settings FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete site_settings" ON public.site_settings FOR DELETE USING (public.is_admin());

-- pages & page_translations
DROP POLICY IF EXISTS "Admin manage pages" ON public.pages;
DROP POLICY IF EXISTS "Staff select pages" ON public.pages;
DROP POLICY IF EXISTS "Staff insert pages" ON public.pages;
DROP POLICY IF EXISTS "Staff update pages" ON public.pages;
DROP POLICY IF EXISTS "Admin delete pages" ON public.pages;
CREATE POLICY "Staff select pages" ON public.pages FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert pages" ON public.pages FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update pages" ON public.pages FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete pages" ON public.pages FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Staff select page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Staff insert page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Staff update page_translations" ON public.page_translations;
DROP POLICY IF EXISTS "Admin delete page_translations" ON public.page_translations;
CREATE POLICY "Staff select page_translations" ON public.page_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert page_translations" ON public.page_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update page_translations" ON public.page_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete page_translations" ON public.page_translations FOR DELETE USING (public.is_admin());

-- homepage_sections & homepage_section_translations
DROP POLICY IF EXISTS "Admin manage homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Staff select homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Staff insert homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Staff update homepage_sections" ON public.homepage_sections;
DROP POLICY IF EXISTS "Admin delete homepage_sections" ON public.homepage_sections;
CREATE POLICY "Staff select homepage_sections" ON public.homepage_sections FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert homepage_sections" ON public.homepage_sections FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update homepage_sections" ON public.homepage_sections FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete homepage_sections" ON public.homepage_sections FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Staff select homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Staff insert homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Staff update homepage_section_translations" ON public.homepage_section_translations;
DROP POLICY IF EXISTS "Admin delete homepage_section_translations" ON public.homepage_section_translations;
CREATE POLICY "Staff select homepage_section_translations" ON public.homepage_section_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert homepage_section_translations" ON public.homepage_section_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update homepage_section_translations" ON public.homepage_section_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete homepage_section_translations" ON public.homepage_section_translations FOR DELETE USING (public.is_admin());

-- departments & department_translations
DROP POLICY IF EXISTS "Admin manage departments" ON public.departments;
DROP POLICY IF EXISTS "Staff select departments" ON public.departments;
DROP POLICY IF EXISTS "Staff insert departments" ON public.departments;
DROP POLICY IF EXISTS "Staff update departments" ON public.departments;
DROP POLICY IF EXISTS "Admin delete departments" ON public.departments;
CREATE POLICY "Staff select departments" ON public.departments FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert departments" ON public.departments FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update departments" ON public.departments FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete departments" ON public.departments FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Staff select department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Staff insert department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Staff update department_translations" ON public.department_translations;
DROP POLICY IF EXISTS "Admin delete department_translations" ON public.department_translations;
CREATE POLICY "Staff select department_translations" ON public.department_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert department_translations" ON public.department_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update department_translations" ON public.department_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete department_translations" ON public.department_translations FOR DELETE USING (public.is_admin());

-- doctors & doctor_translations
DROP POLICY IF EXISTS "Admin manage doctors" ON public.doctors;
DROP POLICY IF EXISTS "Staff select doctors" ON public.doctors;
DROP POLICY IF EXISTS "Staff insert doctors" ON public.doctors;
DROP POLICY IF EXISTS "Staff update doctors" ON public.doctors;
DROP POLICY IF EXISTS "Admin delete doctors" ON public.doctors;
CREATE POLICY "Staff select doctors" ON public.doctors FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert doctors" ON public.doctors FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update doctors" ON public.doctors FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete doctors" ON public.doctors FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Staff select doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Staff insert doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Staff update doctor_translations" ON public.doctor_translations;
DROP POLICY IF EXISTS "Admin delete doctor_translations" ON public.doctor_translations;
CREATE POLICY "Staff select doctor_translations" ON public.doctor_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert doctor_translations" ON public.doctor_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update doctor_translations" ON public.doctor_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete doctor_translations" ON public.doctor_translations FOR DELETE USING (public.is_admin());

-- gallery_categories & gallery_category_translations
DROP POLICY IF EXISTS "Admin manage gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Staff select gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Staff insert gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Staff update gallery_categories" ON public.gallery_categories;
DROP POLICY IF EXISTS "Admin delete gallery_categories" ON public.gallery_categories;
CREATE POLICY "Staff select gallery_categories" ON public.gallery_categories FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_categories" ON public.gallery_categories FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_categories" ON public.gallery_categories FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_categories" ON public.gallery_categories FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Staff select gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Staff insert gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Staff update gallery_category_translations" ON public.gallery_category_translations;
DROP POLICY IF EXISTS "Admin delete gallery_category_translations" ON public.gallery_category_translations;
CREATE POLICY "Staff select gallery_category_translations" ON public.gallery_category_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_category_translations" ON public.gallery_category_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_category_translations" ON public.gallery_category_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_category_translations" ON public.gallery_category_translations FOR DELETE USING (public.is_admin());

-- gallery_images & gallery_image_translations
DROP POLICY IF EXISTS "Admin manage gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Staff select gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Staff insert gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Staff update gallery_images" ON public.gallery_images;
DROP POLICY IF EXISTS "Admin delete gallery_images" ON public.gallery_images;
CREATE POLICY "Staff select gallery_images" ON public.gallery_images FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_images" ON public.gallery_images FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_images" ON public.gallery_images FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_images" ON public.gallery_images FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Staff select gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Staff insert gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Staff update gallery_image_translations" ON public.gallery_image_translations;
DROP POLICY IF EXISTS "Admin delete gallery_image_translations" ON public.gallery_image_translations;
CREATE POLICY "Staff select gallery_image_translations" ON public.gallery_image_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert gallery_image_translations" ON public.gallery_image_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update gallery_image_translations" ON public.gallery_image_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete gallery_image_translations" ON public.gallery_image_translations FOR DELETE USING (public.is_admin());

-- navigation_items & navigation_translations
DROP POLICY IF EXISTS "Admin manage navigation" ON public.navigation_items;
DROP POLICY IF EXISTS "Staff select navigation_items" ON public.navigation_items;
DROP POLICY IF EXISTS "Staff insert navigation_items" ON public.navigation_items;
DROP POLICY IF EXISTS "Staff update navigation_items" ON public.navigation_items;
DROP POLICY IF EXISTS "Admin delete navigation_items" ON public.navigation_items;
CREATE POLICY "Staff select navigation_items" ON public.navigation_items FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert navigation_items" ON public.navigation_items FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update navigation_items" ON public.navigation_items FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete navigation_items" ON public.navigation_items FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin manage navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Staff select navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Staff insert navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Staff update navigation_translations" ON public.navigation_translations;
DROP POLICY IF EXISTS "Admin delete navigation_translations" ON public.navigation_translations;
CREATE POLICY "Staff select navigation_translations" ON public.navigation_translations FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert navigation_translations" ON public.navigation_translations FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update navigation_translations" ON public.navigation_translations FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete navigation_translations" ON public.navigation_translations FOR DELETE USING (public.is_admin());

-- seo_metadata
DROP POLICY IF EXISTS "Admin manage seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Staff select seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Staff insert seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Staff update seo_metadata" ON public.seo_metadata;
DROP POLICY IF EXISTS "Admin delete seo_metadata" ON public.seo_metadata;
CREATE POLICY "Staff select seo_metadata" ON public.seo_metadata FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert seo_metadata" ON public.seo_metadata FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update seo_metadata" ON public.seo_metadata FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete seo_metadata" ON public.seo_metadata FOR DELETE USING (public.is_admin());

-- social_links
DROP POLICY IF EXISTS "Admin manage social_links" ON public.social_links;
DROP POLICY IF EXISTS "Staff select social_links" ON public.social_links;
DROP POLICY IF EXISTS "Staff insert social_links" ON public.social_links;
DROP POLICY IF EXISTS "Staff update social_links" ON public.social_links;
DROP POLICY IF EXISTS "Admin delete social_links" ON public.social_links;
CREATE POLICY "Staff select social_links" ON public.social_links FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert social_links" ON public.social_links FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update social_links" ON public.social_links FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete social_links" ON public.social_links FOR DELETE USING (public.is_admin());

-- media_assets
DROP POLICY IF EXISTS "Admin manage media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Staff select media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Staff insert media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Staff update media_assets" ON public.media_assets;
DROP POLICY IF EXISTS "Admin delete media_assets" ON public.media_assets;
CREATE POLICY "Staff select media_assets" ON public.media_assets FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert media_assets" ON public.media_assets FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update media_assets" ON public.media_assets FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete media_assets" ON public.media_assets FOR DELETE USING (public.is_admin());

-- Restricted Clinical / Operational Tables
DROP POLICY IF EXISTS "Staff read & manage appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff select appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff insert appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff update appointments" ON public.appointments;
DROP POLICY IF EXISTS "Admin delete appointments" ON public.appointments;
CREATE POLICY "Staff select appointments" ON public.appointments FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert appointments" ON public.appointments FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update appointments" ON public.appointments FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete appointments" ON public.appointments FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Staff read & manage appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Staff select appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Staff insert appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Staff update appointment_notes" ON public.appointment_notes;
DROP POLICY IF EXISTS "Admin delete appointment_notes" ON public.appointment_notes;
CREATE POLICY "Staff select appointment_notes" ON public.appointment_notes FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert appointment_notes" ON public.appointment_notes FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update appointment_notes" ON public.appointment_notes FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete appointment_notes" ON public.appointment_notes FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Staff read & manage contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Staff select contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Staff insert contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Staff update contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Admin delete contact_submissions" ON public.contact_submissions;
CREATE POLICY "Staff select contact_submissions" ON public.contact_submissions FOR SELECT USING (public.is_editor_or_above());
CREATE POLICY "Staff insert contact_submissions" ON public.contact_submissions FOR INSERT WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Staff update contact_submissions" ON public.contact_submissions FOR UPDATE USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());
CREATE POLICY "Admin delete contact_submissions" ON public.contact_submissions FOR DELETE USING (public.is_admin());

-- Immutable Audit Logs (server inserts via service role only; Admin+ SELECT only)
DROP POLICY IF EXISTS "Admin insert activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Admin read activity logs" ON public.admin_activity_logs;
CREATE POLICY "Admin read activity logs" ON public.admin_activity_logs FOR SELECT USING (public.is_admin());

-- User Profiles & Roles Policies
DROP POLICY IF EXISTS "User can view own profile" ON public.profiles;
CREATE POLICY "User can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
DROP POLICY IF EXISTS "Super admin can manage profiles" ON public.profiles;
CREATE POLICY "Super admin can manage profiles" ON public.profiles FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());
DROP POLICY IF EXISTS "Super admin can manage user_roles" ON public.user_roles;
CREATE POLICY "Super admin can manage user_roles" ON public.user_roles FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());
DROP POLICY IF EXISTS "User can view own roles" ON public.user_roles;
CREATE POLICY "User can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Security: Do NOT auto-grant EDITOR to arbitrary public signups.
-- Staff roles must be assigned explicitly by a SUPER_ADMIN in public.profiles / public.user_roles.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Automatic updated_at trigger function & triggers on all tables with updated_at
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
-- SEED DATA (VERIFIED CONTENT FROM KHAIR OFFICIAL SOURCE MATERIAL)
-- ============================================================================

-- 1. SITE SETTINGS
INSERT INTO public.site_settings (
    id, site_name, tagline, sub_tagline, phone_primary, phone_secondary, whatsapp_number, email, address_line, location_details, google_maps_url, default_locale, enabled_locales, logo_url, emblem_url, footer_text
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'KHAIR International',
    'Your Journey Back to Wellbeing',
    'Kottakkal Heritage Ayurveda and Integrated Rehabilitation',
    '+91 89215 46584',
    NULL,
    '+91 89215 46584',
    'info@khairhealthcare.in',
    'Kondotty / Kottakkal, Malappuram, Kerala, India',
    'Close to Calicut International Airport — Accessible by all means of transport with a calm and quiet environment for recovery and rest.',
    'https://maps.google.com/?q=Kottakkal+Malappuram+Kerala',
    'en',
    ARRAY['en', 'hi', 'ar'],
    '/images/branding/khair-logo-full.png',
    '/images/branding/khair-emblem.png',
    '© 2026 KHAIR Healthcare Centre. All Rights Reserved.'
) ON CONFLICT (id) DO UPDATE SET
    site_name = EXCLUDED.site_name,
    tagline = EXCLUDED.tagline,
    sub_tagline = EXCLUDED.sub_tagline,
    phone_primary = EXCLUDED.phone_primary,
    phone_secondary = EXCLUDED.phone_secondary,
    whatsapp_number = EXCLUDED.whatsapp_number,
    email = EXCLUDED.email,
    address_line = EXCLUDED.address_line,
    location_details = EXCLUDED.location_details;

-- 2. SOCIAL LINKS
INSERT INTO public.social_links (platform, url, icon, sort_order, is_active) VALUES
('instagram', 'https://instagram.com/khairinternational', 'Instagram', 1, true),
('facebook', 'https://facebook.com/khairinternational', 'Facebook', 2, true),
('youtube', 'https://youtube.com/@khairinternational', 'Youtube', 3, true),
('linkedin', 'https://linkedin.com/company/khairinternational', 'Linkedin', 4, true)
ON CONFLICT (platform) DO UPDATE SET url = EXCLUDED.url;

-- 3. NAVIGATION ITEMS & TRANSLATIONS
INSERT INTO public.navigation_items (id, path, sort_order, is_published) VALUES
('10000000-0000-0000-0000-000000000001', '/', 1, true),
('10000000-0000-0000-0000-000000000002', '/about', 2, true),
('10000000-0000-0000-0000-000000000003', '/departments', 3, true),
('10000000-0000-0000-0000-000000000004', '/doctors', 4, true),
('10000000-0000-0000-0000-000000000005', '/gallery', 5, true),
('10000000-0000-0000-0000-000000000006', '/contact', 6, true)
ON CONFLICT (id) DO UPDATE SET path = EXCLUDED.path, sort_order = EXCLUDED.sort_order;

INSERT INTO public.navigation_translations (navigation_id, locale, label) VALUES
('10000000-0000-0000-0000-000000000001', 'en', 'Home'),
('10000000-0000-0000-0000-000000000001', 'hi', 'होम'),
('10000000-0000-0000-0000-000000000001', 'ar', 'الرئيسية'),

('10000000-0000-0000-0000-000000000002', 'en', 'About Us'),
('10000000-0000-0000-0000-000000000002', 'hi', 'हमारे बारे में'),
('10000000-0000-0000-0000-000000000002', 'ar', 'من نحن'),

('10000000-0000-0000-0000-000000000003', 'en', 'Departments'),
('10000000-0000-0000-0000-000000000003', 'hi', 'विभाग'),
('10000000-0000-0000-0000-000000000003', 'ar', 'الأقسام الطبية'),

('10000000-0000-0000-0000-000000000004', 'en', 'Doctors'),
('10000000-0000-0000-0000-000000000004', 'hi', 'चिकित्सक'),
('10000000-0000-0000-0000-000000000004', 'ar', 'الأطباء'),

('10000000-0000-0000-0000-000000000005', 'en', 'Gallery'),
('10000000-0000-0000-0000-000000000005', 'hi', 'गैलरी'),
('10000000-0000-0000-0000-000000000005', 'ar', 'معرض الصور'),

('10000000-0000-0000-0000-000000000006', 'en', 'Contact'),
('10000000-0000-0000-0000-000000000006', 'hi', 'संपर्क'),
('10000000-0000-0000-0000-000000000006', 'ar', 'اتصل بنا')
ON CONFLICT (navigation_id, locale) DO UPDATE SET label = EXCLUDED.label;

-- 4. HOMEPAGE SECTIONS (Clean up orphan highlights_bar and maintain sequential order 1..7)
DELETE FROM public.homepage_sections WHERE section_key = 'highlights_bar';

INSERT INTO public.homepage_sections (id, section_key, is_visible, sort_order, image_url, metadata) VALUES
('20000000-0000-0000-0000-000000000001', 'hero', true, 1, 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', '{"label": "INTEGRATIVE HEALTHCARE", "mobile_image_url": "https://res.cloudinary.com/zj2pjcco/image/upload/v1794824006/khair/homepage/g8knur7fftr2ffchwsd7.png"}'::jsonb),
('20000000-0000-0000-0000-000000000008', 'international_care', true, 2, NULL, '{"badge": "SERVICES FOR INTERNATIONAL PATIENTS"}'::jsonb),
('20000000-0000-0000-0000-000000000003', 'departments', true, 3, NULL, '{"badge": "OUR DEPARTMENTS"}'::jsonb),
('20000000-0000-0000-0000-000000000004', 'why_choose', true, 4, NULL, '{"badge": "WHY CHOOSE KHAIR?"}'::jsonb),
('20000000-0000-0000-0000-000000000005', 'doctors', true, 5, NULL, '{"badge": "OUR DOCTORS"}'::jsonb),
('20000000-0000-0000-0000-000000000006', 'gallery_preview', true, 6, NULL, '{"badge": "GALLERY PREVIEW"}'::jsonb),
('20000000-0000-0000-0000-000000000007', 'appointment_cta', true, 7, NULL, '{"badge": "START YOUR HEALING JOURNEY"}'::jsonb)
ON CONFLICT (id) DO UPDATE SET section_key = EXCLUDED.section_key, sort_order = EXCLUDED.sort_order, image_url = COALESCE(NULLIF(homepage_sections.image_url, ''), EXCLUDED.image_url);

-- Homepage Section Translations
-- English
INSERT INTO public.homepage_section_translations (section_id, locale, title, subtitle, description, cta_label, cta_link, content) VALUES
('20000000-0000-0000-0000-000000000001', 'en', 'Your Journey Back to Wellbeing', 'INTEGRATIVE HEALTHCARE', 'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation — where traditional wisdom meets modern science for complete and lasting care.', 'Book Appointment', '/contact#book-appointment', '{"secondary_cta_label": "Our Services", "secondary_cta_link": "/departments"}'::jsonb),
('20000000-0000-0000-0000-000000000003', 'en', 'Comprehensive Care for Your Complete Wellbeing', 'OUR DEPARTMENTS', 'Explore our specialized clinical departments combining Kottakkal heritage Ayurvedic treatments with evidence-based modern physical rehabilitation.', 'View All Departments', '/departments', '{}'::jsonb),
('20000000-0000-0000-0000-000000000004', 'en', 'Care You Can Trust', 'WHY CHOOSE KHAIR?', 'Rooted in timeless heritage, delivered with cutting-edge medical precision and heartfelt compassion.', NULL, NULL, '[
    {"title": "Integrated Care", "desc": "Ayurveda & modern rehabilitation together", "icon": "ShieldCheck"},
    {"title": "Expert Team", "desc": "Experienced and compassionate specialists", "icon": "Users"},
    {"title": "Personalized Treatment", "desc": "Care plans tailored to your unique needs", "icon": "HeartHandshake"},
    {"title": "Healing Environment", "desc": "A calm, natural and patient-friendly centre", "icon": "Building2"}
]'::jsonb),
('20000000-0000-0000-0000-000000000005', 'en', 'Meet Our Experts', 'OUR DOCTORS', 'Our senior physicians and rehabilitation consultants are committed to your comprehensive recovery.', 'View All Doctors', '/doctors', '{}'::jsonb),
('20000000-0000-0000-0000-000000000006', 'en', 'A Glimpse of Our Centre', 'GALLERY PREVIEW', 'Explore our facilities, treatments and the care experience at KHAIR.', 'View Full Gallery', '/gallery', '{}'::jsonb),
('20000000-0000-0000-0000-000000000007', 'en', 'Book a Consultation Today', 'START YOUR HEALING JOURNEY', 'Take the first step towards healing, recovery and lasting wellbeing with an evaluation by our physicians and rehabilitation team.', 'Book Appointment', '/contact#book-appointment', '{"whatsapp_label": "Chat on WhatsApp"}'::jsonb),
('20000000-0000-0000-0000-000000000008', 'en', 'Services for International Patients', 'INTERNATIONAL PATIENTS', 'Thoughtful residential stays and effortless arrival near Calicut International Airport, personally coordinated by our patient care desk.', 'WhatsApp Enquiry', '/contact#book-appointment', '{"highlights": [{"key": "airport", "title": "Near to Airport", "desc": "Located minutes from Calicut International Airport (CCJ), allowing a calm, direct arrival right after your flight."}, {"key": "rooms", "title": "High Quality Rooms", "desc": "Quiet, spacious, well-appointed private rooms designed for restful inpatient recovery and family comfort."}, {"key": "travel", "title": "Travel Convenience", "desc": "Easy access by air, rail, and road — supported by coordinated airport pickup and local travel assistance."}], "services": ["Airport Pickup & Transfers", "Multilingual Care (EN · AR · HI)", "Pre-Arrival Consultation & Stay Planning"]}'::jsonb)
ON CONFLICT (section_id, locale) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description, cta_label = EXCLUDED.cta_label, cta_link = EXCLUDED.cta_link, content = EXCLUDED.content;

-- Hindi Translations
INSERT INTO public.homepage_section_translations (section_id, locale, title, subtitle, description, cta_label, cta_link, content) VALUES
('20000000-0000-0000-0000-000000000001', 'hi', 'आरोग्य की ओर आपकी यात्रा', 'समग्र स्वास्थ्य देखभाल', 'आयुर्वेद, फिजियोथेरेपी और समग्र पुनर्वास का एक आधुनिक केंद्र — जहां पारंपरिक ज्ञान और आधुनिक विज्ञान का संपूर्ण स्वास्थ्य के लिए मिलन होता है।', 'अपॉइंटमेंट बुक करें', '/contact#book-appointment', '{"secondary_cta_label": "हमारी सेवाएं", "secondary_cta_link": "/departments"}'::jsonb),
('20000000-0000-0000-0000-000000000003', 'hi', 'आपके संपूर्ण स्वास्थ्य के लिए व्यापक देखभाल', 'हमारे विभाग', 'कोट्टाक्कल विरासत आयुर्वेद और आधुनिक शारीरिक पुनर्वास के सामंजस्य से युक्त हमारे विशिष्ट विभाग।', 'सभी विभाग देखें', '/departments', '{}'::jsonb),
('20000000-0000-0000-0000-000000000004', 'hi', 'विश्वासपूर्ण देखभाल, विरासत से जुड़ी', 'खैर क्यों चुनें?', 'समय-सिद्ध विरासत और आधुनिक चिकित्सीय विशेषज्ञता के साथ संवेदनशील देखभाल।', NULL, NULL, '[
    {"title": "एकीकृत देखभाल", "desc": "आयुर्वेद और आधुनिक पुनर्वास एक साथ", "icon": "ShieldCheck"},
    {"title": "विशेषज्ञ टीम", "desc": "अनुभवी और संवेदनशील विशेषज्ञ चिकित्सक", "icon": "Users"},
    {"title": "व्यक्तिगत उपचार", "desc": "आपकी आवश्यकताओं के अनुसार तैयार योजनाएं", "icon": "HeartHandshake"},
    {"title": "उपचारात्मक वातावरण", "desc": "शांत, प्राकृतिक और मरीज-अनुकूल केंद्र", "icon": "Building2"}
]'::jsonb),
('20000000-0000-0000-0000-000000000005', 'hi', 'हमारे विशेषज्ञों से मिलें', 'हमारे चिकित्सक', 'हमारे वरिष्ठ चिकित्सक और पुनर्वास सलाहकार आपकी पूर्ण रिकवरी के लिए समर्पित हैं।', 'सभी चिकित्सक देखें', '/doctors', '{}'::jsonb),
('20000000-0000-0000-0000-000000000006', 'hi', 'हमारे केंद्र की एक झलक', 'गैलरी पूर्वावलोकन', 'खैर में हमारी आधुनिक सुविधाओं, उपचारों और उपचारात्मक वातावरण का अनुभव करें।', 'पूरी गैलरी देखें', '/gallery', '{}'::jsonb),
('20000000-0000-0000-0000-000000000007', 'hi', 'आज ही परामर्श बुक करें', 'अपनी उपचारात्मक यात्रा शुरू करें', 'हमारे चिकित्सकों और पुनर्वास टीम द्वारा संपूर्ण मूल्यांकन के साथ आरोग्य की ओर पहला कदम बढ़ाएं।', 'अपॉइंटमेंट बुक करें', '/contact#book-appointment', '{"whatsapp_label": "व्हाट्सएप पर संपर्क करें"}'::jsonb),
('20000000-0000-0000-0000-000000000008', 'hi', 'अंतर्राष्ट्रीय मरीजों के लिए सेवाएं', 'अंतर्राष्ट्रीय मरीज', 'कालीकट अंतर्राष्ट्रीय हवाई अड्डे के निकट आरामदायक आवासीय ठहराव और सहज आगमन — हमारी रोगी देखभाल टीम द्वारा व्यक्तिगत रूप से समन्वित।', 'व्हाट्सएप पूछताछ', '/contact#book-appointment', '{"highlights": [{"key": "airport", "title": "हवाई अड्डे के निकट", "desc": "कालीकट अंतर्राष्ट्रीय हवाई अड्डे से कुछ ही मिनटों की दूरी पर, जिससे उड़ान के बाद शांत और सुगम आगमन संभव हो।"}, {"key": "rooms", "title": "उच्च गुणवत्ता वाले कमरे", "desc": "शांत, स्वच्छ और सुसज्जित निजी कमरे, जो आरामदायक स्वास्थ्य लाभ और परिवार की सुविधा के लिए तैयार हैं।"}, {"key": "travel", "title": "यात्रा की सुविधा", "desc": "सड़क, रेल और हवाई मार्ग से आसान पहुंच, साथ ही एयरपोर्ट पिकअप और स्थानीय परिवहन सहायता।"}], "services": ["एयरपोर्ट पिकअप व ट्रांसफर", "बहुभाषी सहायता (EN · AR · HI)", "आगमन पूर्व परामर्श व योजना"]}'::jsonb)
ON CONFLICT (section_id, locale) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description, cta_label = EXCLUDED.cta_label, cta_link = EXCLUDED.cta_link, content = EXCLUDED.content;

-- Arabic Translations
INSERT INTO public.homepage_section_translations (section_id, locale, title, subtitle, description, cta_label, cta_link, content) VALUES
('20000000-0000-0000-0000-000000000001', 'ar', 'رحلتك نحو العافية والشفاء', 'رعاية صحية تكاملية', 'مركز طبي متكامل للعلاج بالأيورفيدا، والعلاج الطبيعي، وإعادة التأهيل الشامل — حيث تلتقي حكمة التراث مع دقة العلم الحديث لرعاية دائمة.', 'احجز موعد استشارة', '/contact#book-appointment', '{"secondary_cta_label": "أقسامنا وخدماتنا", "secondary_cta_link": "/departments"}'::jsonb),
('20000000-0000-0000-0000-000000000003', 'ar', 'رعاية شاملة لصحتك وعافيتك الكاملة', 'أقسامنا الطبية', 'استكشف أقسامنا السريرية المتخصصة التي تجمع بين عراقة أيورفيدا كوتاكال وأحدث تقنيات إعادة التأهيل البدني.', 'عرض جميع الأقسام', '/departments', '{}'::jsonb),
('20000000-0000-0000-0000-000000000004', 'ar', 'رعاية يمكنك الوثوق بها', 'لماذا تختار خير؟', 'رعاية متجذرة في التراث العريق، مقدمة بأعلى معايير الدقة الطبية والاهتمام الإنساني.', NULL, NULL, '[
    {"title": "رعاية متكاملة", "desc": "الأيورفيدا وإعادة التأهيل الحديث معاً", "icon": "ShieldCheck"},
    {"title": "فريق من الخبراء", "desc": "نخبة من الاستشاريين والأطباء المتميزين", "icon": "Users"},
    {"title": "علاج مخصص لكل حالة", "desc": "خطط علاجية مصممة خصيصاً لتناسب احتياجاتك", "icon": "HeartHandshake"},
    {"title": "بيئة استشفائية هادئة", "desc": "مركز هادئ وطبيعي مهيأ تماماً لراحة المريض", "icon": "Building2"}
]'::jsonb),
('20000000-0000-0000-0000-000000000005', 'ar', 'تعرّف على خبرائنا وأطبائنا', 'أطباؤنا', 'يلتزم كبار أطبائنا واستشاريي إعادة التأهيل بتقديم رعاية دقيقة لتحقيق التعافي الشامل.', 'عرض جميع الأطباء', '/doctors', '{}'::jsonb),
('20000000-0000-0000-0000-000000000006', 'ar', 'لمحة من مركزنا ومرافقه', 'معرض الصور', 'اكتشف مرافقنا الطبية المتطورة، وجلسات العلاج الطبيعي، والبيئة الهادئة في مركز خير.', 'زيارة المعرض كاملاً', '/gallery', '{}'::jsonb),
('20000000-0000-0000-0000-000000000007', 'ar', 'احجز استشارتك الطبية اليوم', 'ابدأ رحلة التعافي', 'اتخذ الخطوة الأولى نحو الشفاء واستعادة الحركة من خلال تقييم شامل من قبل فريقنا الطبي.', 'احجز موعد استشارة', '/contact#book-appointment', '{"whatsapp_label": "تواصل عبر واتساب"}'::jsonb),
('20000000-0000-0000-0000-000000000008', 'ar', 'خدمات للمرضى الدوليين', 'المرضى الدوليون', 'إقامة علاجية مريحة ووصول سلس بالقرب من مطار كاليكوت الدولي، بتنسيق شخصي كامل من مكتب رعاية المرضى.', 'استفسار واتساب', '/contact#book-appointment', '{"highlights": [{"key": "airport", "title": "قريب من المطار", "desc": "على بُعد دقائق فقط من مطار كاليكوت الدولي لضمان وصول هادئ ومباشر بعد رحلتك."}, {"key": "rooms", "title": "غرف عالية الجودة", "desc": "غرف خاصة واسعة وهادئة ومجهزة بعناية لراحة المريض ومرافقيه طوال فترة الاستشفاء."}, {"key": "travel", "title": "سهولة التنقل", "desc": "وصول سهل بجميع وسائل النقل مع تنسيق الاستقبال من المطار والمواصلات المحلية."}], "services": ["الاستقبال من المطار والمواصلات", "رعاية متعددة اللغات (AR · EN · HI)", "استشارة وتخطيط قبل السفر"]}'::jsonb)
ON CONFLICT (section_id, locale) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description, cta_label = EXCLUDED.cta_label, cta_link = EXCLUDED.cta_link, content = EXCLUDED.content;

-- 5. DEPARTMENTS & TRANSLATIONS
INSERT INTO public.departments (id, slug, icon, featured_image, sort_order, is_published) VALUES
('30000000-0000-0000-0000-000000000001', 'ayurveda-treatments', 'Leaf', '/images/departments/ayurveda-herbs.jpg', 1, true),
('30000000-0000-0000-0000-000000000002', 'physiotherapy-rehabilitation', 'Activity', '/images/departments/physiotherapy.jpg', 2, true),
('30000000-0000-0000-0000-000000000003', 'naturopathy-yoga', 'Flower2', '/images/gallery/yoga-meditation.jpg', 3, true),
('30000000-0000-0000-0000-000000000004', 'speech-therapy', 'Speech', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1798021120/khair/departments/speech-therapy-clinical.jpg', 4, true),
('30000000-0000-0000-0000-000000000005', 'advanced-ano-rectal-clinic', 'Stethoscope', '/images/departments/ano-rectal-ot.jpg', 5, true),
('30000000-0000-0000-0000-000000000006', 'occupational-therapy', 'HandHelping', '/images/gallery/treatment-room.jpg', 6, true)
ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, icon = EXCLUDED.icon, featured_image = EXCLUDED.featured_image, sort_order = EXCLUDED.sort_order;

-- Department Translations: English
INSERT INTO public.department_translations (department_id, locale, name, short_description, full_description, treatments, meta_title, meta_description) VALUES
('30000000-0000-0000-0000-000000000001', 'en', 'Ayurveda Treatments', 'Traditional and authentic Ayurvedic care for long-term healing.', 'Time-honoured therapies rooted in the Kottakkal heritage, delivered by trained Ayurveda physicians and therapists. Our comprehensive Ayurvedic treatments include panchakarma detoxification, rejuvenative therapies, spinal care, and tailored herbal protocols for chronic conditions.', '["Panchakarma Detoxification", "Shirodhara & Herbal Oil Therapies", "Kizhi Poultice Massages", "Spinal & Joint Alignment Therapies", "Rejuvenative Rasayana Programmes"]'::jsonb, 'Ayurveda Treatments | KHAIR International', 'Authentic Kottakkal heritage Ayurvedic treatments and panchakarma therapies.'),

('30000000-0000-0000-0000-000000000002', 'en', 'Physiotherapy & Rehabilitation', 'Evidence-based therapy for recovery, mobility and strength.', 'Structured, goal-oriented programmes designed to restore movement, improve functional mobility, and rebuild strength. Specialised care protocols are available for post-stroke rehabilitation, musculoskeletal trauma, joint replacements, and neurological recovery.', '["Neuro-Rehabilitation & Stroke Care", "Orthopaedic & Musculoskeletal Physio", "Post-Surgical Joint Rehabilitation", "Balance & Gait Retraining", "Pain Management Electrotherapy"]'::jsonb, 'Physiotherapy & Rehabilitation | KHAIR International', 'Evidence-based neuro and orthopedic physiotherapy for mobility, balance, and recovery.'),

('30000000-0000-0000-0000-000000000003', 'en', 'Naturopathy & Yoga', 'Natural therapies and yoga for balance of body, mind and lifestyle.', 'Natural healing modalities and guided therapeutic yoga practices designed to support metabolic equilibrium, deep relaxation, nervous system restoration, and long-term vitality.', '["Therapeutic Yoga Sessions", "Pranayama & Breathwork Protocols", "Hydrotherapy & Mud Packs", "Dietary Cleansing & Fasting Therapy", "Mindfulness Stress Reduction"]'::jsonb, 'Naturopathy & Yoga | KHAIR International', 'Holistic naturopathy, guided therapeutic yoga and natural stress relief therapies.'),

('30000000-0000-0000-0000-000000000004', 'en', 'Speech Therapy', 'Specialized care to restore speech, voice, language and swallowing clarity.', 'Comprehensive, individualized speech-language therapy designed for children and adults recovering from stroke, neurological conditions, voice disorders, speech delays, and swallowing difficulties (dysphagia). Delivered by qualified speech-language pathologists integrated closely with our neuro-rehabilitation and Ayurvedic care teams.', '["Post-Stroke Aphasia & Speech Recovery", "Pediatric Speech & Language Delay Therapy", "Swallowing & Dysphagia Rehabilitation", "Voice, Articulation & Fluency Therapy", "Cognitive-Communication Retraining"]'::jsonb, 'Speech Therapy | KHAIR International', 'Specialized speech, language, voice, and swallowing therapy for adults and children at KHAIR International.'),

('30000000-0000-0000-0000-000000000005', 'en', 'Advanced Ano Rectal Clinic', 'Specialized, comfortable and advanced care for ano-rectal conditions.', 'Specialised, dignified care for piles, fistula, fissures, and related ano-rectal conditions, supported by a dedicated modern mini operation theatre and time-tested Ksharasutra protocols.', '["Ksharasutra Specialized Therapy", "Piles & Hemorrhoids Minimally Invasive Care", "Anal Fistula & Fissure Treatments", "Modern Mini OT Procedures", "Comprehensive Post-Procedure Healing Care"]'::jsonb, 'Advanced Ano Rectal Clinic | KHAIR International', 'Dignified, advanced care for piles, fistula and fissures with dedicated mini OT.'),

('30000000-0000-0000-0000-000000000006', 'en', 'Occupational Therapy', 'Helps patients regain independence in everyday activities at home and work.', 'Focused therapeutic interventions to assist individuals recovering from injury, stroke, or developmental conditions in mastering daily living skills, enhancing fine motor coordination, and reclaiming autonomy.', '["Activities of Daily Living (ADL) Training", "Hand & Fine Motor Rehabilitation", "Sensory Integration Therapy", "Ergonomic & Workplace Adaptation", "Cognitive & Perceptual Retraining"]'::jsonb, 'Occupational Therapy | KHAIR International', 'Patient-centred occupational therapy for independence in daily living activities.')
ON CONFLICT (department_id, locale) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description, full_description = EXCLUDED.full_description, treatments = EXCLUDED.treatments, meta_title = EXCLUDED.meta_title, meta_description = EXCLUDED.meta_description;

-- Department Translations: Hindi
INSERT INTO public.department_translations (department_id, locale, name, short_description, full_description, treatments, meta_title, meta_description) VALUES
('30000000-0000-0000-0000-000000000001', 'hi', 'आयुर्वेद उपचार', 'दीर्घकालिक आरोग्य के लिए पारंपरिक और प्रामाणिक आयुर्वेदिक देखभाल।', 'कोट्टाक्कल विरासत में निहित समय-परीक्षित चिकित्सा, जिसे प्रशिक्षित आयुर्वेद चिकित्सकों और थेरेपिस्टों द्वारा प्रदान किया जाता है। इसमें पंचकर्म विषहरण, रीढ़ और जोड़ों की देखभाल शामिल है।', '["पंचकर्म विषहरण चिकित्सा", "शिरोधारा और औषधीय तैल उपचार", "किषि पोटली मालिश", "रीढ़ और जोड़ों के उपचार", "पुनर्योवन रसायन कार्यक्रम"]'::jsonb, 'आयुर्वेद उपचार | खैर इंटरनेशनल', 'कोट्टाक्कल विरासत के प्रामाणिक आयुर्वेदिक उपचार और पंचकर्म चिकित्सा।'),

('30000000-0000-0000-0000-000000000002', 'hi', 'फिजियोथेरेपी और पुनर्वास', 'पुनर्प्राप्ति, गतिशीलता और ताकत के लिए साक्ष्य-आधारित थेरेपी।', 'स्ट्रोक पुनर्वास, आर्थोपेडिक आघात, जोड़ों के प्रतिस्थापन और न्यूरोलॉजिकल रिकवरी के लिए वैज्ञानिक और लक्ष्य-उन्मुख पुनर्वास कार्यक्रम।', '["न्यूरो-पुनर्वास और स्ट्रोक देखभाल", "आर्थोपेडिक फिजियोथेरेपी", "सर्जरी के बाद का पुनर्वास", "संतुलन और चाल प्रशिक्षण", "दर्द निवारण इलेक्ट्रोथेरेपी"]'::jsonb, 'फिजियोथेरेपी और पुनर्वास | खैर इंटरनेशनल', 'गतिशीलता और संतुलन के लिए साक्ष्य-आधारित फिजियोथेरेपी सेवाएं।'),

('30000000-0000-0000-0000-000000000003', 'hi', 'प्राकृतिक चिकित्सा और योग', 'शरीर, मन और जीवनशैली के संतुलन के लिए प्राकृतिक उपचार और योग।', 'प्राकृतिक चिकित्सा और निर्देशित उपचारात्मक योग अभ्यास जो चयापचय संतुलन, गहन विश्राम और तंत्रिका तंत्र के संतुलन को बढ़ावा देते हैं।', '["उपचारात्मक योग सत्र", "प्राणायाम एवं श्वसन अभ्यास", "जल चिकित्सा एवं मड बाथ", "आहार शुद्धि चिकित्सा", "तनाव प्रबंधन तकनीक"]'::jsonb, 'प्राकृतिक चिकित्सा और योग | खैर इंटरनेशनल', 'प्राकृतिक उपचार और निर्देशित योग सत्र।'),

('30000000-0000-0000-0000-000000000004', 'hi', 'स्पीच थेरेपी', 'वाणी, भाषा, आवाज़ और निगलने की क्षमता में सुधार के लिए विशेषज्ञ चिकित्सा।', 'स्ट्रोक, न्यूरोलॉजिकल स्थितियों, आवाज़ के विकारों, बोलने में देरी और निगलने की कठिनाइयों (डिस्फेजिया) से उबरने वाले बच्चों और वयस्कों के लिए व्यापक और व्यक्तिगत स्पीच-लैंग्वेज थेरेपी। हमारे न्यूरो-पुनर्वास और आयुर्वेदिक दल के साथ मिलकर योग्य स्पीच थेरेपिस्ट द्वारा प्रदान की जाती है।', '["स्ट्रोक के बाद वाणी पुनर्प्राप्ति", "बच्चों में वाणी और भाषा विकास थेरेपी", "निगलने (डिस्फेजिया) का पुनर्वास", "आवाज़ और उच्चारण सुधार थेरेपी", "संज्ञानात्मक-संचार प्रशिक्षण"]'::jsonb, 'स्पीच थेरेपी | खैर इंटरनेशनल', 'खैर इंटरनेशनल में बच्चों और वयस्कों के लिए विशेषज्ञ स्पीच, भाषा और निगलने की थेरेपी।'),

('30000000-0000-0000-0000-000000000005', 'hi', 'उन्नत एनो-रेक्टल क्लिनिक', 'बवासीर और भगंदर के लिए विशिष्ट, आरामदायक और उन्नत देखभाल।', 'बवासीर, भगंदर और फिशर के लिए समर्पित मिनी ऑपरेशन थिएटर और क्षारसूत्र चिकित्सा के साथ उन्नत उपचार।', '["क्षारसूत्र विशेष चिकित्सा", "बवासीर का उन्नत उपचार", "भगंदर और फिशर देखभाल", "आधुनिक मिनी ओटी प्रक्रियाएं", "प्रक्रिया पश्चात देखभाल"]'::jsonb, 'उन्नत एनो-रेक्टल क्लिनिक | खैर इंटरनेशनल', 'बवासीर और भगंदर के लिए समर्पित उन्नत एनो-रेक्टल उपचार।'),

('30000000-0000-0000-0000-000000000006', 'hi', 'ऑक्यूपेशनल थेरेपी', 'मरीजों को घर और काम पर दैनिक गतिविधियों में स्वतंत्रता पाने में मदद करती है।', 'चोट या स्ट्रोक के बाद दैनिक जीवन कौशल को फिर से सीखने और स्वायत्तता प्राप्त करने के लिए केंद्रित उपचारात्मक सहायता।', '["दैनिक जीवन कौशल प्रशिक्षण", "हाथ एवं मोटर पुनर्वास", "संवेदी एकीकरण थेरेपी", "कार्यस्थल अनुकूलन", "संज्ञानात्मक पुनर्प्रशिक्षण"]'::jsonb, 'ऑक्यूपेशनल थेरेपी | खैर इंटरनेशनल', 'दैनिक गतिविधियों में स्वतंत्रता के लिए ऑक्यूपेशनल थेरेपी।')
ON CONFLICT (department_id, locale) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description, full_description = EXCLUDED.full_description, treatments = EXCLUDED.treatments, meta_title = EXCLUDED.meta_title, meta_description = EXCLUDED.meta_description;

-- Department Translations: Arabic
INSERT INTO public.department_translations (department_id, locale, name, short_description, full_description, treatments, meta_title, meta_description) VALUES
('30000000-0000-0000-0000-000000000001', 'ar', 'علاجات الأيورفيدا الأصيلة', 'رعاية أيورفيدية تراثية أصيلة لتحقيق الشفاء المستدام والصحة العميقة.', 'جلسات علاجية تقليدية متجذرة في تراث كوتاكال العريق، يقدمها نخبة من أطباء الأيورفيدا والمعالجين المتخصصين. تشمل برامج بانشاكارما لتنقية الجسم، وعلاجات المفاصل والعمود الفقري، والزيوت العشبية المهدئة.', '["برامج بانشاكارما للتنقية الشاملة", "علاج شيرودهارا بالزيوت العشبية الدافئة", "مساج كيزي بالكمادات العشبية", "علاج آلام المفاصل والعمود الفقري", "برامج تجديد الحيوية والنشاط"]'::jsonb, 'علاجات الأيورفيدا | مركز خير الدولي', 'علاجات أيورفيدا كوتاكال الأصيلة وبرامج تنقية الجسم.'),

('30000000-0000-0000-0000-000000000002', 'ar', 'العلاج الطبيعي والتأهيل الطبي', 'علاج قائم على الأدلة العلمية لاستعادة الحركة والتوازن والقوة.', 'برامج تأهيلية منظمة وموجهة لإعادة تأهيل مرضى السكتات الدماغية، والإصابات العضلية الهيكلية، ومرحلة ما بعد جراحات العظام والمفاصل واستعادة التوازن الوظيفي.', '["إعادة التأهيل العصبي وعلاج الجلطات", "العلاج الطبيعي لإصابات العظام والمفاصل", "التأهيل الحركي بعد العمليات الجراحية", "تدريب المشي واستعادة التوازن", "العلاج بالتحفيز الكهربائي لتخفيف الآلام"]'::jsonb, 'العلاج الطبيعي والتأهيل | مركز خير الدولي', 'أحدث برامج العلاج الطبيعي والتأهيل العصبي والحركي.'),

('30000000-0000-0000-0000-000000000003', 'ar', 'العلاج الطبيعي (الناتوروباثي) واليوغا', 'علاجات طبيعية ويوغا علاجية متوازنة لراحة الجسد وصفاء الذهن.', 'وسائل استشفاء طبيعية وجلسات يوغا موجهة لاستعادة التوازن الهرموني، وتحفيز الاسترخاء العميق، وتخفيف التوتر العصبي وتجديد طاقة الجسم.', '["جلسات يوغا استشفائية بإشراف مختصين", "تمارين التنفس العميق والبراناياما", "العلاج المائي والكمادات الطبيعية", "برامج الديتوكس والحميات الغذائية المنقية", "تقنيات إدارة الضغوط والتوتر"]'::jsonb, 'الناتوروباثي واليوغا العلاجية | مركز خير الدولي', 'برامج الناتوروباثي وجلسات اليوغا الاستشفائية.'),

('30000000-0000-0000-0000-000000000004', 'ar', 'علاج النطق والتخاطب', 'رعاية متخصصة لاستعادة وضوح النطق واللغة والصوت ومهارات البلع.', 'برامج متكاملة ومخصصة لعلاج النطق واللغة للأطفال والبالغين المتعافين من السكتات الدماغية والاضطرابات العصبية ومشاكل الصوت وتأخر الكلام وصعوبات البلع، يقدمها أخصائيو نطق وتخاطب معتمدون بالتكامل مع فريق إعادة التأهيل العصبي والأيورفيدا.', '["تأهيل النطق وفقدان الكلام بعد السكتة الدماغية", "علاج تأخر النطق واللغة لدى الأطفال", "تأهيل صعوبات البلع", "علاج اضطرابات الصوت والطلاقة والمخارج", "إعادة التأهيل المعرفي والتواصلي"]'::jsonb, 'علاج النطق والتخاطب | مركز خير الدولي', 'جلسات متخصصة لعلاج النطق واللغة والصوت وصعوبات البلع في مركز خير الدولي.'),

('30000000-0000-0000-0000-000000000005', 'ar', 'العيادة المتقدمة لأمراض الشرج والمستقيم', 'رعاية طبية تخصصية متقدمة ومريحة لحالات البواسير والناسور.', 'عناية فائقة وتدخلات علاجية دقيقة لأمراض البواسير والناسور والشق الشرجي، بدعم من غرفة عمليات مصغرة مجهزة وأسلوب خشاراسوترا التراثي الآمن والمعتمد.', '["علاج كشاراسوترا المتخصص للناسور", "علاجات حديثة ومريحة للبواسير", "علاج الشق الشرجي بدون جراحة معقدة", "إجراءات غرف العمليات المصغرة", "متابعة طبية دقيقة للتعافي السريع"]'::jsonb, 'عيادة أمراض الشرج والمستقيم | مركز خير الدولي', 'رعاية تخصصية للبواسير والناسور مع غرفة عمليات مصغرة.'),

('30000000-0000-0000-0000-000000000006', 'ar', 'العلاج الوظيفي', 'تمكين المرضى من استعادة استقلاليتهم في الأنشطة اليومية والعمل.', 'جلسات علاجية مركزة لمساعدة المرضى بعد السكتات الدماغية أو الإصابات على إتقان مهارات الحياة اليومية وتنسيق حركة اليدين والعودة لممارسة الحياة باستقلالية.', '["تدريب مهارات الحياة اليومية المستقلة", "إعادة تأهيل حركة اليد والمهارات الدقيقة", "علاج التكامل الحسي", "مواءمة بيئة العمل والمنزل", "إعادة التأهيل المعرفي والإدراكي"]'::jsonb, 'العلاج الوظيفي | مركز خير الدولي', 'جلسات علاج وظيفي لاستعادة الاستقلالية في الحياة اليومية.')
ON CONFLICT (department_id, locale) DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description, full_description = EXCLUDED.full_description, treatments = EXCLUDED.treatments, meta_title = EXCLUDED.meta_title, meta_description = EXCLUDED.meta_description;

-- 6. DOCTORS & TRANSLATIONS (Official KHAIR Clinical Team)
INSERT INTO public.doctors (id, slug, photo_url, experience_years, department_id, sort_order, is_published) VALUES
('40000000-0000-0000-0000-000000000001', 'dr-abdul-haseeb', NULL, 10, '30000000-0000-0000-0000-000000000002', 1, true),
('40000000-0000-0000-0000-000000000002', 'dr-anjali-tc', NULL, 8, '30000000-0000-0000-0000-000000000001', 2, true),
('40000000-0000-0000-0000-000000000003', 'dr-shabana-tc', NULL, 0, '30000000-0000-0000-0000-000000000001', 3, true),
('40000000-0000-0000-0000-000000000004', 'dr-vaisakh-r', NULL, 3, '30000000-0000-0000-0000-000000000003', 4, true)
ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, experience_years = EXCLUDED.experience_years, department_id = EXCLUDED.department_id, sort_order = EXCLUDED.sort_order;

-- Doctor Translations
INSERT INTO public.doctor_translations (doctor_id, locale, name, specialization, qualifications, biography) VALUES
('40000000-0000-0000-0000-000000000001', 'en', 'Dr. Abdul Haseeb', 'Chief Consultant — Integrated Rehabilitation', 'BAMS', E'Chief Consultant with 10 years of specialized experience in integrated rehabilitation.\n\n• Chief Consultant — Al Afdal Physiotherapy and Alternative Medical Center, Barka, Oman\n• Former Assistant Physician — Garden International Hospital, Kottakkal (formerly Ayurgarden International Hospital)\n• Former RMO — Dr. P. Alikkutty''s Hospital, Kottakkal\n\nHis extensive decade-long clinical practice is primarily focused on treating patients from GCC countries, providing KHAIR with deep, practical expertise in managing Gulf-region and international patients.'),
('40000000-0000-0000-0000-000000000001', 'hi', 'डॉ. अब्दुल हसीब', 'मुख्य सलाहकार — एकीकृत पुनर्वास', 'BAMS', E'एकीकृत पुनर्वास (इंटीग्रेटेड रिहैबिलिटेशन) में 10 वर्षों के विशिष्ट अनुभव के साथ मुख्य सलाहकार।\n\n• मुख्य सलाहकार — अल अफदल फिजियोथेरेपी एंड अल्टरनेटिव मेडिकल सेंटर, बरका, ओमान\n• पूर्व सहायक चिकित्सक — गार्डन इंटरनेशनल हॉस्पिटल, कोट्टाक्कल (पूर्व में आयुरगार्डन इंटरनेशनल हॉस्पिटल)\n• पूर्व RMO — डॉ. पी. अलिकुट्टी अस्पताल, कोट्टाक्कल\n\nउनका एक दशक लंबा नैदानिक अभ्यास मुख्य रूप से खाड़ी (GCC) देशों के रोगियों के उपचार पर केंद्रित रहा है, जो खैर इंटरनेशनल को अंतर्राष्ट्रीय एवं खाड़ी क्षेत्र के मरीजों की देखभाल में गहन व्यावहारिक विशेषज्ञता प्रदान करता है।'),
('40000000-0000-0000-0000-000000000001', 'ar', 'د. عبد الحسيب', 'كبير الاستشاريين — إعادة التأهيل المتكامل', 'BAMS', E'كبير الاستشاريين بخبرة متخصصة تمتد لعشر سنوات في مجال إعادة التأهيل الطبي المتكامل.\n\n• كبير الاستشاريين — مركز الأفضل للعلاج الطبيعي والطب البديل في بركاء، سلطنة عُمان\n• طبيب مساعد سابقاً — مستشفى غاردن الدولي، كوتاكال (المعروف سابقاً بمستشفى أيورغاردن الدولي)\n• طبيب مقيم سابقاً (RMO) — مستشفى د. ب. أليكوتي، كوتاكال\n\nتركّزت ممارسته السريرية على مدى عقد كامل في علاج مرضى دول مجلس التعاون الخليجي، مما يمنح مركز خير الدولي خبرة عملية عميقة في رعاية مرضى منطقة الخليج والمرضى الدوليين.'),

('40000000-0000-0000-0000-000000000002', 'en', 'Dr. Anjali T.C.', 'Ayurveda & Pediatric Specialist (Kaumarabhritya)', 'BAMS, MD (Ayurveda)', E'Dr. Anjali T.C. is a graduate of the prestigious VPSV Ayurveda College, Kottakkal. She specialized in Kaumarabhritya (Pediatrics) with three years of postgraduate training at Government Ayurveda College, Thiruvananthapuram.\n\nHer professional experience includes roles as a Specialist Medical Officer in government hospitals in Malappuram and Kasaragod, and a two-year tenure as an Assistant Professor at Government Ayurveda College, Pariyaram, Kannur. She possesses approximately eight years of combined experience in clinical service, medical education, and specialized pediatric care.'),
('40000000-0000-0000-0000-000000000002', 'hi', 'डॉ. अंजलि टी.सी.', 'आयुर्वेद एवं बाल रोग विशेषज्ञ (कौमारभृत्य)', 'BAMS, MD (आयुर्वेद)', E'डॉ. अंजलि टी.सी. प्रतिष्ठित VPSV आयुर्वेद कॉलेज, कोट्टाक्कल की स्नातक हैं और उन्होंने गवर्नमेंट आयुर्वेद कॉलेज, तिरुवनंतपुरम से कौमारभृत्य (बाल रोग चिकित्सा) में तीन वर्षीय स्नातकोत्तर (MD) प्रशिक्षण प्राप्त किया है।\n\nउनके व्यावसायिक अनुभव में मलप्पुरम और कासरगोड के सरकारी अस्पतालों में विशेषज्ञ चिकित्सा अधिकारी के रूप में सेवाएं तथा गवर्नमेंट आयुर्वेद कॉलेज, परियारम (कन्नूर) में सहायक प्रोफेसर के रूप में दो वर्षों का कार्यकाल शामिल है। उनके पास नैदानिक सेवा, चिकित्सा शिक्षा और विशिष्ट बाल रोग देखभाल में लगभग आठ वर्षों का संयुक्त अनुभव है।'),
('40000000-0000-0000-0000-000000000002', 'ar', 'د. أنجالي تي. سي.', 'أخصائية الأيورفيدا وطب الأطفال (كومارابهريتيا)', 'BAMS, MD (Ayurveda)', E'الدكتورة أنجالي تي. سي. خريجة كلية VPSV المرموقة للأيورفيدا في كوتاكال، وتخصصت في طب الأطفال الأيورفيدي (كومارابهريتيا) مع ثلاث سنوات من التدريب التخصصي العالي في كلية الأيورفيدا الحكومية في ثيروفانانثابورام.\n\nتشمل خبرتها المهنية العمل كطبيبة أخصائية في المستشفيات الحكومية في مالابورام وكاسارغود، بالإضافة إلى عملها لمدة عامين كأستاذة مساعدة في كلية الأيورفيدا الحكومية في بارييارام، كانور. تمتلك نحو ثماني سنوات من الخبرة المشتركة في الخدمة السريرية والتعليم الطبي ورعاية الأطفال التخصصية.'),

('40000000-0000-0000-0000-000000000003', 'en', 'Dr. Shabana T.C.', 'Clinical Ayurveda & Aesthetic Medicine', 'BAMS, Diploma in Cosmetology', E'Dr. Shabana T.C. holds a BAMS degree and a Diploma in Cosmetology. She gained valuable international experience working as an Administrator at Maurya Ayurveda and Physiotherapy in Barka, Oman.\n\nHer background provides expertise in both clinical Ayurveda and aesthetic services. She possesses basic Arabic communication skills, supporting warm and effective engagement with Gulf-region patients.'),
('40000000-0000-0000-0000-000000000003', 'hi', 'डॉ. शबाना टी.सी.', 'नैदानिक आयुर्वेद एवं कॉस्मेटोलॉजी विशेषज्ञ', 'BAMS, डिप्लोमा इन कॉस्मेटोलॉजी', E'डॉ. शबाना टी.सी. ने BAMS की डिग्री और कॉस्मेटोलॉजी में डिप्लोमा प्राप्त किया है। उन्होंने बरका, ओमान में मौर्य आयुर्वेद एंड फिजियोथेरेपी में प्रशासक (एडमिनिस्ट्रेटर) के रूप में बहुमूल्य अंतर्राष्ट्रीय अनुभव अर्जित किया है।\n\nउनकी पृष्ठभूमि नैदानिक आयुर्वेद और सौंदर्यपरक (एस्थेटिक) चिकित्सा दोनों में विशेषज्ञता प्रदान करती है। वे बुनियादी अरबी भाषा में संवाद करने में सक्षम हैं, जिससे खाड़ी क्षेत्र के रोगियों के साथ सहज संपर्क स्थापित करने में मदद मिलती है।'),
('40000000-0000-0000-0000-000000000003', 'ar', 'د. شبانة تي. سي.', 'الأيورفيدا السريرية والطب التجميلي', 'BAMS، دبلوم في التجميل الطبي', E'تحمل الدكتورة شبانة تي. سي. درجة البكالوريوس في طب الأيورفيدا (BAMS) ودبلوماً في التجميل الطبي (Cosmetology). اكتسبت خبرة دولية قيّمة من خلال عملها كمديرة إدارية في مركز موريا للأيورفيدا والعلاج الطبيعي في بركاء، سلطنة عُمان.\n\nتجمع خلفيتها المهنية بين الخبرة في الأيورفيدا السريرية والخدمات التجميلية، كما تمتلك مهارات تواصل أساسية باللغة العربية مما يدعم التواصل السلس والدافئ مع مرضى دول الخليج.'),

('40000000-0000-0000-0000-000000000004', 'en', 'Dr. Vaisakh R.', 'Swasthavritta, Yoga & Preventive Medicine', 'BAMS, MD (Ayurveda)', E'Dr. Vaisakh R. holds BAMS and MD (Ayurveda) degrees and serves as an Assistant Professor in Swasthavritta and Yoga. He specialized in Preventive and Community Medicine at Guru Gorakhnath Institute of Medical Sciences in Uttar Pradesh.\n\nHe brings three years of academic and clinical experience to the team. His expertise strengthens KHAIR''s focus on holistic wellness, therapeutic yoga, and preventive healthcare programs.'),
('40000000-0000-0000-0000-000000000004', 'hi', 'डॉ. वैशाख आर.', 'स्वस्थवृत्त, योग एवं निवारक चिकित्सा विशेषज्ञ', 'BAMS, MD (आयुर्वेद)', E'डॉ. वैशाख आर. के पास BAMS और MD (आयुर्वेद) की डिग्री है और वे स्वस्थवृत्त एवं योग विभाग में सहायक प्रोफेसर के रूप में कार्यरत हैं। उन्होंने उत्तर प्रदेश स्थित गुरु गोरखनाथ इंस्टीट्यूट ऑफ मेडिकल साइंसेज से निवारक एवं सामुदायिक चिकित्सा (Preventive and Community Medicine) में विशेषज्ञता प्राप्त की है।\n\nवे टीम में तीन वर्षों का शैक्षणिक और नैदानिक अनुभव लेकर आए हैं, जो समग्र कल्याण, चिकित्सीय योग और निवारक स्वास्थ्य कार्यक्रमों पर खैर के विशेष ध्यान को और मजबूत करता है।'),
('40000000-0000-0000-0000-000000000004', 'ar', 'د. فيساخ آر.', 'الطب الوقائي واليوغا العلاجية (سواستافريتا)', 'BAMS, MD (Ayurveda)', E'يحمل الدكتور فيساخ آر. درجتي البكالوريوس والماجستير في طب الأيورفيدا (BAMS, MD)، ويعمل أستاذاً مساعداً في تخصص الطب الوقائي واليوغا (سواستافريتا). تخصص في الطب الوقائي وطب المجتمع في معهد غورو غوراخناث للعلوم الطبية في ولاية أوتار براديش.\n\nيجلب معه ثلاث سنوات من الخبرة الأكاديمية والسريرية للفريق، مما يعزز تركيز مركز خير الدولي على برامج العافية الشاملة واليوغا العلاجية والرعاية الصحية الوقائية.')
ON CONFLICT (doctor_id, locale) DO UPDATE SET name = EXCLUDED.name, specialization = EXCLUDED.specialization, qualifications = EXCLUDED.qualifications, biography = EXCLUDED.biography;

-- 7. GALLERY CATEGORIES & TRANSLATIONS
INSERT INTO public.gallery_categories (id, slug, sort_order) VALUES
('50000000-0000-0000-0000-000000000001', 'facilities', 1),
('50000000-0000-0000-0000-000000000002', 'treatments', 2),
('50000000-0000-0000-0000-000000000003', 'activities', 3),
('50000000-0000-0000-0000-000000000004', 'centre-ambience', 4)
ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, sort_order = EXCLUDED.sort_order;

INSERT INTO public.gallery_category_translations (category_id, locale, name) VALUES
('50000000-0000-0000-0000-000000000001', 'en', 'Facilities'),
('50000000-0000-0000-0000-000000000001', 'hi', 'सुविधाएं'),
('50000000-0000-0000-0000-000000000001', 'ar', 'المرافق والعيادات'),

('50000000-0000-0000-0000-000000000002', 'en', 'Treatments'),
('50000000-0000-0000-0000-000000000002', 'hi', 'उपचार'),
('50000000-0000-0000-0000-000000000002', 'ar', 'جلسات العلاج'),

('50000000-0000-0000-0000-000000000003', 'en', 'Activities'),
('50000000-0000-0000-0000-000000000003', 'hi', 'गतिविधियां'),
('50000000-0000-0000-0000-000000000003', 'ar', 'الأنشطة واليوغا'),

('50000000-0000-0000-0000-000000000004', 'en', 'Centre Ambience'),
('50000000-0000-0000-0000-000000000004', 'hi', 'केंद्र का वातावरण'),
('50000000-0000-0000-0000-000000000004', 'ar', 'أجواء المركز الطبيعية')
ON CONFLICT (category_id, locale) DO UPDATE SET name = EXCLUDED.name;

-- 8. GALLERY IMAGES & TRANSLATIONS
INSERT INTO public.gallery_images (id, category_id, image_url, sort_order, is_published) VALUES
('60000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '/images/gallery/facility-reception.jpg', 1, true),
('60000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', '/images/gallery/treatment-room.jpg', 2, true),
('60000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003', '/images/gallery/activity-yoga.jpg', 3, true),
('60000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000004', '/images/gallery/centre-garden.jpg', 4, true),
('60000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000001', '/images/gallery/building-exterior.jpg', 5, true),
('60000000-0000-0000-0000-000000000006', '50000000-0000-0000-0000-000000000002', '/images/gallery/shirodhara-treatment.jpg', 6, true)
ON CONFLICT (id) DO UPDATE SET image_url = EXCLUDED.image_url, sort_order = EXCLUDED.sort_order;

INSERT INTO public.gallery_image_translations (image_id, locale, title, caption, alt_text) VALUES
('60000000-0000-0000-0000-000000000001', 'en', 'Reception & Welcome Lounge', 'Warm and elegant reception at KHAIR International.', 'KHAIR International Reception and Receptionist Desk'),
('60000000-0000-0000-0000-000000000001', 'hi', 'स्वागत लाउंज', 'खैर इंटरनेशनल का स्वागत कक्ष।', 'खैर इंटरनेशनल स्वागत लाउंज'),
('60000000-0000-0000-0000-000000000001', 'ar', 'صالة الاستقبال والترحيب', 'صالة الاستقبال الدافئة والأنيقة في مركز خير الدولي.', 'صالة استقبال مركز خير الدولي'),

('60000000-0000-0000-0000-000000000002', 'en', 'Rehabilitation & Treatment Room', 'State-of-the-art physiotherapy and therapeutic setup.', 'Physiotherapy treatment room and therapy tables'),
('60000000-0000-0000-0000-000000000002', 'hi', 'उपचार एवं पुनर्वास कक्ष', 'आधुनिक फिजियोथेरेपी सेटअप।', 'उपचार एवं फिजियोथेरेपी कक्ष'),
('60000000-0000-0000-0000-000000000002', 'ar', 'غرفة العلاج والتأهيل', 'تجهيزات العلاج الطبيعي والتأهيل الطبي الحديثة.', 'غرفة جلسات العلاج الطبيعي في مركز خير'),

('60000000-0000-0000-0000-000000000003', 'en', 'Yoga & Meditation Studio', 'Sunlit studio for therapeutic yoga and mindfulness.', 'Spacious wooden floor yoga studio with mats'),
('60000000-0000-0000-0000-000000000003', 'hi', 'योग एवं ध्यान कक्ष', 'उपचारात्मक योग और माइंडफुलनेस के लिए शांत कक्ष।', 'योग एवं ध्यान हॉल'),
('60000000-0000-0000-0000-000000000003', 'ar', 'قاعة اليوغا والتأمل', 'قاعة مجهزة ومضاءة بنور طبيعي لجلسات اليوغا العلاجية.', 'قاعة اليوغا والتأمل في مركز خير'),

('60000000-0000-0000-0000-000000000004', 'en', 'Healing Garden Walkway', 'Lush botanical garden path for patient walking and serenity.', 'Botanical walking trail and green surroundings'),
('60000000-0000-0000-0000-000000000004', 'hi', 'उपचारात्मक उद्यान', 'प्रकृति से घिरा शांत उपचारात्मक वॉकवे।', 'खैर का प्राकृतिक हरा-भरा उद्यान'),
('60000000-0000-0000-0000-000000000004', 'ar', 'الحديقة الاستشفائية الهادئة', 'مسار طبيعي أخضر ومظلل لرياضة المشي والاسترخاء.', 'الحديقة الطبيعية المحيطة بمركز خير'),

('60000000-0000-0000-0000-000000000005', 'en', 'KHAIR Hospital Exterior', 'Calm, natural architecture designed for patient rest and recovery.', 'KHAIR International hospital exterior building in Kottakkal'),
('60000000-0000-0000-0000-000000000005', 'hi', 'खैर अस्पताल परिसर', 'मरीजों के विश्राम और स्वास्थ्य लाभ के लिए शांत एवं प्राकृतिक परिसर।', 'खैर इंटरनेशनल अस्पताल बाहरी दृश्य'),
('60000000-0000-0000-0000-000000000005', 'ar', 'مبنى مركز خير الخارجي', 'تصميم معماري هادئ وسط الطبيعة مهيأ لراحة المرضى والتعافي.', 'الواجهة الخارجية لمركز خير الدولي'),

('60000000-0000-0000-0000-000000000006', 'en', 'Authentic Shirodhara Therapy', 'Classical Kottakkal herbal oil Shirodhara for neurological balance and calm.', 'Shirodhara Ayurvedic herbal oil therapy session'),
('60000000-0000-0000-0000-000000000006', 'hi', 'प्रामाणिक शिरोधारा चिकित्सा', 'मानसिक शांति और तंत्रिका संतुलन के लिए शास्त्रीय कोट्टाक्कल शिरोधारा उपचार।', 'आयुर्वेदिक शिरोधारा उपचार सत्र'),
('60000000-0000-0000-0000-000000000006', 'ar', 'علاج شيرودهارا الأصيل', 'جلسة شيرودهارا بالزيوت العشبية الدافئة لتهدئة الأعصاب وتجديد التوازن.', 'جلسة علاج شيرودهارا الأيورفيدي')
ON CONFLICT (image_id, locale) DO UPDATE SET title = EXCLUDED.title, caption = EXCLUDED.caption, alt_text = EXCLUDED.alt_text;

-- 9. PAGES (ABOUT, CONTACT, PRIVACY, TERMS)
INSERT INTO public.pages (id, slug, is_published) VALUES
('70000000-0000-0000-0000-000000000001', 'about', true),
('70000000-0000-0000-0000-000000000002', 'contact', true),
('70000000-0000-0000-0000-000000000003', 'privacy-policy', true),
('70000000-0000-0000-0000-000000000004', 'terms-of-service', true)
ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug;

-- About Page Content
INSERT INTO public.page_translations (page_id, locale, title, subtitle, content, meta_title, meta_description) VALUES
('70000000-0000-0000-0000-000000000001', 'en', 'About KHAIR International', 'Kottakkal Heritage Ayurveda and Integrated Rehabilitation', '{
  "story": "KHAIR International was founded with a singular conviction: that true healing is achieved when time-honoured Ayurvedic wisdom and cutting-edge medical physical rehabilitation converge. Located in Kottakkal, Malappuram — the world-renowned heartland of authentic Ayurveda — our hospital provides a tranquil haven close to Calicut International Airport.",
  "philosophy": "True healing treats the person as a whole — uniting the gentle wisdom of classical Kottakkal Ayurveda with the precision of modern physical rehabilitation to restore lasting strength, balance, and peace of mind.",
  "mission": "To provide evidence-based, compassionate and dignified holistic healthcare that restores physical mobility, revitalizes inner balance, and empowers every patient to return to full, active wellbeing.",
  "vision": "To stand as an international benchmark for integrative hospital care, seamlessly bridging heritage Ayurveda with modern physical and occupational rehabilitation.",
  "values": [
    {"title": "Heritage & Authenticity", "desc": "Rooted in authentic Kottakkal Ayurvedic traditions and classical protocols."},
    {"title": "Scientific Rigour", "desc": "Integrating evidence-based neurological and orthopaedic physical rehabilitation."},
    {"title": "Patient-Centred Dignity", "desc": "Every individual receives personalized attention in an empathetic healing setting."},
    {"title": "Sustainable Wellness", "desc": "Guiding patients towards lifelong vitality, preventive health, and autonomy."}
  ],
  "facilities": [
    "Dedicated Neuro-Rehabilitation & Physiotherapy Suites",
    "Specialized Ano-Rectal Mini Operation Theatre",
    "Panchakarma & Classical Treatment Chambers",
    "Serene Yoga, Pranayama & Mindfulness Hall",
    "Ayurvedic Herbal Pharmacy & Consultation Suites",
    "Calm Healing Botanical Garden for Restorative Walking"
  ],
  "featured_image": "https://res.cloudinary.com/zj2pjcco/image/upload/v1795083671/khair/pages/iujxbl4fcjbgesx1e025.png"
}'::jsonb, 'About Us | KHAIR International — Ayurvedic Rehabilitation Hospital', 'Learn about KHAIR International, Kottakkal heritage Ayurveda, and integrated medical rehabilitation.'),

('70000000-0000-0000-0000-000000000001', 'hi', 'खैर इंटरनेशनल के बारे में', 'कोट्टाक्कल विरासत आयुर्वेद एवं एकीकृत पुनर्वास', '{
  "story": "खैर इंटरनेशनल की स्थापना इस विश्वास के साथ की गई कि सच्चा उपचार तब संभव है जब सदियों पुराना आयुर्वेदिक ज्ञान और आधुनिक पुनर्वास विज्ञान एक साथ काम करें। कोट्टाक्कल, मलप्पुरम में स्थित हमारा केंद्र कालीकट अंतर्राष्ट्रीय हवाई अड्डे के निकट शांतिपूर्ण उपचारात्मक वातावरण प्रदान करता है।",
  "philosophy": "सच्चा उपचार पूरे व्यक्ति की देखभाल करता है — शास्त्रीय कोट्टाक्कल आयुर्वेद की सौम्य विरासत और आधुनिक शारीरिक पुनर्वास की सटीकता को जोड़कर स्थायी शक्ति, संतुलन और मानसिक शांति प्रदान करना हमारा ध्येय है।",
  "mission": "साक्ष्य-आधारित, संवेदनशील और गरिमापूर्ण स्वास्थ्य सेवा प्रदान करना जो शारीरिक गतिशीलता को बहाल करे और आंतरिक संतुलन को पुनर्जीवित करे।",
  "vision": "विरासत आयुर्वेद और आधुनिक पुनर्वास को जोड़ने वाले एकीकृत अस्पताल देखभाल के लिए एक अंतरराष्ट्रीय मानदंड बनना।",
  "values": [
    {"title": "विरासत और प्रामाणिकता", "desc": "प्रामाणिक कोट्टाक्कल परंपराओं और शास्त्रीय प्रोटोकॉल में निहित।"},
    {"title": "वैज्ञानिक दृष्टिकोण", "desc": "साक्ष्य-आधारित न्यूरोलॉजिकल और ऑर्थोपेडिक पुनर्वास।"},
    {"title": "रोगी-केंद्रित गरिमा", "desc": "सहानुभूतिपूर्ण उपचारात्मक वातावरण में व्यक्तिगत ध्यान।"},
    {"title": "स्थायी आरोग्य", "desc": "मरीजों को आजीवन जीवन शक्ति और निवारक स्वास्थ्य की ओर मार्गदर्शन।"}
  ],
  "facilities": [
    "समर्पित न्यूरो-पुनर्वास और फिजियोथेरेपी सुइट्स",
    "विशिष्ट एनो-रेक्टल मिनी ऑपरेशन थिएटर",
    "पंचकर्म और शास्त्रीय उपचार कक्ष",
    "शांत योग और ध्यान हॉल",
    "हर्बल फार्मेसी एवं परामर्श कक्ष",
    "शांत उपचारात्मक वनस्पति उद्यान"
  ],
  "featured_image": "https://res.cloudinary.com/zj2pjcco/image/upload/v1795083671/khair/pages/iujxbl4fcjbgesx1e025.png"
}'::jsonb, 'हमारे बारे में | खैर इंटरनेशनल आयुर्वेदिक पुनर्वास अस्पताल', 'खैर इंटरनेशनल, कोट्टाक्कल विरासत आयुर्वेद और एकीकृत पुनर्वास के बारे में जानें।'),

('70000000-0000-0000-0000-000000000001', 'ar', 'عن مركز خير الدولي', 'تراث كوتاكال للأيورفيدا وإعادة التأهيل المتكامل', '{
  "story": "تأسس مركز خير الدولي انطلاقاً من إيمان راسخ بأن الشفاء الحقيقي يكتمل حين تتكامل حكمة الأيورفيدا الأصيلة مع الدقة العلمية لإعادة التأهيل الطبي الحديث. يقع مركزنا في كوتاكال، مالابورام — المهد العالمي لطب الأيورفيدا الأصيل — بالقرب من مطار كوزيكود (كاليكوت) الدولي في بيئة هادئة مهيأة للتعافي والاستجمام.",
  "philosophy": "الشفاء الحقيقي يعالج الإنسان ككل — من خلال توحيد حكمة أيورفيدا كوتاكال الأصيلة مع دقة إعادة التأهيل البدني الحديث لاستعادة القوة والتوازن وراحة البال بشكل مستدام.",
  "mission": "تقديم رعاية صحية تكاملية مفعمة بالاهتمام الإنساني والكرامة، تعيد للمريض قدرته على الحركة والتوازن، وتمنحه حياة نشطة ومفعمة بالصحة.",
  "vision": "أن نكون مرجعاً عالمياً رائداً في الرعاية الصحية الاستشفائية التكاملية، نجسد جسراً حقيقياً بين عراقة الأيورفيدا وأحدث تقنيات التأهيل الطبي والوظيفي.",
  "values": [
    {"title": "الأصالة والتراث", "desc": "رعاية متجذرة في تقاليد كوتاكال الأصيلة وبروتوكولاتها العلاجية المجربة."},
    {"title": "الدقة العلمية", "desc": "دمج برامج التأهيل العصبي والحركي المبنية على الأدلة والنتائج الملموسة."},
    {"title": "احترام خصوصية المريض", "desc": "عناية فردية فائقة في بيئة راقية تحترم كرامة المريض وراحته."},
    {"title": "العافية المستدامة", "desc": "تزويد المريض بالإرشادات الوقائية لضمان استمرار الحيوية والصحة."}
  ],
  "facilities": [
    "أجنحة متطورة للعلاج الطبيعي والتأهيل العصبي الحركي",
    "غرفة عمليات مصغرة ومجهزة لجراحات الشرج والناسور التخصصية",
    "أجنحة بانشاكارما والعلاجات العشبية التقليدية",
    "قاعة هادئة ومضاءة لجلسات اليوغا وتمارين التنفس والاسترخاء",
    "صيدلية عشبية متكاملة وغرف استشارات طبية متخصصة",
    "حدائق استشفائية خضراء مهيأة للمشي واستنشاق الهواء النقي"
  ],
  "featured_image": "https://res.cloudinary.com/zj2pjcco/image/upload/v1795083671/khair/pages/iujxbl4fcjbgesx1e025.png"
}'::jsonb, 'من نحن | مركز خير الدولي — مستشفى الأيورفيدا وإعادة التأهيل', 'تعرّف على مركز خير الدولي، تراث كوتاكال للأيورفيدا وإعادة التأهيل الطبي الشامل.')
ON CONFLICT (page_id, locale) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  content = CASE
    WHEN page_translations.content ? 'featured_image'
    THEN EXCLUDED.content || jsonb_build_object('featured_image', page_translations.content->'featured_image')
    ELSE EXCLUDED.content
  END,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description;

-- Contact Page Content
INSERT INTO public.page_translations (page_id, locale, title, subtitle, content, meta_title, meta_description) VALUES
('70000000-0000-0000-0000-000000000002', 'en', 'Contact & Location', 'We are here to assist your healing journey', '{
  "intro": "Reach out to our patient care coordinators to schedule consultations, enquire about specialised residential rehabilitation programmes, or arrange seamless transfers from Calicut International Airport.",
  "working_hours": "Monday – Saturday: 8:00 AM – 7:00 PM | Sunday: Inpatient & Emergency Care"
}'::jsonb, 'Contact Us | KHAIR International', 'Get in touch with KHAIR International in Kottakkal / Kondotty, Kerala.'),

('70000000-0000-0000-0000-000000000002', 'hi', 'संपर्क एवं स्थान', 'हम आपकी स्वास्थ्य यात्रा में सहायता के लिए उपस्थित हैं', '{
  "intro": "परामर्श अनुसूची करने या आवासीय पुनर्वास कार्यक्रमों की जानकारी प्राप्त करने के लिए हमारी टीम से संपर्क करें।",
  "working_hours": "सोमवार - शनिवार: सुबह 8:00 से शाम 7:00 तक | रविवार: इनपेशेंट देखभाल"
}'::jsonb, 'संपर्क करें | खैर इंटरनेशनल', 'खैर इंटरनेशनल कोट्टाक्कल / कोंडोट्टी, केरल से संपर्क करें।'),

('70000000-0000-0000-0000-000000000002', 'ar', 'اتصل بنا وموقع المركز', 'فريقنا في خدمتكم لمرافقتكم في رحلة العلاج والتعافي', '{
  "intro": "تواصل مع منسقي رعاية المرضى لحجز استشارة طبية، أو الاستفسار عن برامج الإقامة والتأهيل الشامل، أو ترتيب الاستقبال من مطار كوزيكود الدولي.",
  "working_hours": "من الإثنين إلى السبت: 8:00 صباحاً – 7:00 مساءً | الأحد: الرعاية الداخلية للحالات المقيمة"
}'::jsonb, 'اتصل بنا | مركز خير الدولي', 'تواصل مع مركز خير الدولي في كوتاكال / كوندوتي، مالابورام، كيرلا، الهند.')
ON CONFLICT (page_id, locale) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, content = EXCLUDED.content, meta_title = EXCLUDED.meta_title, meta_description = EXCLUDED.meta_description;

-- Privacy Policy Content (EN, HI, AR)
INSERT INTO public.page_translations (page_id, locale, title, subtitle, content, meta_title, meta_description) VALUES
('70000000-0000-0000-0000-000000000003', 'en', 'Privacy Policy', 'How KHAIR International safeguards your personal and clinical enquiry information', jsonb_build_object(
  'effective_date', '22 December 2026',
  'body', $pp_en$## 1. Overview & Commitment to Confidentiality

At KHAIR International (Kottakkal Heritage Ayurveda and Integrated Rehabilitation), safeguarding patient privacy and clinical confidentiality is foundational to the care we provide. This Privacy Policy explains how we collect, use, store, and protect personal information submitted through our website, appointment booking forms, contact enquiries, and WhatsApp patient care desk.

## 2. Information We Collect

When you interact with KHAIR International online or request care coordination, we may collect only the information reasonably required to assist you:

- Contact and identity details, including your full name, phone or WhatsApp number, and email address.
- Appointment and enquiry details, including your preferred clinical department, preferred consultation date and time slot, and message subject.
- Health or treatment context that you voluntarily share, such as symptoms, rehabilitation goals, or residential stay requirements.
- Essential technical and security records, such as request IP addresses for abuse prevention and spam protection.

## 3. How We Use Your Information

Your personal information is used strictly for legitimate healthcare and patient service purposes:

- Scheduling, confirming, and managing clinical consultations and rehabilitation evaluations.
- Coordinating inpatient residential stays, international patient travel, and airport pickup near Calicut International Airport.
- Responding to general enquiries submitted through our contact form, phone desk, or WhatsApp channel.
- Maintaining operational security, preventing fraudulent submissions, and fulfilling applicable statutory obligations.

## 4. Confidentiality & Limited Disclosure

We treat all patient and enquiry information with strict medical confidentiality. KHAIR International does not sell, rent, or trade your personal information to third-party marketers or advertisers.

- Access to enquiry and appointment records is restricted to authorized KHAIR physicians, rehabilitation specialists, and patient care coordinators bound by confidentiality obligations.
- Website hosting, database storage, and communication services operate on trusted, encrypted infrastructure providers strictly for delivering our services.
- Information may be disclosed only where required by Indian law, court order, or regulatory medical authorities.

## 5. Data Security & Retention

We implement administrative and technical safeguards designed to protect personal data against unauthorized access, alteration, or disclosure:

- All website traffic is protected using HTTPS transport encryption.
- Records are stored in a secured PostgreSQL database with Row Level Security (RLS), strict role-based staff access controls, and administrative audit logging.
- Personal enquiry data is retained only for as long as necessary to coordinate your care, maintain clinical continuity, or comply with applicable Indian healthcare and legal retention standards.

## 6. Your Rights Under India's DPDP Act, 2023

In accordance with the Digital Personal Data Protection Act, 2023 (India), you have the right to exercise control over your personal data:

- Request access to a summary of the personal data we hold about you and how it is processed.
- Request correction, completion, or updating of inaccurate or outdated personal information.
- Request erasure of personal enquiry data that is no longer required for clinical coordination or legal compliance.
- Withdraw consent for future communications at any time by contacting our patient care desk.
- Raise a privacy grievance for timely review and resolution by our administrative team.

## 7. Contact Our Privacy & Patient Care Desk

If you have questions about this Privacy Policy, wish to exercise your data rights, or need assistance with a privacy concern, please contact us:

- Email: info@khairhealthcare.in
- Phone & WhatsApp: +91 89215 46584
- Address: KHAIR International, Kondotty / Kottakkal, Malappuram, Kerala, India$pp_en$
), 'Privacy Policy | KHAIR International', 'Read how KHAIR International protects patient privacy, consultation data, and personal rights under India DPDP Act 2023.'),

('70000000-0000-0000-0000-000000000003', 'hi', 'गोपनीयता नीति', 'खैर इंटरनेशनल आपकी व्यक्तिगत और चिकित्सीय पूछताछ जानकारी की सुरक्षा कैसे करता है', jsonb_build_object(
  'effective_date', '22 दिसंबर 2026',
  'body', $pp_hi$## 1. अवलोकन और गोपनीयता के प्रति प्रतिबद्धता

खैर इंटरनेशनल (कोट्टाक्कल विरासत आयुर्वेद एवं एकीकृत पुनर्वास) में रोगी की गोपनीयता और व्यक्तिगत डेटा की सुरक्षा हमारी चिकित्सा सेवा का मूल आधार है। यह गोपनीयता नीति बताती है कि हमारी वेबसाइट, अपॉइंटमेंट बुकिंग फॉर्म, संपर्क फॉर्म और व्हाट्सएप रोगी देखभाल डेस्क के माध्यम से प्राप्त जानकारी को हम कैसे एकत्र, उपयोग, संग्रहीत और सुरक्षित करते हैं।

## 2. हम कौन सी जानकारी एकत्र करते हैं

जब आप हमारी वेबसाइट का उपयोग करते हैं या परामर्श समन्वय के लिए संपर्क करते हैं, तो हम केवल आवश्यक जानकारी एकत्र करते हैं:

- पहचान एवं संपर्क विवरण, जैसे आपका पूरा नाम, फोन या व्हाट्सएप नंबर, और ईमेल पता।
- अपॉइंटमेंट और पूछताछ विवरण, जैसे पसंदीदा चिकित्सा विभाग, पसंदीदा तिथि व समय, और संदेश का विषय।
- स्वास्थ्य या उपचार संबंधी जानकारी जो आप स्वेच्छा से साझा करते हैं, जैसे लक्षण, पुनर्वास आवश्यकताएं, या आवासीय ठहराव संबंधी विवरण।
- आवश्यक तकनीकी और सुरक्षा रिकॉर्ड, जैसे स्पैम और दुरुपयोग से सुरक्षा के लिए अनुरोध का आईपी पता।

## 3. आपकी जानकारी का उपयोग

आपकी व्यक्तिगत जानकारी का उपयोग केवल वैध स्वास्थ्य देखभाल और रोगी सहायता उद्देश्यों के लिए किया जाता है:

- चिकित्सा परामर्श और पुनर्वास मूल्यांकन को निर्धारित करने, पुष्टि करने और प्रबंधित करने के लिए।
- आवासीय उपचार ठहराव, अंतर्राष्ट्रीय रोगी समन्वय और कालीकट अंतर्राष्ट्रीय हवाई अड्डे से पिकअप की व्यवस्था करने के लिए।
- संपर्क फॉर्म, फोन या व्हाट्सएप के माध्यम से भेजे गए प्रश्नों का उत्तर देने के लिए।
- वेबसाइट की सुरक्षा बनाए रखने और लागू कानूनी दायित्वों को पूरा करने के लिए।

## 4. गोपनीयता और सीमित साझाकरण

हम रोगी की सभी जानकारियों को सख्त चिकित्सीय गोपनीयता के साथ रखते हैं। खैर इंटरनेशनल कभी भी आपका व्यक्तिगत डेटा किसी तीसरे पक्ष के विज्ञापनदाता को नहीं बेचता या किराए पर नहीं देता।

- अपॉइंटमेंट और पूछताछ रिकॉर्ड तक पहुंच केवल अधिकृत खैर चिकित्सकों, पुनर्वास विशेषज्ञों और गोपनीयता से बंधे रोगी समन्वयकों तक सीमित है।
- हमारी वेबसाइट और डेटाबेस सुरक्षित व एन्क्रिप्टेड इंफ्रास्ट्रक्चर पर संचालित होते हैं।
- जानकारी केवल भारतीय कानून, न्यायालय के आदेश या नियामक चिकित्सा प्राधिकरणों की आवश्यकता होने पर ही साझा की जा सकती है।

## 5. डेटा सुरक्षा और संग्रहण अवधि

व्यक्तिगत डेटा को अनधिकृत पहुंच या दुरुपयोग से बचाने के लिए हम सशक्त तकनीकी और प्रशासनिक उपाय अपनाते हैं:

- वेबसाइट का संपूर्ण डेटा संचार HTTPS एन्क्रिप्शन द्वारा सुरक्षित है।
- रिकॉर्ड Row Level Security (RLS), रोल-बेस्ड स्टाफ एक्सेस कंट्रोल और प्रशासनिक ऑडिट लॉगिंग वाले सुरक्षित PostgreSQL डेटाबेस में संग्रहीत किए जाते हैं।
- डेटा को केवल उतने ही समय तक रखा जाता है जितना आपकी देखभाल के समन्वय या लागू भारतीय चिकित्सा व कानूनी मानकों के लिए आवश्यक हो।

## 6. भारत के DPDP अधिनियम, 2023 के तहत आपके अधिकार

डिजिटल पर्सनल डेटा प्रोटेक्शन (DPDP) अधिनियम, 2023 के अनुसार आपके पास निम्नलिखित अधिकार हैं:

- हमारे पास संग्रहीत आपके व्यक्तिगत डेटा के सारांश और उसके उपयोग की जानकारी प्राप्त करने का अधिकार।
- किसी भी अशुद्ध या अधूरी व्यक्तिगत जानकारी को सुधारने या अपडेट कराने का अधिकार।
- जब डेटा चिकित्सा समन्वय या कानूनी अनुपालन के लिए आवश्यक न रहे, तो उसे हटाने का अनुरोध करने का अधिकार।
- किसी भी समय भविष्य के संचार के लिए अपनी सहमति वापस लेने का अधिकार।
- गोपनीयता से संबंधित किसी भी शिकायत के त्वरित समाधान के लिए संपर्क करने का अधिकार।

## 7. हमारे गोपनीयता एवं रोगी देखभाल डेस्क से संपर्क करें

यदि इस गोपनीयता नीति के बारे में आपका कोई प्रश्न है या आप अपने डेटा अधिकारों का उपयोग करना चाहते हैं, तो हमसे संपर्क करें:

- ईमेल: info@khairhealthcare.in
- फोन एवं व्हाट्सएप: +91 89215 46584
- पता: खैर इंटरनेशनल, कोंडोट्टी / कोट्टाक्कल, मलप्पुरम, केरल, भारत$pp_hi$
), 'गोपनीयता नीति | खैर इंटरनेशनल', 'जानें कि खैर इंटरनेशनल भारत के DPDP अधिनियम 2023 के तहत रोगी की गोपनीयता और परामर्श डेटा की सुरक्षा कैसे करता है।'),

('70000000-0000-0000-0000-000000000003', 'ar', 'سياسة الخصوصية', 'كيف يحمي مركز خير الدولي بياناتك الشخصية واستفساراتك الطبية', jsonb_build_object(
  'effective_date', '22 ديسمبر 2026',
  'body', $pp_ar$## 1. نظرة عامة والالتزام بالسرية

في مركز خير الدولي (تراث كوتاكال للأيورفيدا وإعادة التأهيل المتكامل)، نضع حماية خصوصية المرضى وسرية بياناتهم في صميم رعايتنا الطبية. توضح سياسة الخصوصية هذه كيفية جمع واستخدام وتخزين وحماية المعلومات الشخصية المقدمة عبر موقعنا الإلكتروني ونماذج حجز المواعيد والتواصل ومكتب رعاية المرضى عبر واتساب.

## 2. المعلومات التي نجمعها

عند تواصلك مع مركز خير الدولي عبر الموقع الإلكتروني أو طلب تنسيق الرعاية، قد نجمع المعلومات الضرورية فقط لخدمتك:

- بيانات الهوية والتواصل، بما في ذلك الاسم الكامل ورقم الهاتف أو الواتساب وعنوان البريد الإلكتروني.
- تفاصيل الموعد والاستفسار، مثل القسم الطبي المفضل والتاريخ والوقت المناسبين وموضوع الرسالة.
- التفاصيل الصحية أو العلاجية التي تختار مشاركتها طوعاً، مثل الأعراض أو أهداف التأهيل أو متطلبات الإقامة العلاجية.
- السجلات التقنية والأمنية الأساسية، مثل عنوان بروتوكول الإنترنت (IP) للحماية من إساءة الاستخدام والرسائل المزعجة.

## 3. كيفية استخدام معلوماتك

تُستخدم بياناتك الشخصية حصرياً لأغراض الرعاية الصحية المشروعة وخدمة المرضى:

- جدولة وتأكيد وإدارة الاستشارات الطبية وتقييمات إعادة التأهيل.
- تنسيق برامج الإقامة الداخلية وخدمات المرضى الدوليين والاستقبال من مطار كاليكوت الدولي.
- الرد على الاستفسارات العامة المرسلة عبر نموذج التواصل أو الهاتف أو واتساب.
- الحفاظ على أمن الموقع ومنع الطلبات الاحتيالية والوفاء بالالتزامات النظامية المعمول بها.

## 4. السرية الطبية ومشاركة المعلومات

نتعامل مع جميع بيانات المرضى والاستفسارات بسرية طبية تامة. لا يقوم مركز خير الدولي أبداً ببيع أو تأجير أو تبادل بياناتك الشخصية مع أي جهات تسويقية أو إعلانية.

- يقتصر الوصول إلى سجلات المواعيد والاستفسارات على الأطباء وأخصائيي التأهيل ومنسقي رعاية المرضى المعتمدين والملزمين بالسرية المهنية.
- تعمل خدمات الاستضافة وقواعد البيانات على بنية تحتية موثوقة ومشفرة حصرياً لتقديم خدمات المركز.
- لا يتم الإفصاح عن أي معلومات إلا إذا اقتضى القانون الهندي أو أمر قضائي أو جهة صحية تنظيمية مختصة ذلك.

## 5. أمن البيانات ومدة الاحتفاظ بها

نطبق ضوابط تقنية وإدارية صارمة لحماية بياناتك الشخصية من الوصول غير المصرح به أو التعديل أو الإفصاح:

- يتم تشفير جميع الاتصالات عبر الموقع باستخدام بروتوكول HTTPS الآمن.
- تُحفظ البيانات في قاعدة بيانات PostgreSQL مؤمّنة بسياسات أمان الصفوف (RLS) والتحكم بالصلاحيات حسب الدور وسجل تدقيق إداري.
- نحتفظ بالبيانات الشخصية فقط للمدة اللازمة لتنسيق رعايتك الطبية أو استمرارية العلاج أو الامتثال للأنظمة الصحية والقانونية في الهند.

## 6. حقوقك بموجب قانون حماية البيانات الشخصية الرقمية الهندي (DPDP) لعام 2023

وفقاً لقانون حماية البيانات الشخصية الرقمية الهندي (DPDP Act, 2023)، يحق لك ممارسة الحقوق التالية بشأن بياناتك الشخصية:

- طلب الاطلاع على ملخص البيانات الشخصية المحفوظة لدينا وكيفية معالجتها.
- طلب تصحيح أو استكمال أو تحديث أي بيانات شخصية غير دقيقة أو قديمة.
- طلب حذف بيانات الاستفسارات الشخصية التي لم تعد ضرورية لتنسيق الرعاية أو الامتثال القانوني.
- سحب موافقتك على التواصل المستقبلي في أي وقت عبر مراسلة مكتب رعاية المرضى.
- تقديم أي شكوى متعلقة بالخصوصية لمراجعتها ومعالجتها في الوقت المناسب من قبل إدارتنا.

## 7. التواصل مع مكتب الخصوصية ورعاية المرضى

إذا كانت لديك أي أسئلة حول سياسة الخصوصية هذه أو رغبت في ممارسة حقوق بياناتك، يرجى التواصل معنا عبر:

- البريد الإلكتروني: info@khairhealthcare.in
- الهاتف والواتساب: +91 89215 46584
- العنوان: مركز خير الدولي، كوندوتي / كوتاكال، مالابورام، كيرلا، الهند$pp_ar$
), 'سياسة الخصوصية | مركز خير الدولي', 'تعرّف على كيفية حماية مركز خير الدولي لسرية المرضى وبيانات الاستشارات وحقوق البيانات بموجب قانون DPDP الهندي 2023.')
ON CONFLICT (page_id, locale) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, content = EXCLUDED.content, meta_title = EXCLUDED.meta_title, meta_description = EXCLUDED.meta_description;

-- Terms of Service Content (EN, HI, AR)
INSERT INTO public.page_translations (page_id, locale, title, subtitle, content, meta_title, meta_description) VALUES
('70000000-0000-0000-0000-000000000004', 'en', 'Terms of Service', 'Terms governing use of the KHAIR International website and consultation request services', jsonb_build_object(
  'effective_date', '22 December 2026',
  'body', $tos_en$## 1. Acceptance & Website Purpose

By accessing or using the KHAIR International website, you agree to be bound by these Terms of Service. This website provides general institutional information regarding our Ayurveda, Physiotherapy, Naturopathy & Yoga, Speech Therapy, Advanced Ano-Rectal Clinic, and Occupational Therapy departments, as well as online enquiry channels for prospective patients and families.

## 2. Medical Advice Disclaimer

All content published on this website — including descriptions of departments, therapies, rehabilitation programmes, and clinician profiles — is provided strictly for general educational and informational purposes.

- Nothing on this website constitutes a medical diagnosis, prescription, clinical recommendation, or substitute for an in-person evaluation by a qualified physician.
- Submitting an online form or WhatsApp message does not by itself establish a doctor-patient relationship.
- If you are experiencing a medical emergency, please contact local emergency services or visit the nearest emergency hospital immediately.

## 3. Appointments, Consultations & Rescheduling

Our online booking form and WhatsApp desk are designed to make scheduling your visit straightforward and responsive:

- An online appointment submission or WhatsApp message represents an initial request and is confirmed only after our patient coordination desk contacts you with a verified date and time slot.
- You agree to provide accurate and complete contact information so our coordinators can reach you regarding your consultation or residential stay plan.
- If you need to reschedule or cancel a confirmed appointment, please notify our desk in advance via phone or WhatsApp so we may accommodate other patients.
- Clinical treatment durations, inpatient room availability, and international stay arrangements are finalized following physician assessment.

## 4. Acceptable Use

When using this website, you agree to act responsibly and lawfully:

- Do not submit false, misleading, offensive, or unauthorized enquiries on behalf of others.
- Do not attempt to bypass website security controls, probe administrative endpoints, deploy automated scraping tools, or disrupt website availability.
- Do not upload or transmit malicious code, spam, or unlawful content through any form on this site.

## 5. Intellectual Property

All branding, trademarks, the KHAIR International name and emblem, editorial copy, multilingual translations, layouts, and photographs published on this website are the intellectual property of KHAIR International or licensed for its use. You may view and print content solely for personal, non-commercial healthcare reference; reproduction, redistribution, or commercial use without prior written consent is prohibited.

## 6. Third-Party Services & External Links

This website may provide direct links to third-party platforms such as WhatsApp and Google Maps for your convenience. KHAIR International does not control and is not responsible for the content, availability, or privacy practices of external platforms, which remain governed by their respective terms.

## 7. Limitation of Liability

While we strive to keep all hospital schedules, department descriptions, and contact information accurate and current, this website is provided on an "as is" and "as available" basis. To the fullest extent permitted by applicable law, KHAIR International shall not be liable for any indirect, incidental, or consequential damages arising from your use of, or inability to access, this website.

## 8. Governing Law & Jurisdiction

These Terms of Service and any dispute arising out of or relating to your use of this website shall be governed by and construed in accordance with the laws of India. The courts of competent jurisdiction in Kerala, India shall have exclusive jurisdiction over any such disputes.

## 9. Contact Information

For questions regarding these Terms of Service or our patient services, please contact KHAIR International:

- Email: info@khairhealthcare.in
- Phone & WhatsApp: +91 89215 46584
- Address: KHAIR International, Kondotty / Kottakkal, Malappuram, Kerala, India$tos_en$
), 'Terms of Service | KHAIR International', 'Review the Terms of Service, medical disclaimer, appointment policy, and legal governance for KHAIR International, Kerala, India.'),

('70000000-0000-0000-0000-000000000004', 'hi', 'सेवा की शर्तें', 'खैर इंटरनेशनल वेबसाइट और परामर्श अनुरोध सेवाओं के उपयोग से संबंधित नियम व शर्तें', jsonb_build_object(
  'effective_date', '22 दिसंबर 2026',
  'body', $tos_hi$## 1. स्वीकृति और वेबसाइट का उद्देश्य

खैर इंटरनेशनल की वेबसाइट का उपयोग करके आप इन सेवा की शर्तों से सहमत होते हैं। यह वेबसाइट हमारे आयुर्वेद, फिजियोथेरेपी, प्राकृतिक चिकित्सा एवं योग, स्पीच थेरेपी, उन्नत एनो-रेक्टल क्लिनिक और ऑक्यूपेशनल थेरेपी विभागों तथा ऑनलाइन पूछताछ सेवाओं के बारे में सामान्य जानकारी प्रदान करती है।

## 2. चिकित्सा सलाह अस्वीकरण

इस वेबसाइट पर प्रकाशित सभी सामग्री — जिसमें विभागों, उपचारों, पुनर्वास कार्यक्रमों और चिकित्सकों का विवरण शामिल है — केवल सामान्य जानकारी के उद्देश्य से है।

- इस वेबसाइट की कोई भी जानकारी चिकित्सा निदान, नुस्खे या योग्य चिकित्सक द्वारा प्रत्यक्ष परीक्षण का विकल्प नहीं है।
- ऑनलाइन फॉर्म या व्हाट्सएप संदेश भेजने मात्र से डॉक्टर-रोगी संबंध स्थापित नहीं होता।
- किसी भी चिकित्सीय आपात स्थिति में कृपया तुरंत स्थानीय आपातकालीन सेवाओं या निकटतम आपातकालीन अस्पताल से संपर्क करें।

## 3. अपॉइंटमेंट, परामर्श और पुनर्निर्धारण

हमारा ऑनलाइन बुकिंग फॉर्म और व्हाट्सएप डेस्क आपकी यात्रा और परामर्श की योजना को सरल बनाने के लिए है:

- ऑनलाइन अपॉइंटमेंट या व्हाट्सएप अनुरोध प्रारंभिक पंजीकरण है और इसकी अंतिम पुष्टि हमारे रोगी समन्वय डेस्क द्वारा संपर्क किए जाने के बाद ही होती है।
- आप सही और पूर्ण संपर्क विवरण प्रदान करने के लिए सहमत हैं ताकि हमारी टीम आपसे समय पर संपर्क कर सके।
- यदि आपको किसी पुष्टि किए गए अपॉइंटमेंट को बदलना या रद्द करना हो, तो कृपया फोन या व्हाट्सएप के माध्यम से पूर्व सूचना दें।
- उपचार की अवधि, आवासीय कमरे की उपलब्धता और अंतर्राष्ट्रीय ठहराव की योजना चिकित्सक के मूल्यांकन के बाद अंतिम रूप से तय की जाती है।

## 4. स्वीकार्य उपयोग

इस वेबसाइट का उपयोग करते समय आप जिम्मेदार और विधि-सम्मत आचरण के लिए सहमत हैं:

- गलत, भ्रामक या किसी अन्य व्यक्ति की अनुमति के बिना पूछताछ प्रस्तुत न करें।
- वेबसाइट की सुरक्षा प्रणालियों को बायपास करने, अनधिकृत पहुंच का प्रयास करने, स्वचालित स्क्रैपिंग करने या सेवा को बाधित करने का प्रयास न करें।
- किसी भी फॉर्म के माध्यम से दुर्भावनापूर्ण कोड, स्पैम या अवैध सामग्री न भेजें।

## 5. बौद्धिक संपदा

खैर इंटरनेशनल का नाम, आधिकारिक प्रतीक, ब्रांडिंग, बहुभाषी सामग्री, डिज़ाइन और तस्वीरें खैर इंटरनेशनल की बौद्धिक संपदा हैं और कॉपीराइट कानूनों द्वारा संरक्षित हैं। बिना पूर्व लिखित अनुमति के इनका व्यावसायिक उपयोग या पुनःप्रकाशन प्रतिबंधित है।

## 6. तृतीय-पक्ष सेवाएं और बाहरी लिंक

आपकी सुविधा के लिए वेबसाइट पर व्हाट्सएप और गूगल मैप्स जैसे बाहरी प्लेटफॉर्म के लिंक हो सकते हैं। इन बाहरी सेवाओं की सामग्री, उपलब्धता या गोपनीयता नीतियों के लिए खैर इंटरनेशनल उत्तरदायी नहीं है।

## 7. दायित्व की सीमा

यद्यपि हम वेबसाइट की सभी जानकारी को सटीक और अद्यतन रखने का निरंतर प्रयास करते हैं, यह वेबसाइट "जैसी है" के आधार पर उपलब्ध कराई जाती है। लागू कानून द्वारा अनुमत अधिकतम सीमा तक, वेबसाइट के उपयोग या अस्थायी अनुपलब्धता से होने वाले किसी भी अप्रत्यक्ष या परिणामी नुकसान के लिए खैर इंटरनेशनल उत्तरदायी नहीं होगा।

## 8. लागू कानून और अधिकार क्षेत्र

ये सेवा की शर्तें भारत के कानूनों के अधीन हैं और उन्हीं के अनुसार इनकी व्याख्या की जाएगी। इन शर्तों से उत्पन्न किसी भी विवाद के लिए केरल, भारत के सक्षम न्यायालयों का अनन्य अधिकार क्षेत्र होगा।

## 9. संपर्क जानकारी

इन सेवा की शर्तों या हमारी रोगी सेवाओं से संबंधित किसी भी प्रश्न के लिए कृपया संपर्क करें:

- ईमेल: info@khairhealthcare.in
- फोन एवं व्हाट्सएप: +91 89215 46584
- पता: खैर इंटरनेशनल, कोंडोट्टी / कोट्टाक्कल, मलप्पुरम, केरल, भारत$tos_hi$
), 'सेवा की शर्तें | खैर इंटरनेशनल', 'खैर इंटरनेशनल, केरल (भारत) की सेवा की शर्तें, चिकित्सा अस्वीकरण, अपॉइंटमेंट नियम और कानूनी अधिकार क्षेत्र पढ़ें।'),

('70000000-0000-0000-0000-000000000004', 'ar', 'شروط الخدمة', 'الشروط المنظمة لاستخدام موقع مركز خير الدولي وخدمات طلب الاستشارات', jsonb_build_object(
  'effective_date', '22 ديسمبر 2026',
  'body', $tos_ar$## 1. القبول والغرض من الموقع

بدخولك إلى موقع مركز خير الدولي أو استخدامه، فإنك توافق على الالتزام بشروط الخدمة هذه. يقدم هذا الموقع معلومات مؤسسية عامة حول أقسام الأيورفيدا، والعلاج الطبيعي وإعادة التأهيل، والناتوروباثي واليوغا، وعلاج النطق والتخاطب، وعيادة أمراض الشرج والمستقيم المتقدمة، والعلاج الوظيفي، إضافة إلى قنوات طلب الاستشارات عبر الإنترنت.

## 2. إخلاء المسؤولية الطبية

جميع المحتويات المنشورة على هذا الموقع — بما في ذلك وصف الأقسام والعلاجات وبرامج التأهيل وملفات الأطباء — مخصصة للأغراض التثقيفية والمعلوماتية العامة فقط.

- لا يُعد أي محتوى في هذا الموقع تشخيصاً طبياً أو وصفة علاجية أو بديلاً عن الفحص المباشر لدى طبيب مختص.
- إرسال نموذج إلكتروني أو رسالة عبر واتساب لا ينشئ بحد ذاته علاقة طبية مباشرة بين الطبيب والمريض.
- في حالات الطوارئ الطبية، يرجى الاتصال فوراً بخدمات الطوارئ المحلية أو التوجه إلى أقرب مستشفى طوارئ.

## 3. المواعيد والاستشارات وإعادة الجدولة

تم تصميم نموذج الحجز الإلكتروني ومكتب الواتساب لتسهيل تنسيق زيارتك بمرونة ووضوح:

- يُعد طلب الموعد عبر الموقع أو واتساب طلباً أولياً، ولا يُعتبر مؤكداً إلا بعد تواصل مكتب تنسيق المرضى معك لتأكيد التاريخ والوقت.
- توافق على تقديم بيانات تواصل صحيحة ودقيقة لتمكين فريقنا من متابعة طلب الاستشارة أو خطة الإقامة.
- في حال رغبتك في تعديل أو إلغاء موعد مؤكد، يرجى إخطار مكتبنا مسبقاً عبر الهاتف أو واتساب.
- يتم تحديد مدة البرامج العلاجية وتوفر الغرف الداخلية وترتيبات إقامة المرضى الدوليين بشكل نهائي بعد التقييم الطبي.

## 4. الاستخدام المقبول

عند استخدام هذا الموقع، فإنك تلتزم بالتصرف بصورة قانونية ومسؤولة:

- عدم إرسال بيانات غير صحيحة أو مضللة أو استفسارات نيابة عن الغير دون إذنهم.
- عدم محاولة تجاوز أنظمة أمن الموقع أو اختبار المسارات الإدارية أو استخدام أدوات الجمع الآلي أو تعطيل الخدمة.
- عدم إرسال أي برمجيات ضارة أو رسائل عشوائية أو محتوى غير قانوني عبر نماذج الموقع.

## 5. حقوق الملكية الفكرية

جميع العلامات التجارية واسم وشعار مركز خير الدولي والنصوص والترجمات والتصاميم والصور المنشورة على هذا الموقع هي ملكية فكرية محمية لمركز خير الدولي. يُسمح بالاطلاع عليها للاستخدام الشخصي غير التجاري فقط، ويُحظر نسخها أو إعادة نشرها أو استغلالها تجارياً دون موافقة خطية مسبقة.

## 6. الخدمات والروابط الخارجية

قد يتضمن الموقع روابط مباشرة لخدمات خارجية مثل واتساب وخرائط جوجل لتسهيل تواصلك ووصولك إلينا. لا يتحمل مركز خير الدولي مسؤولية محتوى أو توفر أو سياسات الخصوصية لتلك المنصات الخارجية.

## 7. تحديد المسؤولية

بينما نحرص على دقة وحداثة المعلومات المنشورة، يُقدّم هذا الموقع "كما هو" وحسب التوفر. وإلى أقصى حد يسمح به القانون المعمول به، لا يتحمل مركز خير الدولي أي مسؤولية عن الأضرار غير المباشرة أو التبعية الناتجة عن استخدام الموقع أو تعذر الوصول المؤقت إليه.

## 8. القانون المعمول به والاختصاص القضائي

تخضع شروط الخدمة هذه وأي نزاع ينشأ عنها أو يتعلق باستخدام الموقع لقوانين جمهورية الهند، وتختص المحاكم المختصة في ولاية كيرلا بالهند وحدها بالفصل في أي نزاعات من هذا القبيل.

## 9. معلومات التواصل

لأي استفسار حول شروط الخدمة هذه أو خدمات المرضى، يرجى التواصل مع مركز خير الدولي:

- البريد الإلكتروني: info@khairhealthcare.in
- الهاتف والواتساب: +91 89215 46584
- العنوان: مركز خير الدولي، كوندوتي / كوتاكال، مالابورام، كيرلا، الهند$tos_ar$
), 'شروط الخدمة | مركز خير الدولي', 'اطلع على شروط الخدمة وإخلاء المسؤولية الطبية وسياسة المواعيد والقانون المنظم لمركز خير الدولي في كيرلا، الهند.')
ON CONFLICT (page_id, locale) DO UPDATE SET title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, content = EXCLUDED.content, meta_title = EXCLUDED.meta_title, meta_description = EXCLUDED.meta_description;

-- 10. SEO METADATA FOR ALL 13 ROUTES (8 CORE + 5 LOCATION ROUTES) × 3 LOCALES (39 ROWS)
INSERT INTO public.seo_metadata (route_path, locale, title, description, og_title, og_description, og_image, robots) VALUES
('/', 'en', 'KHAIR International — Best Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty, Calicut & Kerala', 'Authentic Kottakkal Ayurveda, Panchakarma, Physiotherapy, Neuro-Rehabilitation, Speech Therapy, Naturopathy & Ano-Rectal Care in Kondotty near Calicut International Airport (CCJ), serving Calicut (Kozhikode), Kottakkal, Malappuram & Kerala. Call +91 89215 46584.', 'KHAIR International — Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty, Calicut & Kerala', 'Minutes from Calicut International Airport (CCJ) in Kondotty, Kerala. High-quality private rooms, Kottakkal Ayurveda, physiotherapy & international patient care.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/', 'hi', 'खैर इंटरनेशनल — कोंडोट्टी, कालीकट और केरल में सर्वश्रेष्ठ आयुर्वेद, फिजियोथेरेपी एवं पुनर्वास अस्पताल', 'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) के निकट कोंडोट्टी, मलप्पुरम (केरल) में प्रामाणिक कोट्टाक्कल आयुर्वेद, पंचकर्म, फिजियोथेरेपी, न्यूरो-पुनर्वास, स्पीच थेरेपी और नेचुरोपैथी। कॉल करें: +91 89215 46584।', 'खैर इंटरनेशनल — कोंडोट्टी, कालीकट और केरल का प्रमुख आयुर्वेद व पुनर्वास अस्पताल', 'कालीकट एयरपोर्ट के पास शांत आवासीय कमरे, कोट्टाक्कल आयुर्वेद और आधुनिक पुनर्वास।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/', 'ar', 'مركز خير الدولي — أفضل مستشفى أيورفيدا وعلاج طبيعي وإعادة تأهيل في كوندوتي وكاليكوت وكيرالا', 'أيورفيدا كوتاكال الأصيلة، البانشاكارما، العلاج الطبيعي والتأهيل العصبي، علاج النطق، والطب الطبيعي في كوندوتي بالقرب من مطار كاليكوت الدولي (CCJ) لمرضى كاليكوت وكوتاكال وكيرالا والمرضى الدوليين. هاتف وواتساب: +91 89215 46584.', 'مركز خير الدولي — مستشفى الأيورفيدا والعلاج الطبيعي في كوندوتي وكاليكوت، كيرالا', 'على بُعد دقائق من مطار كاليكوت الدولي في كيرالا مع غرف خاصة عالية الجودة وخدمات للمرضى الدوليين.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/about', 'en', 'About KHAIR International | Ayurveda & Rehabilitation Hospital in Kondotty, Calicut & Kerala', 'Discover KHAIR International in Kondotty near Calicut International Airport (CCJ), Kerala — uniting classical Kottakkal heritage Ayurveda with evidence-based physiotherapy and neurological rehabilitation.', 'About KHAIR International — Kondotty, Calicut & Kottakkal Heritage Care', 'Where classical Kottakkal Ayurvedic wisdom converges with modern physical and neurological rehabilitation in Kerala.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/about', 'hi', 'हमारे बारे में | खैर इंटरनेशनल — कोंडोट्टी, कालीकट और कोट्टाक्कल विरासत आयुर्वेद अस्पताल, केरल', 'कालीकट एयरपोर्ट के पास कोंडोट्टी, केरल में स्थित खैर इंटरनेशनल — जहाँ कोट्टाक्कल की पारंपरिक आयुर्वेदिक विरासत और आधुनिक शारीरिक व न्यूरोलॉजिकल पुनर्वास का संगम होता है।', 'खैर इंटरनेशनल के बारे में — कोंडोट्टी और कालीकट, केरल', 'कोट्टाक्कल विरासत आयुर्वेद और आधुनिक पुनर्वास पर आधारित समग्र स्वास्थ्य सेवा।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/about', 'ar', 'من نحن | مركز خير الدولي — مستشفى الأيورفيدا والتأهيل في كوندوتي وكاليكوت، كيرالا', 'تعرّف على مركز خير الدولي في كوندوتي بالقرب من مطار كاليكوت الدولي بكيرالا، حيث تلتقي حكمة أيورفيدا كوتاكال الأصيلة بإعادة التأهيل الطبي الحديث.', 'عن مركز خير الدولي — كوندوتي وكاليكوت وكوتاكال، كيرالا', 'رعاية صحية تكاملية تجمع بين أيورفيدا كوتاكال الأصيلة وإعادة التأهيل الطبي الحديث في كيرالا.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/departments', 'en', 'Clinical Departments — Ayurveda, Physiotherapy, Speech Therapy & Naturopathy | KHAIR Kondotty, Calicut, Kerala', 'Explore KHAIR International clinical departments in Kondotty near Calicut Airport, Kerala: Ayurveda & Panchakarma, Physiotherapy & Neuro-Rehab, Naturopathy & Yoga, Speech Therapy, Advanced Ano-Rectal Clinic & Occupational Therapy.', 'Clinical Departments | KHAIR International Kondotty, Calicut & Kerala', 'Six integrated clinical specialties combining Kottakkal Ayurveda with modern rehabilitation in Kerala.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png', 'index, follow'),
('/departments', 'hi', 'चिकित्सा विभाग — आयुर्वेद, फिजियोथेरेपी, स्पीच थेरेपी और नेचुरोपैथी | खैर कोंडोट्टी, कालीकट, केरल', 'कोंडोट्टी (कालीकट एयरपोर्ट के पास, केरल) में खैर इंटरनेशनल के विभाग: आयुर्वेद व पंचकर्म, फिजियोथेरेपी व न्यूरो-पुनर्वास, नेचुरोपैथी एवं योग, स्पीच थेरेपी, एनो-रेक्टल क्लिनिक और ऑक्यूपेशनल थेरेपी।', 'हमारे चिकित्सा विभाग | खैर इंटरनेशनल कोंडोट्टी व कालीकट, केरल', 'प्रामाणिक कोट्टाक्कल आयुर्वेद और आधुनिक पुनर्वास के छह विशेष विभाग।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png', 'index, follow'),
('/departments', 'ar', 'الأقسام الطبية — الأيورفيدا والعلاج الطبيعي وعلاج النطق واليوغا | مركز خير كوندوتي وكاليكوت، كيرالا', 'استكشف أقسام مركز خير الدولي في كوندوتي بالقرب من مطار كاليكوت بكيرالا: الأيورفيدا والبانشاكارما، العلاج الطبيعي والتأهيل العصبي، الطب الطبيعي واليوغا، علاج النطق، عيادة الشرج والمستقيم، والعلاج الوظيفي.', 'الأقسام الطبية المتخصصة | مركز خير الدولي كيرالا', 'ستة أقسام سريرية متكاملة للأيورفيدا وإعادة التأهيل الطبي في كيرالا.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png', 'index, follow'),

('/doctors', 'en', 'Ayurveda Doctors & Rehabilitation Specialists in Kondotty, Calicut & Kerala | KHAIR International', 'Meet our experienced Ayurveda physicians, neuro-rehabilitation consultants, and physiotherapists at KHAIR International in Kondotty near Calicut International Airport, Malappuram, Kerala.', 'Medical Experts & Specialists | KHAIR International Kondotty & Calicut, Kerala', 'Senior Ayurveda doctors and rehabilitation specialists serving Kondotty, Calicut, Kottakkal & international patients.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/doctors', 'hi', 'आयुर्वेद चिकित्सक और पुनर्वास विशेषज्ञ — कोंडोट्टी, कालीकट और केरल | खैर इंटरनेशनल', 'कोंडोट्टी, कालीकट (कोझिकोड) और केरल में खैर इंटरनेशनल के अनुभवी आयुर्वेद चिकित्सकों, फिजियोथेरेपिस्टों और न्यूरो-पुनर्वास विशेषज्ञों से मिलें।', 'हमारे चिकित्सक एवं विशेषज्ञ | खैर इंटरनेशनल केरल', 'कोंडोट्टी, कालीकट और कोट्टाक्कल क्षेत्र के वरिष्ठ आयुर्वेद व पुनर्वास विशेषज्ञ।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/doctors', 'ar', 'أطباء الأيورفيدا وأخصائيو إعادة التأهيل في كوندوتي وكاليكوت وكيرالا | مركز خير الدولي', 'تعرّف على نخبة أطباء الأيورفيدا واستشاريي العلاج الطبيعي وإعادة التأهيل العصبي في مركز خير الدولي بكوندوتي بالقرب من مطار كاليكوت في كيرالا.', 'الأطباء والاستشاريون | مركز خير الدولي كوندوتي وكاليكوت، كيرالا', 'فريق طبي متخصص في الأيورفيدا والتأهيل الطبي لخدمة المرضى في كيرالا والعالم.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/gallery', 'en', 'Hospital Rooms, Therapy Suites & Gallery | KHAIR International Kondotty, Calicut, Kerala', 'Tour our high-quality private residential rooms, classical Ayurvedic therapy suites, and physiotherapy units at KHAIR International in Kondotty near Calicut International Airport, Kerala.', 'Facilities, Rooms & Treatment Gallery | KHAIR International Kerala', 'Explore the peaceful healing suites, private rooms, and rehabilitation spaces at KHAIR International in Kondotty, Kerala.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/gallery', 'hi', 'अस्पताल के कमरे, उपचार कक्ष और सुविधाएं गैलरी | खैर इंटरनेशनल कोंडोट्टी, कालीकट, केरल', 'कालीकट एयरपोर्ट के निकट कोंडोट्टी, केरल में खैर इंटरनेशनल के उच्च गुणवत्ता वाले निजी कमरों, आयुर्वेद चिकित्सा कक्षों और फिजियोथेरेपी सुविधाओं की झलक देखें।', 'केंद्र एवं सुविधाएं गैलरी | खैर इंटरनेशनल कोंडोट्टी, केरल', 'खैर इंटरनेशनल के शांत उपचारात्मक वातावरण और निजी कमरों की तस्वीरें देखें।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/gallery', 'ar', 'معرض الغرف والمرافق وجلسات العلاج | مركز خير الدولي كوندوتي وكاليكوت، كيرالا', 'استعرض صور الغرف الخاصة عالية الجودة، وغرف الأيورفيدا، وصالات العلاج الطبيعي وإعادة التأهيل في مركز خير الدولي بكوندوتي بالقرب من مطار كاليكوت في كيرالا.', 'معرض المرافق والغرف | مركز خير الدولي كيرالا', 'اكتشف البيئة الاستشفائية الهادئة ومرافق الإقامة والعلاج في مركز خير الدولي.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/contact', 'en', 'Contact & Book Appointment | KHAIR International Kondotty, Near Calicut Airport, Kerala', 'Book an Ayurveda, Physiotherapy, Speech Therapy or Rehabilitation appointment at KHAIR International in Kondotty near Calicut International Airport (CCJ), Malappuram, Kerala. Call or WhatsApp +91 89215 46584.', 'Contact & Consultation Booking | KHAIR International Kondotty, Kerala', 'Call or WhatsApp +91 89215 46584 for appointments, private room availability & airport pickup from Calicut International Airport.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/contact', 'hi', 'संपर्क और अपॉइंटमेंट बुकिंग | खैर इंटरनेशनल कोंडोट्टी, कालीकट एयरपोर्ट के पास, केरल', 'कोंडोट्टी (कालीकट अंतर्राष्ट्रीय हवाई अड्डे के पास, मलप्पुरम, केरल) में खैर इंटरनेशनल में परामर्श बुक करें। आधिकारिक फोन व व्हाट्सएप: +91 89215 46584।', 'संपर्क करें एवं अपॉइंटमेंट बुक करें | खैर इंटरनेशनल केरल', 'अपॉइंटमेंट, निजी कमरे और एयरपोर्ट पिकअप के लिए +91 89215 46584 पर संपर्क करें।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/contact', 'ar', 'اتصل بنا وحجز المواعيد | مركز خير الدولي كوندوتي، بالقرب من مطار كاليكوت، كيرالا', 'احجز استشارة للأيورفيدا أو العلاج الطبيعي أو إعادة التأهيل في مركز خير الدولي بكوندوتي بالقرب من مطار كاليكوت الدولي في كيرالا. الهاتف وواتساب: +91 89215 46584.', 'تواصل واحجز استشارتك | مركز خير الدولي كيرالا', 'تواصل عبر الاتصال أو واتساب على +91 89215 46584 للحجز والاستفسار عن الغرف والاستقبال من المطار.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/locations', 'en', 'Locations We Serve — Kondotty, Calicut (Kozhikode), Kottakkal & Kerala | KHAIR International', 'Discover KHAIR International in Kondotty near Calicut International Airport (CCJ) — serving Calicut (Kozhikode), Kottakkal, Malappuram, Kerala & international guests with Ayurveda, Physiotherapy, Speech Therapy & Rehabilitation.', 'Locations — Kondotty, Calicut, Kottakkal & Kerala | KHAIR International', 'Minutes from Calicut International Airport (CCJ) serving Kondotty, Calicut, Kottakkal, Malappuram, Kerala & GCC patients.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/locations', 'hi', 'हमारे सेवा क्षेत्र — कोंडोट्टी, कालीकट (कोझिकोड), कोट्टाक्कल और केरल | खैर इंटरनेशनल', 'कालीकट अंतर्राष्ट्रीय हवाई अड्डे के पास कोंडोट्टी में स्थित खैर इंटरनेशनल — कालीकट (कोझिकोड), कोट्टाक्कल, मलप्पुरम, केरल और अंतर्राष्ट्रीय रोगियों के लिए आयुर्वेद व पुनर्वास केंद्र।', 'सेवा क्षेत्र — कोंडोट्टी, कालीकट, कोट्टाक्कल और केरल | खैर इंटरनेशनल', 'कालीकट एयरपोर्ट से 5–10 मिनट की दूरी पर संपूर्ण केरल के लिए एकीकृत आयुर्वेद व पुनर्वास।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/locations', 'ar', 'مواقع خدماتنا — كوندوتي، كاليكوت، كوتاكال وكيرالا | مركز خير الدولي', 'مركز خير الدولي في كوندوتي بالقرب من مطار كاليكوت الدولي يخدم كاليكوت (كوزيكود)، كوتاكال، مالابورام، كيرالا والمرضى الدوليين في الأيورفيدا والعلاج الطبيعي وإعادة التأهيل.', 'مواقعنا — كوندوتي وكاليكوت وكوتاكال وكيرالا | مركز خير الدولي', 'على بُعد 5–10 دقائق من مطار كاليكوت الدولي لخدمة مرضى كيرالا ودول الخليج.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/locations/kondotty', 'en', 'Best Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty | KHAIR International', 'KHAIR International in Kondotty near Calicut International Airport (CCJ) offers Kottakkal Ayurveda, Panchakarma, Physiotherapy, Neuro-Rehab, Speech Therapy, Naturopathy & Ano-Rectal Care with high-quality rooms. Call +91 89215 46584.', 'Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty | KHAIR International', 'Minutes from Calicut International Airport (CCJ) in Kondotty, Malappuram, Kerala.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/locations/kondotty', 'hi', 'कोंडोट्टी में सर्वश्रेष्ठ आयुर्वेद, फिजियोथेरेपी और पुनर्वास अस्पताल | खैर इंटरनेशनल', 'कालीकट अंतर्राष्ट्रीय हवाई अड्डे के पास कोंडोट्टी (केरल) में खैर इंटरनेशनल — कोट्टाक्कल आयुर्वेद, पंचकर्म, फिजियोथेरेपी, स्पीच थेरेपी, नेचुरोपैथी और एनो-रेक्टल देखभाल। कॉल करें: +91 89215 46584।', 'कोंडोट्टी आयुर्वेद व पुनर्वास अस्पताल | खैर इंटरनेशनल', 'कालीकट एयरपोर्ट के पास कोंडोट्टी, मलप्पुरम में आवासीय आयुर्वेद व फिजियोथेरेपी।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/locations/kondotty', 'ar', 'أفضل مستشفى أيورفيدا وعلاج طبيعي وإعادة تأهيل في كوندوتي، كيرالا | مركز خير الدولي', 'مركز خير الدولي في كوندوتي بالقرب من مطار كاليكوت الدولي يقدم أيورفيدا كوتاكال، البانشاكارما، العلاج الطبيعي والتأهيل العصبي، علاج النطق، والطب الطبيعي مع غرف إقامة عالية الجودة. اتصل على +91 89215 46584.', 'مستشفى الأيورفيدا والتأهيل في كوندوتي | مركز خير الدولي', 'على بُعد 5–10 دقائق من مطار كاليكوت الدولي في كوندوتي، مالابورام، كيرالا.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/locations/calicut', 'en', 'Best Ayurveda, Physiotherapy & Neuro-Rehab Hospital near Calicut (Kozhikode) | KHAIR International', 'Looking for the best Ayurveda, Panchakarma, Stroke & Neuro-Rehabilitation, Physiotherapy, or Speech Therapy hospital in Calicut (Kozhikode)? KHAIR International is minutes from Calicut Airport with serene residential rooms. Call +91 89215 46584.', 'Ayurveda & Neuro-Rehabilitation Hospital near Calicut (Kozhikode) | KHAIR', 'Serving Kozhikode families & Calicut International Airport travellers with integrated Ayurveda and physiotherapy.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817095/khair/departments/cotp7hb7ynczzl8mpiq4.png', 'index, follow'),
('/locations/calicut', 'hi', 'कालीकट (कोझिकोड) के पास सर्वश्रेष्ठ आयुर्वेद और फिजियोथेरेपी अस्पताल | खैर इंटरनेशनल', 'कालीकट (कोझिकोड) में आयुर्वेद, पंचकर्म, स्ट्रोक पुनर्वास, फिजियोथेरेपी और स्पीच थेरेपी के लिए खैर इंटरनेशनल। कालीकट एयरपोर्ट से कुछ ही मिनटों की दूरी पर शांत आवासीय कमरे। कॉल करें +91 89215 46584।', 'कालीकट (कोझिकोड) आयुर्वेद व पुनर्वास अस्पताल | खैर इंटरनेशनल', 'कोझिकोड और कालीकट एयरपोर्ट कॉरिडोर के लिए शांत आवासीय आयुर्वेद व न्यूरो-पुनर्वास।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817095/khair/departments/cotp7hb7ynczzl8mpiq4.png', 'index, follow'),
('/locations/calicut', 'ar', 'أفضل مستشفى أيورفيدا وعلاج طبيعي وإعادة تأهيل بالقرب من كاليكوت، كيرالا | مركز خير الدولي', 'تبحث عن أفضل مستشفى أيورفيدا وبانشاكارما وعلاج طبيعي وتأهيل الجلطات الدماغية في كاليكوت (كوزيكود)؟ يقع مركز خير الدولي على بُعد دقائق من مطار كاليكوت الدولي بغرف إقامة هادئة. اتصل على +91 89215 46584.', 'مستشفى الأيورفيدا والعلاج الطبيعي في كاليكوت (كوزيكود) | مركز خير الدولي', 'قريب جداً من مطار كاليكوت الدولي ومدينة كوزيكود لبرامج الأيورفيدا والتأهيل الطبي.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817095/khair/departments/cotp7hb7ynczzl8mpiq4.png', 'index, follow'),

('/locations/kottakkal', 'en', 'Kottakkal Heritage Ayurveda, Panchakarma & Rehabilitation Hospital | KHAIR International', 'Experience authentic Kottakkal heritage Ayurveda & Panchakarma combined with modern physiotherapy, neuro-rehab & speech therapy at KHAIR International, Malappuram, Kerala. Minutes from Calicut Airport. Call +91 89215 46584.', 'Kottakkal Heritage Ayurveda & Rehabilitation | KHAIR International Kerala', 'Classical Kottakkal Panchakarma integrated with modern physiotherapy and neuro-rehabilitation in Malappuram, Kerala.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png', 'index, follow'),
('/locations/kottakkal', 'hi', 'कोट्टाक्कल विरासत आयुर्वेद, पंचकर्म और पुनर्वास अस्पताल | खैर इंटरनेशनल, केरल', 'मलप्पुरम, केरल में प्रामाणिक कोट्टाक्कल आयुर्वेद और पंचकर्म का आधुनिक फिजियोथेरेपी, न्यूरो-रिहैब व स्पीच थेरेपी के साथ संगम। कालीकट एयरपोर्ट के निकट। कॉल करें +91 89215 46584।', 'कोट्टाक्कल विरासत आयुर्वेद एवं पुनर्वास | खैर इंटरनेशनल केरल', 'मलप्पुरम में पारंपरिक कोट्टाक्कल पंचकर्म और आधुनिक पुनर्वास की समग्र देखभाल।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png', 'index, follow'),
('/locations/kottakkal', 'ar', 'أيورفيدا كوتاكال الأصيلة والبانشاكارما وإعادة التأهيل في كيرالا | مركز خير الدولي', 'اختبر أيورفيدا كوتاكال الأصيلة وبرامج البانشاكارما المتكاملة مع العلاج الطبيعي والتأهيل العصبي في مركز خير الدولي بمالابورام، كيرالا، بالقرب من مطار كاليكوت. اتصل على +91 89215 46584.', 'أيورفيدا كوتاكال وإعادة التأهيل | مركز خير الدولي كيرالا', 'تراث كوتاكال الأصيل في الأيورفيدا والبانشاكارما مع أحدث بروتوكولات العلاج الطبيعي.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png', 'index, follow'),

('/locations/kerala', 'en', 'Best Ayurveda, Panchakarma & Holistic Rehabilitation Hospital in Kerala | KHAIR International', 'KHAIR International is a premier Ayurveda, Panchakarma, Physiotherapy, Neuro-Rehabilitation, Speech Therapy & Naturopathy hospital in Kerala near Calicut International Airport (CCJ), offering high-quality residential rooms & airport pickup for Indian and GCC/international patients. Call +91 89215 46584.', 'Ayurveda, Panchakarma & Holistic Rehabilitation Hospital in Kerala | KHAIR', 'Trusted residential Ayurveda & rehabilitation sanctuary in Kerala near Calicut International Airport for Indian & international guests.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817217/khair/departments/lr77dv1w2wavazrqxbwc.png', 'index, follow'),
('/locations/kerala', 'hi', 'केरल में सर्वश्रेष्ठ आयुर्वेद, पंचकर्म और समग्र पुनर्वास अस्पताल | खैर इंटरनेशनल', 'केरल में कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) के निकट खैर इंटरनेशनल — प्रामाणिक आयुर्वेद, पंचकर्म, फिजियोथेरेपी, न्यूरो-रिहैब, स्पीच थेरेपी और नेचुरोपैथी। उच्च गुणवत्ता वाले कमरे और एयरपोर्ट पिकअप। कॉल करें +91 89215 46584।', 'केरल का प्रमुख आयुर्वेद व पुनर्वास अस्पताल | खैर इंटरनेशनल', 'भारतीय और अंतर्राष्ट्रीय रोगियों के लिए कालीकट एयरपोर्ट के पास आवासीय आयुर्वेद व पुनर्वास।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817217/khair/departments/lr77dv1w2wavazrqxbwc.png', 'index, follow'),
('/locations/kerala', 'ar', 'أفضل مستشفى أيورفيدا وبانشاكارما وإعادة تأهيل في كيرالا، الهند | مركز خير الدولي', 'مركز خير الدولي — مستشفى رائد للأيورفيدا والبانشاكارما والعلاج الطبيعي وإعادة التأهيل العصبي وعلاج النطق في كيرالا بالقرب من مطار كاليكوت الدولي، مع غرف خاصة عالية الجودة واستقبال من المطار للمرضى العرب والدوليين. واتساب: +91 89215 46584.', 'أفضل مستشفى أيورفيدا وإعادة تأهيل في كيرالا | مركز خير الدولي', 'وجهة السياحة العلاجية الهادئة في كيرالا للمرضى من الخليج والعالم على بُعد دقائق من مطار كاليكوت.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817217/khair/departments/lr77dv1w2wavazrqxbwc.png', 'index, follow'),

('/privacy-policy', 'en', 'Privacy Policy | KHAIR International Kondotty, Kerala', 'How KHAIR International (Kondotty, Kerala) protects patient confidentiality, handles consultation enquiries, and upholds data rights under India DPDP Act 2023.', 'Privacy Policy | KHAIR International', 'Patient confidentiality and personal data protection at KHAIR International.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/privacy-policy', 'hi', 'गोपनीयता नीति | खैर इंटरनेशनल कोंडोट्टी, केरल', 'जानें कि खैर इंटरनेशनल (कोंडोट्टी, केरल) भारत के DPDP अधिनियम 2023 के तहत रोगी की गोपनीयता और परामर्श डेटा की सुरक्षा कैसे करता है।', 'गोपनीयता नीति | खैर इंटरनेशनल', 'खैर इंटरनेशनल में रोगी गोपनीयता और व्यक्तिगत डेटा सुरक्षा।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/privacy-policy', 'ar', 'سياسة الخصوصية | مركز خير الدولي كوندوتي، كيرالا', 'تعرّف على كيفية حماية مركز خير الدولي في كوندوتي بكيرالا لسرية المرضى وبيانات الاستشارات وحقوق البيانات بموجب قانون DPDP الهندي 2023.', 'سياسة الخصوصية | مركز خير الدولي', 'حماية سرية المرضى والبيانات الشخصية في مركز خير الدولي.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),

('/terms-of-service', 'en', 'Terms of Service | KHAIR International Kondotty, Kerala', 'Terms of use, medical advice disclaimer, appointment guidelines, and legal governance for the KHAIR International website in Kondotty, Kerala.', 'Terms of Service | KHAIR International', 'Terms of use for KHAIR International online consultation enquiry services.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/terms-of-service', 'hi', 'सेवा की शर्तें | खैर इंटरनेशनल कोंडोट्टी, केरल', 'खैर इंटरनेशनल (कोंडोट्टी, केरल) वेबसाइट के उपयोग की शर्तें, चिकित्सा अस्वीकरण, अपॉइंटमेंट दिशानिर्देश और कानूनी अधिकार क्षेत्र।', 'सेवा की शर्तें | खैर इंटरनेशनल', 'खैर इंटरनेशनल ऑनलाइन परामर्श सेवाओं के उपयोग की शर्तें।', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow'),
('/terms-of-service', 'ar', 'شروط الخدمة | مركز خير الدولي كوندوتي، كيرالا', 'شروط الاستخدام وإخلاء المسؤولية الطبية وسياسة المواعيد والأحكام القانونية لموقع مركز خير الدولي في كوندوتي، كيرالا، الهند.', 'شروط الخدمة | مركز خير الدولي', 'شروط استخدام الموقع الإلكتروني وخدمات الاستشارات في مركز خير الدولي.', 'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png', 'index, follow')
ON CONFLICT (route_path, locale) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, og_title = EXCLUDED.og_title, og_description = EXCLUDED.og_description, og_image = EXCLUDED.og_image, robots = EXCLUDED.robots;

-- ============================================================================
-- END OF SETUP & SEED SCRIPT
-- ============================================================================

