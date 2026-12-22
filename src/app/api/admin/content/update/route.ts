import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';
import { DEPARTMENT_ICONS } from '@/types';

const VALID_LOCALES = ['en', 'hi', 'ar'] as const;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SECTION_KEY_REGEX = /^[a-z0-9_]+$/;

function isSafeUrl(val: string): boolean {
  const v = val.trim();
  if (v.startsWith('/') && !v.startsWith('//')) return true;
  if (v.startsWith('https://') || v.startsWith('http://')) {
    try {
      const u = new URL(v);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }
  return false;
}

const localeSchema = z.enum(VALID_LOCALES, {
  message: 'Locale must be one of en, hi, or ar',
});

const slugSchema = z
  .string()
  .trim()
  .min(1, 'Slug is required')
  .max(120, 'Slug is too long')
  .regex(SLUG_REGEX, 'Slug must contain only lowercase letters, numbers, and single hyphens');

const optionalUuidSchema = z
  .union([z.string().uuid('Invalid UUID'), z.literal(''), z.null()])
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalUrlSchema = z
  .union([z.string().trim().max(2048, 'URL is too long'), z.null()])
  .optional()
  .refine((val) => val === undefined || val === null || val === '' || isSafeUrl(val), {
    message: 'URL must start with https://, http://, or /',
  });

const optionalLinkSchema = z
  .union([z.string().trim().max(500, 'Link is too long'), z.null()])
  .optional()
  .refine(
    (val) =>
      val === undefined ||
      val === null ||
      val === '' ||
      val.startsWith('#') ||
      isSafeUrl(val),
    {
      message: 'Link must start with https://, http://, /, or #',
    }
  );

const requiredUrlSchema = z
  .string()
  .trim()
  .min(1, 'Image URL is required')
  .max(2048, 'URL is too long')
  .refine(isSafeUrl, {
    message: 'URL must start with https://, http://, or /',
  });

const optionalSortOrderSchema = z
  .union([
    z.number().int('Sort order must be an integer').min(0, 'Sort order must be 0 or greater').max(10000),
    z.null(),
  ])
  .optional();

const homepageSectionSchema = z.object({
  section_key: z
    .string()
    .trim()
    .min(1, 'section_key is required')
    .max(80)
    .regex(SECTION_KEY_REGEX, 'Invalid section_key format'),
  image_url: optionalUrlSchema,
  mobile_image_url: optionalUrlSchema,
  is_visible: z.boolean().optional(),
  sort_order: optionalSortOrderSchema,
  locale: localeSchema,
  title: z.union([z.string().trim().max(300), z.null()]).optional(),
  subtitle: z.union([z.string().trim().max(300), z.null()]).optional(),
  description: z.union([z.string().trim().max(5000), z.null()]).optional(),
  cta_label: z.union([z.string().trim().max(150), z.null()]).optional(),
  cta_link: optionalLinkSchema,
  content: z.union([z.record(z.string(), z.unknown()), z.array(z.unknown())]).optional(),
});

const departmentSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  featured_image: optionalUrlSchema,
  hero_banner_url: optionalUrlSchema,
  hero_mobile_banner_url: optionalUrlSchema,
  icon: z.enum(DEPARTMENT_ICONS).optional(),
  sort_order: optionalSortOrderSchema,
  is_published: z.boolean().optional(),
  locale: localeSchema,
  name: z.string().trim().min(1, 'Department name is required').max(200),
  short_description: z.string().trim().max(1000).optional().default(''),
  full_description: z.string().trim().max(10000).optional().default(''),
  treatments: z.array(z.string().trim().max(300)).max(100).optional(),
  meta_title: z.union([z.string().trim().max(200), z.null()]).optional(),
  meta_description: z.union([z.string().trim().max(500), z.null()]).optional(),
});

