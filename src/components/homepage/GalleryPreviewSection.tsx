import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import { GalleryImage, HomepageSection } from '@/types';
import { ArrowRight, Image as ImageIcon } from 'lucide-react';

interface GalleryPreviewProps {
  locale: AppLocale;
  images: GalleryImage[];
  section?: HomepageSection;
}

export default function GalleryPreviewSection({ locale, images, section }: GalleryPreviewProps) {
  if (section && !section.is_visible) return null;
  const t = getUITranslations(locale);
  const displayImages = images.slice(0, 4);

  const badge = section?.subtitle || t.galleryPreviewBadge;
  const heading = section?.title || t.glimpseOfCentre;
  const description = section?.description || t.galleryPreviewSubtitle;
  const ctaLabel = section?.cta_label || t.viewFullGallery;
  const ctaHref = localizeHref(section?.cta_link, locale, '/gallery');

  return (
    <section className="py-12 sm:py-20 lg:py-24 bg-[#FAF7EF] border-y border-khair-softBeige">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-5 mb-7 sm:mb-12">
          <div className="space-y-2 sm:space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-5 sm:w-6 h-[1px] bg-khair-gold" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>
            <h2 className="font-serif text-[27px] sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
              {heading}
            </h2>
            <p className="text-[13px] sm:text-sm text-khair-charcoal/75 leading-relaxed">{description}</p>
          </div>

          <div className="flex items-center justify-between w-full sm:w-auto gap-4">
            <span className="sm:hidden text-[11px] text-khair-goldDark font-medium tracking-wide">
              {t.swipeToExplore}
            </span>
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-khair-deepForest bg-white hover:bg-khair-warmIvory border border-khair-softBeige hover:border-khair-gold/55 rounded-full transition-colors group flex-shrink-0"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
            </Link>
          </div>
        </div>

        {displayImages.length > 0 ? (
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-none">
            {displayImages.map((img) => (
              <Link
                key={img.id}
                href={ctaHref}
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-khair-softBeige/50 border border-khair-softBeige w-[78vw] max-w-[310px] sm:w-auto flex-shrink-0 snap-start"
              >
                {img.image_url ? (
                  <img
                    src={img.image_url}
                    alt={img.alt_text || img.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-khair-softBeige/40">
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none" />

                <div className="absolute bottom-4 inset-x-4 text-left rtl:text-right">
                  {img.category_name && (
                    <span className="block text-[10px] font-bold tracking-[0.18em] uppercase text-khair-goldLight mb-0.5">
                      {img.category_name}
                    </span>
                  )}
                  <span className="block font-serif text-base font-bold text-white leading-snug line-clamp-1">
                    {img.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-white rounded-2xl border border-khair-softBeige p-8 space-y-2">
            <ImageIcon className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-xs text-gray-500">{t.emptyNotice}</p>
          </div>
        )}
      </div>
    </section>
  );
}
