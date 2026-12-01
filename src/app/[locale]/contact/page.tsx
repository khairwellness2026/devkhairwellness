import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getSiteSettings, getDepartments, getPageContent, getSeoMetadata } from '@/services/contentService';
import AppointmentForm from '@/components/forms/AppointmentForm';
import ContactForm from '@/components/forms/ContactForm';
import { Phone, Mail, MapPin, Clock, MessageCircle, Navigation } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const seo = await getSeoMetadata('/contact', appLocale);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/contact',
    seo,
    fallbackTitle: 'Contact & Location | KHAIR International, Kerala',
    fallbackDescription:
      'Get in touch with KHAIR International in Kottakkal, Kerala. Call +91 94473 60870 or book appointments online.',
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

  const phonePrimary = settings?.phone_primary || '+91 94473 60870';
  const phoneSecondary = settings?.phone_secondary || '+91 90204 69647';
  const whatsappNumber = settings?.whatsapp_number || '+91 94473 60870';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');
  const email = settings?.email || 'info@khair.in';
  const address = settings?.address_line || 'Kondotty / Kottakkal, Malappuram, Kerala, India';
  const locationDetails =
    settings?.location_details ||
    'Close to Calicut International Airport — Accessible by all means of transport with a calm and quiet environment for recovery and rest.';

  const workingHours =
    page?.content?.working_hours ||
    'Monday – Saturday: 8:00 AM – 7:00 PM | Sunday: Inpatient & Emergency Care';

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2">
            <span className="w-6 h-[1.5px] bg-khair-gold" />
            <span className="text-xs font-bold tracking-widest uppercase text-khair-botanical">
              {t.connectWithUs}
            </span>
            <span className="w-6 h-[1.5px] bg-khair-gold" />
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-khair-deepForest">
            {page?.title || t.contactConsultationHeading}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal">
            {page?.subtitle || page?.content?.intro || t.scheduleIntakeDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-khair-warmIvory/50 border border-khair-softBeige space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-khair-deepForest text-white flex items-center justify-center">
              <Phone className="w-5 h-5 text-khair-goldLight" />
            </div>
            <h3 className="font-serif text-base font-bold text-khair-deepForest">
              {t.phoneEnquiries}
            </h3>
            <div className="space-y-1 text-xs text-gray-700 font-medium">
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

          <div className="p-6 rounded-3xl bg-khair-warmIvory/50 border border-khair-softBeige space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-bold text-khair-deepForest">
              {t.whatsappDesk}
            </h3>
            <p className="text-xs text-gray-600">{t.whatsappDeskDesc}</p>
            <a
              href={`https://wa.me/${cleanWhatsApp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-bold text-emerald-700 hover:underline"
            >
              {t.chatOnPrefix} <span dir="ltr">{whatsappNumber}</span> →
            </a>
          </div>

          <div className="p-6 rounded-3xl bg-khair-warmIvory/50 border border-khair-softBeige space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-khair-botanical text-white flex items-center justify-center">
              <Mail className="w-5 h-5 text-khair-goldLight" />
            </div>
            <h3 className="font-serif text-base font-bold text-khair-deepForest">
              {t.officialEmail}
            </h3>
            <p className="text-xs text-gray-600">{t.officialEmailDesc}</p>
            <a href={`mailto:${email}`} className="text-xs font-bold text-khair-deepForest hover:underline">
              {email}
            </a>
          </div>

          <div className="p-6 rounded-3xl bg-khair-warmIvory/50 border border-khair-softBeige space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-khair-goldDark text-white flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-bold text-khair-deepForest">
              {t.workingHoursTitle}
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">{workingHours}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8" id="book-appointment">
            <AppointmentForm locale={appLocale} departments={departments} />
          </div>

          <div className="lg:col-span-5 space-y-8">
            <ContactForm locale={appLocale} />

            <div className="p-6 sm:p-8 rounded-3xl bg-khair-deepForest text-white space-y-4 shadow-xl">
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
                href={settings?.google_maps_url || 'https://maps.google.com/?q=Kottakkal+Malappuram+Kerala'}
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
