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
    getSeoMetadata('/privacy-policy', appLocale),
    getPageContent('privacy-policy', appLocale),
  ]);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/privacy-policy',
    seo,
    fallbackTitle: page?.meta_title || 'Privacy Policy | KHAIR International',
    fallbackDescription:
      page?.meta_description ||
      'How KHAIR International protects patient confidentiality and handles website consultation enquiries.',
  });
}

const DEFAULT_SECTIONS: Record<AppLocale, Array<{ heading: string; text: string }>> = {
  en: [
    {
      heading: '1. Overview',
      text: 'At KHAIR International (Kottakkal Heritage Ayurveda and Integrated Rehabilitation), we hold patient confidentiality and personal privacy in the utmost regard. This Privacy Policy details how we handle information gathered through this website and our clinical consultation enquiry channels.',
    },
    {
      heading: '2. Information Collected',
      text: 'When you submit a consultation booking or contact enquiry, we may collect your name, contact phone number, email address, preferred clinical department, and brief health details provided voluntarily to facilitate care coordination.',
    },
    {
      heading: '3. Use of Personal Information',
      text: 'Your information is exclusively utilized by our authorized healthcare coordinators and clinical staff to schedule appointments, respond to enquiries, and prepare personalized treatment protocols. We never sell or share patient records with third-party advertisers.',
    },
    {
      heading: '4. Data Security & Storage',
      text: 'Patient enquiries are transmitted over HTTPS and stored in a secured PostgreSQL database with Row Level Security (RLS), authenticated staff role-based access control, and audit logging.',
    },
  ],
  hi: [
    {
      heading: '1. अवलोकन',
      text: 'खैर इंटरनेशनल (कोट्टाक्कल विरासत आयुर्वेद एवं एकीकृत पुनर्वास) में हम रोगी की गोपनीयता और व्यक्तिगत डेटा की सुरक्षा को सर्वोच्च प्राथमिकता देते हैं। यह नीति बताती है कि वेबसाइट और परामर्श अनुरोधों के माध्यम से प्राप्त जानकारी को कैसे सुरक्षित रखा जाता है।',
    },
    {
      heading: '2. एकत्रित जानकारी',
      text: 'जब आप अपॉइंटमेंट या संपर्क फॉर्म जमा करते हैं, तो हम आपका नाम, फोन नंबर, ईमेल पता, पसंदीदा विभाग और आपके द्वारा स्वेच्छा से साझा किए गए लक्षणों का संक्षिप्त विवरण एकत्र कर सकते हैं।',
    },
    {
      heading: '3. जानकारी का उपयोग',
      text: 'आपकी जानकारी का उपयोग केवल हमारे अधिकृत रोगी समन्वयकों और चिकित्सकों द्वारा परामर्श निर्धारित करने और उपचार योजना तैयार करने के लिए किया जाता है। हम कभी भी रोगी डेटा को तीसरे पक्ष को नहीं बेचते।',
    },
    {
      heading: '4. डेटा सुरक्षा एवं संग्रहण',
      text: 'रोगी पूछताछ HTTPS के माध्यम से सुरक्षित रूप से भेजी जाती है और रोल-बेस्ड एक्सेस कंट्रोल व Row Level Security (RLS) के साथ सुरक्षित डेटाबेस में संग्रहीत की जाती है।',
    },
  ],
  ar: [
    {
      heading: '1. نظرة عامة',
      text: 'في مركز خير الدولي (تراث كوتاكال للأيورفيدا وإعادة التأهيل المتكامل)، نولي سرية المرضى وحماية الخصوصية الشخصية أقصى درجات الأهمية. توضح هذه السياسة كيفية التعامل مع البيانات المقدمة عبر الموقع الإلكتروني.',
    },
    {
      heading: '2. المعلومات التي يتم جمعها',
      text: 'عند إرسال طلب حجز استشارة أو رسالة تواصل، قد نقوم بجمع الاسم ورقم الهاتف والبريد الإلكتروني والقسم الطبي المفضل وأي تفاصيل صحية تختار مشاركتها لتنسيق الرعاية الطبية.',
    },
    {
      heading: '3. استخدام المعلومات الشخصية',
      text: 'تُستخدم بياناتك حصرياً من قبل منسقي الرعاية الطبية والأطباء المعتمدين لجدولة المواعيد والرد على الاستفسارات وتجهيز الخطط العلاجية. لا نبيع أو نشارك بيانات المرضى مع أي جهات إعلانية.',
    },
    {
      heading: '4. أمن البيانات وتخزينها',
      text: 'يتم إرسال جميع الطلبات عبر اتصال مشفر (HTTPS) وتخزينها في قاعدة بيانات مؤمنة بسياسات أمان الصفوف (RLS) والتحكم بالصلاحيات وسجل تدقيق إداري.',
    },
  ],
};

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const page = await getPageContent('privacy-policy', appLocale);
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
            {page?.title || t.privacyPolicy}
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
