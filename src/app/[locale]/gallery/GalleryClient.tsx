'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { GalleryCategory, GalleryImage } from '@/types';
import { X, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryClientProps {
  locale: AppLocale;
  categories: GalleryCategory[];
  images: GalleryImage[];
}

export default function GalleryClient({ locale, categories, images }: GalleryClientProps) {
  const t = getUITranslations(locale);
  const isRtl = locale === 'ar';
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const filteredImages =
    selectedCat === 'all'
      ? images
      : images.filter((img) => img.category_slug === selectedCat);

  const activeImage = lightboxIndex !== null ? filteredImages[lightboxIndex] : null;
  const hasMultiple = filteredImages.length > 1;

  const openLightbox = (index: number, triggerEl: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl;
    setLightboxIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const handleNext = useCallback(() => {
    if (filteredImages.length <= 1) return;
    setLightboxIndex((cur) => {
      if (cur === null) return null;
      return cur < filteredImages.length - 1 ? cur + 1 : 0;
    });
  }, [filteredImages.length]);

  const handlePrev = useCallback(() => {
    if (filteredImages.length <= 1) return;
    setLightboxIndex((cur) => {
      if (cur === null) return null;
      return cur > 0 ? cur - 1 : filteredImages.length - 1;
    });
  }, [filteredImages.length]);

  // Body scroll lock & initial focus when lightbox opens
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard navigation + focus trap inside lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isRtl) handlePrev();
        else handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (isRtl) handleNext();
        else handlePrev();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, isRtl, handleNext, handlePrev, closeLightbox]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!hasMultiple || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!hasMultiple || !touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) {
      // Swiped left
      if (isRtl) handlePrev();
      else handleNext();
    } else {
      // Swiped right
      if (isRtl) handleNext();
      else handlePrev();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedCat('all');
            setLightboxIndex(null);
          }}
          className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
            selectedCat === 'all'
              ? 'bg-khair-deepForest text-white shadow-md'
              : 'bg-khair-warmIvory text-khair-charcoal hover:bg-khair-softBeige border border-khair-softBeige'
          }`}
        >
          {t.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCat(cat.slug);
              setLightboxIndex(null);
            }}
            className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              selectedCat === cat.slug
                ? 'bg-khair-deepForest text-white shadow-md'
                : 'bg-khair-warmIvory text-khair-charcoal hover:bg-khair-softBeige border border-khair-softBeige'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filteredImages.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={(e) => openLightbox(idx, e.currentTarget)}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/3] bg-khair-softBeige/30 border border-khair-softBeige shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer text-left rtl:text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-khair-gold"
            >
              <img
                src={img.image_url}
                alt={img.alt_text}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100 transition-opacity flex flex-col justify-between p-4 text-white">
                <div className="flex justify-end">
                  <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 lg:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4 text-white" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <h4 className="font-serif text-sm font-bold drop-shadow-sm">{img.title}</h4>
                  {img.caption && (
                    <p className="text-[10px] text-gray-200 line-clamp-1">{img.caption}</p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-khair-warmIvory/30 rounded-3xl border border-khair-softBeige p-8">
          <p className="text-xs text-gray-500">{t.noImagesInCategory}</p>
        </div>
      )}

      {activeImage && lightboxIndex !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.title}
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="absolute top-6 left-6 rtl:left-auto rtl:right-6 px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-semibold tabular-nums">
            <span dir="ltr">
              {lightboxIndex + 1} / {filteredImages.length}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeLightbox}
            className="absolute top-6 right-6 rtl:right-auto rtl:left-6 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-khair-gold"
            aria-label={t.closeLightbox}
          >
            <X className="w-6 h-6" />
          </button>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-4 sm:left-8 rtl:left-auto rtl:right-4 rtl:sm:right-8 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-khair-gold"
                aria-label={t.previousImage}
              >
                <ChevronLeft className="w-6 h-6 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-4 sm:right-8 rtl:right-auto rtl:left-4 rtl:sm:left-8 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-khair-gold"
                aria-label={t.nextImage}
              >
                <ChevronRight className="w-6 h-6 rtl:rotate-180" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[85vh] flex flex-col items-center"
          >
            <img
              src={activeImage.image_url}
              alt={activeImage.alt_text}
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center text-white space-y-1">
              <h3 className="font-serif text-lg font-bold">{activeImage.title}</h3>
              {activeImage.caption && (
                <p className="text-xs text-gray-300 max-w-lg">{activeImage.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
