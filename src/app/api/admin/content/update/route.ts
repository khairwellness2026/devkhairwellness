import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_LOCALES = ['en', 'hi', 'ar'];

function isValidUUID(val: unknown): val is string {
  return typeof val === 'string' && UUID_REGEX.test(val);
}

function revalidatePublicSite() {
  for (const loc of VALID_LOCALES) {
    revalidatePath(`/${loc}`, 'layout');
  }
  revalidatePath('/sitemap.xml');
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const body = await req.json();
    const { type, payload } = body || {};

    if (!type || !payload || typeof payload !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    switch (type) {
      case 'homepage_section': {
        const {
          section_key,
          image_url,
          mobile_image_url,
          is_visible,
          locale,
          title,
          subtitle,
          description,
          cta_label,
          cta_link,
        } = payload;

        if (!section_key || typeof section_key !== 'string') {
          return NextResponse.json({ error: 'section_key is required' }, { status: 400 });
        }

        const { data: existingSec } = await supabase
          .from('homepage_sections')
          .select('id, metadata')
          .eq('section_key', section_key)
          .maybeSingle();

        const existingMeta =
          existingSec?.metadata && typeof existingSec.metadata === 'object' ? existingSec.metadata : {};
        const metadata = {
          ...existingMeta,
          ...(mobile_image_url !== undefined ? { mobile_image_url: mobile_image_url || null } : {}),
        };

        let sectionId = existingSec?.id;
        if (sectionId) {
          const updateData: Record<string, unknown> = {
            is_visible: is_visible !== false,
            metadata,
            updated_at: new Date().toISOString(),
          };
          if (image_url !== undefined) updateData.image_url = image_url || null;

          const { error: uErr } = await supabase
            .from('homepage_sections')
            .update(updateData)
            .eq('id', sectionId);
          if (uErr) throw new Error(uErr.message);
        } else {
          const { data: newSec, error: iErr } = await supabase
            .from('homepage_sections')
            .insert({
              section_key,
              image_url: image_url || null,
              is_visible: is_visible !== false,
              metadata,
            })
            .select('id')
            .single();
          if (iErr) throw new Error(iErr.message);
          sectionId = newSec.id;
        }

        if (sectionId && locale && VALID_LOCALES.includes(locale)) {
          const { data: existingTrans } = await supabase
            .from('homepage_section_translations')
            .select('content')
            .eq('section_id', sectionId)
            .eq('locale', locale)
            .maybeSingle();

          const { error: tErr } = await supabase.from('homepage_section_translations').upsert(
            {
              section_id: sectionId,
              locale,
              title: title ?? '',
              subtitle: subtitle ?? null,
              description: description ?? null,
              cta_label: cta_label ?? null,
              cta_link: cta_link ?? null,
              content: existingTrans?.content ?? {},
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'section_id,locale' }
          );
          if (tErr) throw new Error(tErr.message);
        }

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: 'UPDATE_HOMEPAGE_SECTION',
          entityType: 'homepage_section',
          entityId: section_key,
          metadata: { locale, is_visible },
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true, message: 'Homepage section updated', id: sectionId });
      }

      case 'department': {
        const {
          id,
          slug,
          featured_image,
          icon,
          is_published,
          locale,
          name,
          short_description,
          full_description,
          treatments,
          hero_banner_url,
          hero_mobile_banner_url,
        } = payload;

        if (!slug || typeof slug !== 'string') {
          return NextResponse.json({ error: 'Department slug is required' }, { status: 400 });
        }

        const gallery_images: string[] = [];
        if (hero_banner_url) gallery_images.push(`hero:${hero_banner_url}`);
        if (hero_mobile_banner_url) gallery_images.push(`mobile:${hero_mobile_banner_url}`);

        let deptId: string;
        if (isValidUUID(id)) {
          const { data: deptData, error: dErr } = await supabase
            .from('departments')
            .update({
              slug: slug.trim(),
              featured_image: featured_image || null,
              icon: icon || 'Leaf',
              is_published: is_published !== false,
              gallery_images,
              updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select('id')
            .single();
          if (dErr) throw new Error(dErr.message);
          deptId = deptData.id;
        } else {
          const { data: deptData, error: dErr } = await supabase
            .from('departments')
            .insert({
              slug: slug.trim(),
              featured_image: featured_image || null,
              icon: icon || 'Leaf',
              is_published: is_published !== false,
              gallery_images,
            })
            .select('id')
            .single();
          if (dErr) throw new Error(dErr.message);
          deptId = deptData.id;
        }

        if (deptId && locale && VALID_LOCALES.includes(locale)) {
          const { error: tErr } = await supabase.from('department_translations').upsert(
            {
              department_id: deptId,
              locale,
              name: name || slug,
              short_description: short_description || '',
              full_description: full_description || '',
              treatments: Array.isArray(treatments) ? treatments : [],
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'department_id,locale' }
          );
          if (tErr) throw new Error(tErr.message);
        }

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: isValidUUID(id) ? 'UPDATE_DEPARTMENT' : 'CREATE_DEPARTMENT',
          entityType: 'department',
          entityId: deptId,
          metadata: { slug, locale },
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true, message: 'Department saved', id: deptId });
      }

      case 'page': {
        const { slug, featured_image, is_published, locale, title, subtitle, content } = payload;

        if (!slug || typeof slug !== 'string') {
          return NextResponse.json({ error: 'Page slug is required' }, { status: 400 });
        }

        let pageId: string;
        const { data: existingPage, error: findErr } = await supabase
          .from('pages')
          .select('id')
          .eq('slug', slug)
          .maybeSingle();

        if (findErr) throw new Error(findErr.message);

        if (existingPage?.id) {
          pageId = existingPage.id;
          if (typeof is_published === 'boolean') {
            const { error: pubErr } = await supabase
              .from('pages')
              .update({ is_published, updated_at: new Date().toISOString() })
              .eq('id', pageId);
            if (pubErr) throw new Error(pubErr.message);
          }
        } else {
          const { data: newPage, error: insertErr } = await supabase
            .from('pages')
            .insert({ slug, is_published: is_published ?? true })
            .select('id')
            .single();
          if (insertErr) throw new Error(insertErr.message);
          pageId = newPage.id;
        }

        if (pageId && locale && VALID_LOCALES.includes(locale)) {
          // Preserve existing JSONB fields (e.g. values, facilities) so partial edits never wipe them
          const { data: existingTrans } = await supabase
            .from('page_translations')
            .select('content')
            .eq('page_id', pageId)
            .eq('locale', locale)
            .maybeSingle();

          const dbContent =
            existingTrans?.content && typeof existingTrans.content === 'object'
              ? existingTrans.content
              : {};
          const incomingContent =
            content && typeof content === 'object' ? content : {};

          const mergedContent = {
            ...dbContent,
            ...incomingContent,
            ...(featured_image !== undefined ? { featured_image } : {}),
          };

          const { error: transErr } = await supabase.from('page_translations').upsert(
            {
              page_id: pageId,
              locale,
              title: title || slug,
              subtitle: subtitle ?? null,
              content: mergedContent,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'page_id,locale' }
          );
          if (transErr) throw new Error(transErr.message);

          // Share updated featured_image across other locale translations
          if (featured_image !== undefined) {
            const { data: otherTrans } = await supabase
              .from('page_translations')
              .select('id, content')
              .eq('page_id', pageId)
              .neq('locale', locale);

            if (otherTrans && otherTrans.length > 0) {
              for (const ot of otherTrans) {
                const otContent = ot.content && typeof ot.content === 'object' ? ot.content : {};
                await supabase
                  .from('page_translations')
                  .update({ content: { ...otContent, featured_image } })
                  .eq('id', ot.id);
              }
            }
          }
        }

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: 'UPDATE_PAGE',
          entityType: 'page',
          entityId: slug,
          metadata: { locale },
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true, message: 'Page updated', id: pageId });
      }

      case 'gallery_image': {
        const {
          id,
          category_id,
          image_url,
          sort_order,
          is_published,
          locale,
          title,
          caption,
          alt_text,
        } = payload;

        if (!image_url || typeof image_url !== 'string') {
          return NextResponse.json({ error: 'image_url is required' }, { status: 400 });
        }

        let imgId: string;
        if (isValidUUID(id)) {
          const { data: imgData, error: imgErr } = await supabase
            .from('gallery_images')
            .update({
              category_id: isValidUUID(category_id) ? category_id : null,
              image_url,
              sort_order: Number(sort_order) || 1,
              is_published: is_published !== false,
              updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select('id')
            .single();
          if (imgErr) throw new Error(imgErr.message);
          imgId = imgData.id;
        } else {
          const { data: imgData, error: imgErr } = await supabase
            .from('gallery_images')
            .insert({
              category_id: isValidUUID(category_id) ? category_id : null,
              image_url,
              sort_order: Number(sort_order) || 1,
              is_published: is_published !== false,
            })
            .select('id')
            .single();
          if (imgErr) throw new Error(imgErr.message);
          imgId = imgData.id;
        }

        // Upsert translation row keyed by (image_id, locale)
        if (imgId && locale && VALID_LOCALES.includes(locale)) {
          const { error: tErr } = await supabase.from('gallery_image_translations').upsert(
            {
              image_id: imgId,
              locale,
              title: title || 'KHAIR Centre Facility',
              caption: caption || '',
              alt_text: alt_text || title || 'KHAIR International',
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'image_id,locale' }
          );
          if (tErr) throw new Error(tErr.message);
        }

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: isValidUUID(id) ? 'UPDATE_GALLERY_IMAGE' : 'CREATE_GALLERY_IMAGE',
          entityType: 'gallery_image',
          entityId: imgId,
          metadata: { locale },
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true, message: 'Gallery image saved', id: imgId });
      }

      case 'doctor': {
        const {
          id,
          slug,
          photo_url,
          experience_years,
          department_id,
          is_published,
          locale,
          name,
          specialization,
          qualifications,
          biography,
        } = payload;

        if (!slug || typeof slug !== 'string') {
          return NextResponse.json({ error: 'Doctor slug is required' }, { status: 400 });
        }

        let docId: string;
        if (isValidUUID(id)) {
          const { data: docData, error: docErr } = await supabase
            .from('doctors')
            .update({
              slug: slug.trim(),
              photo_url: photo_url || null,
              experience_years: Number(experience_years) || 1,
              department_id: isValidUUID(department_id) ? department_id : null,
              is_published: is_published !== false,
              updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select('id')
            .single();
          if (docErr) throw new Error(docErr.message);
          docId = docData.id;
        } else {
          const { data: docData, error: docErr } = await supabase
            .from('doctors')
            .insert({
              slug: slug.trim(),
              photo_url: photo_url || null,
              experience_years: Number(experience_years) || 1,
              department_id: isValidUUID(department_id) ? department_id : null,
              is_published: is_published !== false,
            })
            .select('id')
            .single();
          if (docErr) throw new Error(docErr.message);
          docId = docData.id;
        }

        if (docId && locale && VALID_LOCALES.includes(locale)) {
          const { error: tErr } = await supabase.from('doctor_translations').upsert(
            {
              doctor_id: docId,
              locale,
              name: name || slug,
              specialization: specialization || '',
              qualifications: qualifications || '',
              biography: biography || '',
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'doctor_id,locale' }
          );
          if (tErr) throw new Error(tErr.message);
        }

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: isValidUUID(id) ? 'UPDATE_DOCTOR' : 'CREATE_DOCTOR',
          entityType: 'doctor',
          entityId: docId,
          metadata: { slug, locale },
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true, message: 'Doctor saved', id: docId });
      }

      case 'toggle_publish': {
        const { entity, id, is_published } = payload;
        if (!isValidUUID(id) || typeof is_published !== 'boolean') {
          return NextResponse.json({ error: 'Valid id and is_published boolean required' }, { status: 400 });
        }

        const tableMap: Record<string, string> = {
          department: 'departments',
          doctor: 'doctors',
          gallery_image: 'gallery_images',
        };
        const table = tableMap[entity];
        if (!table) {
          return NextResponse.json({ error: 'Invalid entity type' }, { status: 400 });
        }

        const { error: tErr } = await supabase
          .from(table)
          .update({ is_published, updated_at: new Date().toISOString() })
          .eq('id', id);
        if (tErr) throw new Error(tErr.message);

        await logAdminActivity({
          userId: session.id,
          userEmail: session.email,
          action: is_published ? 'PUBLISH_ENTITY' : 'UNPUBLISH_ENTITY',
          entityType: entity,
          entityId: id,
        });

        revalidatePublicSite();
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json({ error: 'Unknown content type' }, { status: 400 });
    }
  } catch (err: any) {
    console.error('Content update error:', err);
    return NextResponse.json({ error: err.message || 'Update failed' }, { status: 500 });
  }
}