const pageSchema = z.object({
  slug: slugSchema,
  featured_image: optionalUrlSchema,
  is_published: z.boolean().optional(),
  locale: localeSchema,
  title: z.string().trim().max(300).optional(),
  subtitle: z.union([z.string().trim().max(1000), z.null()]).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  meta_title: z.union([z.string().trim().max(200), z.null()]).optional(),
  meta_description: z.union([z.string().trim().max(500), z.null()]).optional(),
});

const galleryImageSchema = z.object({
  id: optionalUuidSchema,
  category_id: optionalUuidSchema,
  image_url: requiredUrlSchema,
  cloudinary_public_id: z.union([z.string().trim().max(300), z.null()]).optional(),
  sort_order: optionalSortOrderSchema,
  is_published: z.boolean().optional(),
  locale: localeSchema,
  title: z.string().trim().min(1, 'Image title is required').max(200),
  caption: z.union([z.string().trim().max(1000), z.null()]).optional(),
  alt_text: z.string().trim().max(300).optional(),
});

const doctorSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  photo_url: optionalUrlSchema,
  experience_years: z
    .number()
    .int('Experience years must be a whole number')
    .min(0, 'Experience years must be between 0 and 80')
    .max(80, 'Experience years must be between 0 and 80'),
  department_id: optionalUuidSchema,
  sort_order: optionalSortOrderSchema,
  is_published: z.boolean().optional(),
  locale: localeSchema,
  name: z.string().trim().min(1, 'Doctor name is required').max(200),
  specialization: z.string().trim().max(300).optional().default(''),
  qualifications: z.string().trim().max(300).optional().default(''),
  biography: z.string().trim().max(10000).optional().default(''),
});

const togglePublishSchema = z.object({
  entity: z.enum(['department', 'doctor', 'gallery_image']),
  id: z.string().uuid('Invalid record ID'),
  is_published: z.boolean(),
});

const envelopeSchema = z.object({
  type: z.enum([
    'homepage_section',
    'department',
    'page',
    'gallery_image',
    'doctor',
    'toggle_publish',
  ]),
  payload: z.record(z.string(), z.unknown()),
});

function revalidatePublicSite() {
  for (const loc of VALID_LOCALES) {
    revalidatePath(`/${loc}`, 'layout');
  }
  revalidatePath('/sitemap.xml');
}

