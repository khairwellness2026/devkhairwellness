import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildContactPageSchema } from '@/lib/seo/schema';
import { sanitizeHttpUrl } from '@/lib/security/rateLimit';
import { getSiteSettings, getDepartments, getPageContent, getSeoMetadata } from '@/services/contentService';
import AppointmentForm from '@/components/forms/AppointmentForm';
import ContactForm from '@/components/forms/ContactForm';
import { Phone, Mail, MapPin, Clock, Navigation, ArrowRight } from 'lucide-react';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import type { Metadata } from 'next';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const [seo, page] = await Promise.all([
    getSeoMetadata('/contact', appLocale),
    getPageContent('contact', appLocale),
  ]);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/contact',
    seo,
    fallbackTitle:
      page?.meta_title ||
      'Contact & Book Appointment | KHAIR International Kondotty, Near Calicut Airport, Kerala',
    fallbackDescription:
      page?.meta_description ||
      'Contact KHAIR International in Kondotty near Calicut International Airport (CCJ), Malappuram, Kerala. Call or WhatsApp +91 89215 46584 to book Ayurveda, Physiotherapy & Rehabilitation consultations.',
    keywords: [
      'KHAIR International contact number',
      'Book Ayurveda appointment Kondotty',
      'Ayurveda hospital near Calicut Airport phone number',
      'Physiotherapy consultation Calicut Malappuram',
    ],
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const [settings, departments, page] = await Promise.all([
    getSiteSettings(),
    getDepartments(appLocale),
    getPageContent('contact', appLocale),
  ]);

  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const phoneSecondary = settings?.phone_secondary?.trim() || '';
  const whatsappNumber = settings?.whatsapp_number || '+91 89215 46584';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');
  const email = settings?.email || 'info@khairhealthcare.in';
  const address = settings?.address_line || t.defaultAddress;
  const locationDetails = settings?.location_details || t.defaultLocationDetails;
  const workingHours = page?.content?.working_hours || t.defaultWorkingHours;
  const safeMapsUrl = sanitizeHttpUrl(
    settings?.google_maps_url,
    'https://maps.google.com/?q=Kottakkal+Malappuram+Kerala'
  );

  const pageSubtitle = page?.subtitle?.trim() || '';
  const pageIntro = typeof page?.content?.intro === 'string' ? page.content.intro.trim() : '';

  const siteUrl = getSiteUrl();
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: t.home, url: `${siteUrl}/${appLocale}` },
    { name: t.contact, url: `${siteUrl}/${appLocale}/contact` },
  ]);
  const contactLd = buildContactPageSchema({
    locale: appLocale,
    title: page?.title || t.contactConsultationHeading,
    description:
      page?.meta_description ||
      'Contact KHAIR International in Kondotty near Calicut International Airport, Kerala at +91 89215 46584.',
    settings,
  });

  return (
    <div className="bg-white py-10 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 sm:w-6 h-[1.5px] bg-khair-gold" />
            <span className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-khair-botanical">
              {t.connectWithUs}
            </span>
            <span className="w-5 sm:w-6 h-[1.5px] bg-khair-gold" />
          </div>

          <h1 className="font-serif text-[30px] sm:text-5xl font-bold tracking-tight text-khair-deepForest leading-[1.15]">
            {page?.title || t.contactConsultationHeading}
          </h1>

          {pageSubtitle && (
            <p className="font-serif italic text-lg sm:text-xl text-khair-goldDark">
              {pageSubtitle}
            </p>
          )}

          {(pageIntro || !pageSubtitle) && (
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal whitespace-pre-line">
              {pageIntro || t.scheduleIntakeDesc}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF7EF] border border-khair-softBeige hover:border-khair-gold/55 transition-colors space-y-2 sm:space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-khair-softBeige text-khair-botanical flex items-center justify-center">
              <Phone className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <h3 className="font-serif text-lg font-bold text-khair-deepForest">
              {t.phoneEnquiries}
            </h3>
            <div className="space-y-1 text-xs sm:text-[13px] text-khair-charcoal/80 font-medium">
              <a
                href={`tel:${phonePrimary.replace(/\s+/g, '')}`}
                dir="ltr"
                className="block hover:text-khair-botanical"
              >
                {phonePrimary}
              </a>
              {phoneSecondary && (
                <a
                  href={`tel:${phoneSecondary.replace(/\s+/g, '')}`}
                  dir="ltr"
                  className="block hover:text-khair-botanical"
                >
                  {phoneSecondary}
                </a>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF7EF] border border-khair-softBeige hover:border-khair-gold/55 transition-colors space-y-2 sm:space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-khair-softBeige flex items-center justify-center">
              <WhatsAppIcon className="w-5 h-5 text-[#25D366]" />
            </div>
            <h3 className="font-serif text-base sm:text-lg font-bold text-khair-deepForest">
              {t.whatsappDesk}
            </h3>
            <p className="text-xs text-khair-charcoal/75 leading-relaxed">{t.whatsappDeskDesc}</p>
            <a
              href={`https://wa.me/${cleanWhatsApp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-khair-deepForest hover:text-khair-botanical"
            >
              <span>{t.chatOnPrefix}</span>
              <span dir="ltr">{whatsappNumber}</span>
              <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark rtl:rotate-180" aria-hidden="true" />
            </a>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF7EF] border border-khair-softBeige hover:border-khair-gold/55 transition-colors space-y-2 sm:space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-khair-softBeige text-khair-botanical flex items-center justify-center">
              <Mail className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <h3 className="font-serif text-base sm:text-lg font-bold text-khair-deepForest">
              {t.officialEmail}
            </h3>
            <p className="text-xs text-khair-charcoal/75 leading-relaxed">{t.officialEmailDesc}</p>
            <a href={`mailto:${email}`} className="text-xs sm:text-[13px] font-semibold text-khair-deepForest hover:text-khair-botanical">
              {email}
            </a>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF7EF] border border-khair-softBeige hover:border-khair-gold/55 transition-colors space-y-2 sm:space-y-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-khair-softBeige text-khair-botanical flex items-center justify-center">
              <Clock className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <h3 className="font-serif text-base sm:text-lg font-bold text-khair-deepForest">
              {t.workingHoursTitle}
            </h3>
            <p className="text-xs text-khair-charcoal/75 leading-relaxed">{workingHours}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8" id="book-appointment">
            <AppointmentForm locale={appLocale} departments={departments} />
          </div>

          <div className="lg:col-span-5 space-y-8">
            <ContactForm locale={appLocale} />

            <div className="p-6 sm:p-8 rounded-2xl bg-khair-deepForest text-white space-y-4 border border-khair-gold/25">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-khair-goldLight flex-shrink-0" />
                <h3 className="font-serif text-lg font-bold">{t.hospitalLocation}</h3>
              </div>
              <p className="text-xs text-khair-warmIvory/90 leading-relaxed font-normal">{address}</p>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-xs text-khair-warmIvory/80 leading-relaxed">
                <p className="font-semibold text-khair-goldLight mb-1">{t.accessibilityHighlights}</p>
                <p>{locationDetails}</p>
              </div>
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold text-khair-goldLight hover:underline"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{t.openInGoogleMaps}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
