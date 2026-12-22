import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getPageContent, getSeoMetadata } from '@/services/contentService';
import LegalBodyRenderer from '@/components/layout/LegalBodyRenderer';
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
    getSeoMetadata('/terms-of-service', appLocale),
    getPageContent('terms-of-service', appLocale),
  ]);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/terms-of-service',
    seo,
    fallbackTitle: page?.meta_title || 'Terms of Service | KHAIR International',
    fallbackDescription:
      page?.meta_description ||
      'Terms of use for the KHAIR International website and clinical consultation enquiry service.',
  });
}

const DEFAULT_SECTIONS: Record<AppLocale, Array<{ heading: string; text: string }>> = {
  en: [
    {
      heading: '1. Website Purpose',
      text: 'This website provides general institutional information regarding the clinical services, departments, and rehabilitation programs of KHAIR International. The information provided does not constitute direct medical advice or a formal diagnosis.',
    },
    {
      heading: '2. Consultation Enquiries',
      text: 'Submitting an appointment enquiry through this website represents an initial request for evaluation. Appointments are formally confirmed solely after consultation with our patient coordination desk.',
    },
    {
      heading: '3. Intellectual Property',
      text: 'The official KHAIR emblem, branding, typography, clinical descriptions, and photographs are proprietary assets of KHAIR International and protected by applicable copyright laws.',
    },
  ],
  hi: [
    {
      heading: '1. वेबसाइट का उद्देश्य',
      text: 'यह वेबसाइट खैर इंटरनेशनल की नैदानिक सेवाओं, विभागों और पुनर्वास कार्यक्रमों की सामान्य जानकारी प्रदान करती है। यहाँ दी गई जानकारी प्रत्यक्ष चिकित्सा निदान या उपचार का विकल्प नहीं है।',
    },
    {
      heading: '2. परामर्श अनुरोध',
      text: 'वेबसाइट के माध्यम से अपॉइंटमेंट अनुरोध भेजना प्रारंभिक पंजीकरण है। समय की अंतिम पुष्टि हमारे रोगी समन्वय डेस्क द्वारा संपर्क किए जाने के बाद होती है।',
    },
    {
      heading: '3. बौद्धिक संपदा',
      text: 'खैर इंटरनेशनल का आधिकारिक प्रतीक, ब्रांडिंग, सामग्री और तस्वीरें खैर इंटरनेशनल की संपत्ति हैं और कॉपीराइट कानूनों द्वारा संरक्षित हैं।',
    },
  ],
  ar: [
    {
      heading: '1. الغرض من الموقع',
      text: 'يوفر هذا الموقع معلومات مؤسسية عامة حول الخدمات الطبية والأقسام وبرامج إعادة التأهيل في مركز خير الدولي، ولا تُعد المعلومات الواردة فيه بديلاً عن التشخيص أو الاستشارة الطبية المباشرة.',
    },
    {
      heading: '2. طلبات الاستشارة والمواعيد',
      text: 'يمثل إرسال طلب موعد عبر الموقع طلباً أولياً للتقييم، ويتم تأكيد المواعيد رسمياً بعد التواصل مع مكتب تنسيق المرضى لدينا.',
    },
    {
      heading: '3. حقوق الملكية الفكرية',
      text: 'الشعار الرسمي لمركز خير والهوية البصرية والمحتوى والصور هي أصول مملوكة لمركز خير الدولي ومحمية بموجب قوانين حقوق النشر.',
    },
  ],
};

export default async function TermsOfServicePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const page = await getPageContent('terms-of-service', appLocale);
  const bodyText = typeof page?.content?.body === 'string' ? page.content.body.trim() : '';
  const effectiveDate =
    (typeof page?.content?.effective_date === 'string' && page.content.effective_date.trim()) ||
    t.defaultEffectiveDate;

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 border-b border-khair-softBeige pb-6">
          <span className="text-xs font-bold tracking-widest uppercase text-khair-botanical">
            {t.legalInformation}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-khair-deepForest">
            {page?.title || t.termsOfService}
          </h1>
          <p className="text-xs text-gray-500">
            {t.effectiveDate} {effectiveDate}
          </p>
        </div>

        {bodyText ? (
          <LegalBodyRenderer body={bodyText} />
        ) : (
          <div className="text-sm text-gray-700 space-y-6 leading-relaxed">
            {DEFAULT_SECTIONS[appLocale].map((sec, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="font-serif text-xl font-bold text-khair-deepForest">{sec.heading}</h2>
                <p>{sec.text}</p>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