async function getNextSortOrder(
  supabase: NonNullable<ReturnType<typeof getServiceRoleClient>>,
  table: 'homepage_sections' | 'departments' | 'doctors' | 'gallery_images'
): Promise<number> {
  const { data } = await supabase
    .from(table)
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();
  const currentMax = typeof data?.sort_order === 'number' ? data.sort_order : 0;
  return currentMax + 1;
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { type, payload } = envelopeSchema.parse(rawBody);

    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    switch (type) {
      case 'homepage_section': {
        const data = homepageSectionSchema.parse(payload);
        const now = new Date().toISOString();

        const { data: existingSec, error: findErr } = await supabase
          .from('homepage_sections')
          .select('id, metadata, sort_order')
          .eq('section_key', data.section_key)
          .maybeSingle();
        if (findErr) throw findErr;

        const existingMeta =
          existingSec?.metadata && typeof existingSec.metadata === 'object'
            ? existingSec.metadata
            : {};
        const metadata = {
          ...existingMeta,
          ...(data.mobile_image_url !== undefined
            ? { mobile_image_url: data.mobile_image_url || null }
            : {}),
        };

        let sectionId = existingSec?.id as string | undefined;
        let finalSortOrder: number;

        if (sectionId) {
          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : typeof existingSec?.sort_order === 'number'
              ? existingSec.sort_order
              : 0;
          const updateData: Record<string, unknown> = {
            is_visible: data.is_visible !== false,
            metadata,
            updated_at: now,
          };
          if (data.image_url !== undefined) updateData.image_url = data.image_url || null;
          if (typeof data.sort_order === 'number') updateData.sort_order = data.sort_order;

          const { error: uErr } = await supabase
            .from('homepage_sections')
            .update(updateData)
            .eq('id', sectionId);
          if (uErr) throw uErr;
        } else {
          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : await getNextSortOrder(supabase, 'homepage_sections');
          const { data: newSec, error: iErr } = await supabase
            .from('homepage_sections')
            .insert({
              section_key: data.section_key,
              image_url: data.image_url || null,
              is_visible: data.is_visible !== false,
              sort_order: finalSortOrder,
              metadata,
            })
            .select('id')
            .single();
          if (iErr) throw iErr;
          sectionId = newSec.id;
        }

        let contentToWrite: unknown;
        if (data.content !== undefined) {
          contentToWrite = data.content;
        } else {
          const { data: existingTrans } = await supabase
            .from('homepage_section_translations')
            .select('content')
            .eq('section_id', sectionId)
            .eq('locale', data.locale)
            .maybeSingle();
          contentToWrite = existingTrans?.content ?? {};
        }

        const { error: tErr } = await supabase.from('homepage_section_translations').upsert(
          {
            section_id: sectionId,
            locale: data.locale,
            title: data.title ?? '',
            subtitle: data.subtitle ?? null,
            description: data.description ?? null,
            cta_label: data.cta_label ?? null,
            cta_link: data.cta_link ?? null,
            content: contentToWrite,
            updated_at: now,
          },
          { onConflict: 'section_id,locale' }
        );
        if (tErr) throw tErr;

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: 'UPDATE_HOMEPAGE_SECTION',
          entityType: 'homepage_section',
          entityId: data.section_key,
          metadata: { locale: data.locale, is_visible: data.is_visible !== false, sort_order: finalSortOrder },
        });

        revalidatePublicSite();
        return NextResponse.json({
          success: true,
          message: 'Homepage section updated',
          id: sectionId,
          sort_order: finalSortOrder,
        });
      }

      case 'department': {
        const data = departmentSchema.parse(payload);
        const now = new Date().toISOString();

        let deptId: string;
        let finalSortOrder: number;

        if (data.id) {
          const { data: existingDept, error: existingErr } = await supabase
            .from('departments')
            .select('id, icon, sort_order, gallery_images')
            .eq('id', data.id)
            .maybeSingle();
          if (existingErr) throw existingErr;
          if (!existingDept) {
            return NextResponse.json({ error: 'Department not found' }, { status: 404 });
          }

          const existingImages = Array.isArray(existingDept.gallery_images)
            ? existingDept.gallery_images.filter((item): item is string => typeof item === 'string')
            : [];
          const existingHero = existingImages.find((item) => item.startsWith('hero:'));
          const existingMobile = existingImages.find((item) => item.startsWith('mobile:'));
          const preservedExtras = existingImages.filter(
            (item) => !item.startsWith('hero:') && !item.startsWith('mobile:')
          );

          const nextGalleryImages: string[] = [];
          if (data.hero_banner_url !== undefined) {
            if (data.hero_banner_url) nextGalleryImages.push(`hero:${data.hero_banner_url}`);
          } else if (existingHero) {
            nextGalleryImages.push(existingHero);
          }

          if (data.hero_mobile_banner_url !== undefined) {
            if (data.hero_mobile_banner_url) {
              nextGalleryImages.push(`mobile:${data.hero_mobile_banner_url}`);
            }
          } else if (existingMobile) {
            nextGalleryImages.push(existingMobile);
          }

          nextGalleryImages.push(...preservedExtras);

          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : typeof existingDept.sort_order === 'number'
              ? existingDept.sort_order
              : 0;

          const updateFields: Record<string, unknown> = {
            slug: data.slug,
            icon: data.icon ?? existingDept.icon ?? 'Leaf',
            sort_order: finalSortOrder,
            is_published: data.is_published !== false,
            gallery_images: nextGalleryImages,
            updated_at: now,
          };
          if (data.featured_image !== undefined) {
            updateFields.featured_image = data.featured_image || null;
          }

          const { data: deptData, error: dErr } = await supabase
            .from('departments')
            .update(updateFields)
            .eq('id', data.id)
            .select('id')
            .single();
          if (dErr) throw dErr;
          deptId = deptData.id;
        } else {
          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : await getNextSortOrder(supabase, 'departments');

          const gallery_images: string[] = [];
          if (data.hero_banner_url) gallery_images.push(`hero:${data.hero_banner_url}`);
          if (data.hero_mobile_banner_url) gallery_images.push(`mobile:${data.hero_mobile_banner_url}`);

          const { data: deptData, error: dErr } = await supabase
            .from('departments')
            .insert({
              slug: data.slug,
              featured_image: data.featured_image || null,
              icon: data.icon || 'Leaf',
              sort_order: finalSortOrder,
              is_published: data.is_published !== false,
              gallery_images,
            })
            .select('id')
            .single();
          if (dErr) throw dErr;
          deptId = deptData.id;
        }

        const { data: existingTrans } = await supabase
          .from('department_translations')
          .select('treatments, meta_title, meta_description')
          .eq('department_id', deptId)
          .eq('locale', data.locale)
          .maybeSingle();

        const treatmentsToWrite =
          data.treatments !== undefined
            ? data.treatments
            : Array.isArray(existingTrans?.treatments)
            ? existingTrans.treatments
            : [];

        const metaTitleToWrite =
          data.meta_title !== undefined
            ? data.meta_title || null
            : existingTrans?.meta_title ?? null;

        const metaDescToWrite =
          data.meta_description !== undefined
            ? data.meta_description || null
            : existingTrans?.meta_description ?? null;

        const { error: tErr } = await supabase.from('department_translations').upsert(
          {
            department_id: deptId,
            locale: data.locale,
            name: data.name,
            short_description: data.short_description,
            full_description: data.full_description,
            treatments: treatmentsToWrite,
            meta_title: metaTitleToWrite,
            meta_description: metaDescToWrite,
            updated_at: now,
          },
          { onConflict: 'department_id,locale' }
        );
        if (tErr) throw tErr;

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: data.id ? 'UPDATE_DEPARTMENT' : 'CREATE_DEPARTMENT',
          entityType: 'department',
          entityId: deptId,
          metadata: { slug: data.slug, locale: data.locale, sort_order: finalSortOrder },
        });

        revalidatePublicSite();
        return NextResponse.json({
          success: true,
          message: 'Department saved',
          id: deptId,
          sort_order: finalSortOrder,
        });
      }

      case 'page': {
        const data = pageSchema.parse(payload);
        const now = new Date().toISOString();

        // Validate featured_image inside content if present
        if (
          data.content &&
          typeof data.content.featured_image === 'string' &&
          data.content.featured_image.trim() !== '' &&
          !isSafeUrl(data.content.featured_image)
        ) {
          return NextResponse.json(
            { error: 'content.featured_image must start with https://, http://, or /' },
            { status: 400 }
          );
        }

        let pageId: string;
        const { data: existingPage, error: findErr } = await supabase
          .from('pages')
          .select('id')
          .eq('slug', data.slug)
          .maybeSingle();
        if (findErr) throw findErr;

        if (existingPage?.id) {
          pageId = existingPage.id;
          if (typeof data.is_published === 'boolean') {
            const { error: pubErr } = await supabase
              .from('pages')
              .update({ is_published: data.is_published, updated_at: now })
              .eq('id', pageId);
            if (pubErr) throw pubErr;
          }
        } else {
          const { data: newPage, error: insertErr } = await supabase
            .from('pages')
            .insert({ slug: data.slug, is_published: data.is_published ?? true })
            .select('id')
            .single();
          if (insertErr) throw insertErr;
          pageId = newPage.id;
        }

        const { data: existingTrans } = await supabase
          .from('page_translations')
          .select('content, meta_title, meta_description')
          .eq('page_id', pageId)
          .eq('locale', data.locale)
          .maybeSingle();

        const dbContent =
          existingTrans?.content && typeof existingTrans.content === 'object'
            ? existingTrans.content
            : {};
        const incomingContent = data.content || {};

        const mergedContent = {
          ...dbContent,
          ...incomingContent,
          ...(data.featured_image !== undefined ? { featured_image: data.featured_image || '' } : {}),
        };

        const { error: transErr } = await supabase.from('page_translations').upsert(
          {
            page_id: pageId,
            locale: data.locale,
            title: data.title || data.slug,
            subtitle: data.subtitle ?? null,
            content: mergedContent,
            meta_title:
              data.meta_title !== undefined
                ? data.meta_title || null
                : existingTrans?.meta_title ?? null,
            meta_description:
              data.meta_description !== undefined
                ? data.meta_description || null
                : existingTrans?.meta_description ?? null,
            updated_at: now,
          },
          { onConflict: 'page_id,locale' }
        );
        if (transErr) throw transErr;

        if (data.featured_image !== undefined) {
          const { data: otherTrans } = await supabase
            .from('page_translations')
            .select('id, content')
            .eq('page_id', pageId)
            .neq('locale', data.locale);

          if (otherTrans && otherTrans.length > 0) {
            for (const ot of otherTrans) {
              const otContent = ot.content && typeof ot.content === 'object' ? ot.content : {};
              await supabase
                .from('page_translations')
                .update({
                  content: { ...otContent, featured_image: data.featured_image || '' },
                  updated_at: now,
                })
                .eq('id', ot.id);
            }
          }
        }

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: 'UPDATE_PAGE',
          entityType: 'page',
          entityId: data.slug,
          metadata: { locale: data.locale },
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true, message: 'Page updated', id: pageId });
      }

      case 'gallery_image': {
        const data = galleryImageSchema.parse(payload);
        const now = new Date().toISOString();

        let imgId: string;
        let finalSortOrder: number;

        if (data.id) {
          const { data: existingImg, error: existingErr } = await supabase
            .from('gallery_images')
            .select('id, sort_order, cloudinary_public_id')
            .eq('id', data.id)
            .maybeSingle();
          if (existingErr) throw existingErr;
          if (!existingImg) {
            return NextResponse.json({ error: 'Gallery image not found' }, { status: 404 });
          }

          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : typeof existingImg.sort_order === 'number'
              ? existingImg.sort_order
              : 0;

          const updateFields: Record<string, unknown> = {
            category_id: data.category_id ?? null,
            image_url: data.image_url,
            sort_order: finalSortOrder,
            is_published: data.is_published !== false,
            updated_at: now,
          };
          if (data.cloudinary_public_id !== undefined) {
            updateFields.cloudinary_public_id = data.cloudinary_public_id || null;
          }

          const { data: imgData, error: imgErr } = await supabase
            .from('gallery_images')
            .update(updateFields)
            .eq('id', data.id)
            .select('id')
            .single();
          if (imgErr) throw imgErr;
          imgId = imgData.id;
        } else {
          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : await getNextSortOrder(supabase, 'gallery_images');

          const { data: imgData, error: imgErr } = await supabase
            .from('gallery_images')
            .insert({
              category_id: data.category_id ?? null,
              image_url: data.image_url,
              cloudinary_public_id: data.cloudinary_public_id || null,
              sort_order: finalSortOrder,
              is_published: data.is_published !== false,
            })
            .select('id')
            .single();
          if (imgErr) throw imgErr;
          imgId = imgData.id;
        }

        const { error: tErr } = await supabase.from('gallery_image_translations').upsert(
          {
            image_id: imgId,
            locale: data.locale,
            title: data.title,
            caption: data.caption || '',
            alt_text: data.alt_text || data.title,
            updated_at: now,
          },
          { onConflict: 'image_id,locale' }
        );
        if (tErr) throw tErr;

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: data.id ? 'UPDATE_GALLERY_IMAGE' : 'CREATE_GALLERY_IMAGE',
          entityType: 'gallery_image',
          entityId: imgId,
          metadata: { locale: data.locale, sort_order: finalSortOrder },
        });

        revalidatePublicSite();
        return NextResponse.json({
          success: true,
          message: 'Gallery image saved',
          id: imgId,
          sort_order: finalSortOrder,
        });
      }

      case 'doctor': {
        const data = doctorSchema.parse(payload);
        const now = new Date().toISOString();

        let docId: string;
        let finalSortOrder: number;

        if (data.id) {
          const { data: existingDoc, error: existingErr } = await supabase
            .from('doctors')
            .select('id, sort_order')
            .eq('id', data.id)
            .maybeSingle();
          if (existingErr) throw existingErr;
          if (!existingDoc) {
            return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
          }

          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : typeof existingDoc.sort_order === 'number'
              ? existingDoc.sort_order
              : 0;

          const { data: docData, error: docErr } = await supabase
            .from('doctors')
            .update({
              slug: data.slug,
              photo_url: data.photo_url || null,
              experience_years: data.experience_years,
              department_id: data.department_id ?? null,
              sort_order: finalSortOrder,
              is_published: data.is_published !== false,
              updated_at: now,
            })
            .eq('id', data.id)
            .select('id')
            .single();
          if (docErr) throw docErr;
          docId = docData.id;
        } else {
          finalSortOrder =
            typeof data.sort_order === 'number'
              ? data.sort_order
              : await getNextSortOrder(supabase, 'doctors');

          const { data: docData, error: docErr } = await supabase
            .from('doctors')
            .insert({
              slug: data.slug,
              photo_url: data.photo_url || null,
              experience_years: data.experience_years,
              department_id: data.department_id ?? null,
              sort_order: finalSortOrder,
              is_published: data.is_published !== false,
            })
            .select('id')
            .single();
          if (docErr) throw docErr;
          docId = docData.id;
        }

        const { error: tErr } = await supabase.from('doctor_translations').upsert(
          {
            doctor_id: docId,
            locale: data.locale,
            name: data.name,
            specialization: data.specialization,
            qualifications: data.qualifications,
            biography: data.biography,
            updated_at: now,
          },
          { onConflict: 'doctor_id,locale' }
        );
        if (tErr) throw tErr;

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: data.id ? 'UPDATE_DOCTOR' : 'CREATE_DOCTOR',
          entityType: 'doctor',
          entityId: docId,
          metadata: { slug: data.slug, locale: data.locale, sort_order: finalSortOrder },
        });

        revalidatePublicSite();
        return NextResponse.json({
          success: true,
          message: 'Doctor saved',
          id: docId,
          sort_order: finalSortOrder,
        });
      }

      case 'toggle_publish': {
        const data = togglePublishSchema.parse(payload);
        const tableMap: Record<string, string> = {
          department: 'departments',
          doctor: 'doctors',
          gallery_image: 'gallery_images',
        };
        const table = tableMap[data.entity];

        const { error: tErr } = await supabase
          .from(table)
          .update({ is_published: data.is_published, updated_at: new Date().toISOString() })
          .eq('id', data.id);
        if (tErr) throw tErr;

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: data.is_published ? 'PUBLISH_ENTITY' : 'UNPUBLISH_ENTITY',
          entityType: data.entity,
          entityId: data.id,
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true });
      }
    }
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    if (err?.code === '23505') {
      return NextResponse.json(
        { error: 'A record with this slug already exists.' },
        { status: 409 }
      );
    }
    console.error('Content update error:', err);
    return NextResponse.json({ error: 'Content update failed' }, { status: 500 });
  }
}
