-- ============================================================================
-- KHAIR INTERNATIONAL — PRODUCTION SECURITY & DATA PATCH (v1 — SUPERSEDED)
-- NOTE: Superseded by supabase/production_hardening_v2.sql!
-- Run supabase/production_hardening_v2.sql in Supabase Dashboard > SQL Editor
-- for full RLS hardening, granular RBAC, indexes, and updated_at triggers.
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

-- 4. UPDATE VERIFIED OFFICE PHONE & WHATSAPP NUMBER TO +91 89215 46584 (ONLY CONTACT)
UPDATE public.site_settings
SET
  phone_primary = '+91 89215 46584',
  phone_secondary = NULL,
  whatsapp_number = '+91 89215 46584',
  updated_at = timezone('utc', now());

UPDATE public.seo_metadata
SET
  description = replace(replace(replace(description, '+91 94473 60670', '+91 89215 46584'), '+91 94473 60870', '+91 89215 46584'), 'Lifestyle Clinic', 'Speech Therapy'),
  og_image = CASE
    WHEN og_image LIKE '%homepage-mockup%' THEN '/images/hero/hero-ayurveda-still-life.jpg'
    ELSE og_image
  END,
  updated_at = timezone('utc', now());

-- 5. RENAME LIFESTYLE CLINIC DEPARTMENT TO SPEECH THERAPY (EN, HI, AR)
UPDATE public.departments
SET
  slug = 'speech-therapy',
  icon = 'Speech',
  updated_at = timezone('utc', now())
WHERE id = '30000000-0000-0000-0000-000000000004' OR slug = 'lifestyle-clinic';

INSERT INTO public.department_translations (department_id, locale, name, short_description, full_description, treatments, meta_title, meta_description)
SELECT
  d.id,
  v.locale,
  v.name,
  v.short_description,
  v.full_description,
  v.treatments::jsonb,
  v.meta_title,
  v.meta_description
FROM public.departments d
CROSS JOIN (
  VALUES
    ('en', 'Speech Therapy', 'Specialized care to restore speech, voice, language and swallowing clarity.', 'Comprehensive, individualized speech-language therapy designed for children and adults recovering from stroke, neurological conditions, voice disorders, speech delays, and swallowing difficulties (dysphagia). Delivered by qualified speech-language pathologists integrated closely with our neuro-rehabilitation and Ayurvedic care teams.', '["Post-Stroke Aphasia & Speech Recovery", "Pediatric Speech & Language Delay Therapy", "Swallowing & Dysphagia Rehabilitation", "Voice, Articulation & Fluency Therapy", "Cognitive-Communication Retraining"]', 'Speech Therapy | KHAIR International', 'Specialized speech, language, voice, and swallowing therapy for adults and children at KHAIR International.'),
    ('hi', 'स्पीच थेरेपी', 'वाणी, भाषा, आवाज़ और निगलने की क्षमता में सुधार के लिए विशेषज्ञ चिकित्सा।', 'स्ट्रोक, न्यूरोलॉजिकल स्थितियों, आवाज़ के विकारों, बोलने में देरी और निगलने की कठिनाइयों (डिस्फेजिया) से उबरने वाले बच्चों और वयस्कों के लिए व्यापक और व्यक्तिगत स्पीच-लैंग्वेज थेरेपी। हमारे न्यूरो-पुनर्वास और आयुर्वेदिक दल के साथ मिलकर योग्य स्पीच थेरेपिस्ट द्वारा प्रदान की जाती है।', '["स्ट्रोक के बाद वाणी पुनर्प्राप्ति", "बच्चों में वाणी और भाषा विकास थेरेपी", "निगलने (डिस्फेजिया) का पुनर्वास", "आवाज़ और उच्चारण सुधार थेरेपी", "संज्ञानात्मक-संचार प्रशिक्षण"]', 'स्पीच थेरेपी | खैर इंटरनेशनल', 'खैर इंटरनेशनल में बच्चों और वयस्कों के लिए विशेषज्ञ स्पीच, भाषा और निगलने की थेरेपी।'),
    ('ar', 'علاج النطق والتخاطب', 'رعاية متخصصة لاستعادة وضوح النطق واللغة والصوت ومهارات البلع.', 'برامج متكاملة ومخصصة لعلاج النطق واللغة للأطفال والبالغين المتعافين من السكتات الدماغية والاضطرابات العصبية ومشاكل الصوت وتأخر الكلام وصعوبات البلع، يقدمها أخصائيو نطق وتخاطب معتمدون بالتكامل مع فريق إعادة التأهيل العصبي والأيورفيدا.', '["تأهيل النطق وفقدان الكلام بعد السكتة الدماغية", "علاج تأخر النطق واللغة لدى الأطفال", "تأهيل صعوبات البلع", "علاج اضطرابات الصوت والطلاقة والمخارج", "إعادة التأهيل المعرفي والتواصلي"]', 'علاج النطق والتخاطب | مركز خير الدولي', 'جلسات متخصصة لعلاج النطق واللغة والصوت وصعوبات البلع في مركز خير الدولي.')
) AS v(locale, name, short_description, full_description, treatments, meta_title, meta_description)
WHERE d.slug = 'speech-therapy'
ON CONFLICT (department_id, locale) DO UPDATE SET
  name = EXCLUDED.name,
  short_description = EXCLUDED.short_description,
  full_description = EXCLUDED.full_description,
  treatments = EXCLUDED.treatments,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description,
  updated_at = timezone('utc', now());

-- 6. SEED INTERNATIONAL PATIENTS & COMFORT HOMEPAGE SECTION
INSERT INTO public.homepage_sections (id, section_key, is_visible, sort_order, image_url, metadata)
VALUES (
  '20000000-0000-0000-0000-000000000008',
  'international_care',
  true,
  2,
  NULL,
  '{"badge": "SERVICES FOR INTERNATIONAL PATIENTS"}'::jsonb
)
ON CONFLICT (section_key) DO UPDATE SET
  is_visible = EXCLUDED.is_visible,
  sort_order = EXCLUDED.sort_order,
  updated_at = timezone('utc', now());
