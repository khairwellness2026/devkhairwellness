import { AppLocale } from '@/lib/i18n/config';
import { FaqItem } from '@/lib/seo/schema';

export const LOCATION_SLUGS = ['kondotty', 'calicut', 'kottakkal', 'kerala'] as const;
export type LocationSlug = (typeof LOCATION_SLUGS)[number];

export function isValidLocationSlug(value: string): value is LocationSlug {
  return (LOCATION_SLUGS as readonly string[]).includes(value);
}

export interface LocationDistanceMetric {
  label: string;
  value: string;
  detail: string;
}

export interface LocationLocaleContent {
  shortName: string;
  badge: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  h1: string;
  subtitle: string;
  intro: string;
  overviewHeading: string;
  paragraphs: string[];
  highlightsHeading: string;
  highlights: string[];
  distances: LocationDistanceMetric[];
  departmentsHeading: string;
  departmentsIntro: string;
  faqHeading: string;
  faqs: FaqItem[];
  waPrefill: string;
}

export interface LocationPageConfig {
  slug: LocationSlug;
  heroImage: string;
  mapQuery: string;
  locales: Record<AppLocale, LocationLocaleContent>;
}

const HERO_MAIN =
  'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png';
const HERO_AYURVEDA =
  'https://res.cloudinary.com/zj2pjcco/image/upload/v1795074696/khair/departments/i3jrltmv82xydhucfmvl.png';
const HERO_PHYSIO =
  'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817095/khair/departments/cotp7hb7ynczzl8mpiq4.png';
const HERO_NATUROPATHY =
  'https://res.cloudinary.com/zj2pjcco/image/upload/v1794817217/khair/departments/lr77dv1w2wavazrqxbwc.png';

export const LOCATION_PAGES: Record<LocationSlug, LocationPageConfig> = {
  kondotty: {
    slug: 'kondotty',
    heroImage: HERO_MAIN,
    mapQuery: 'https://maps.google.com/?q=Kondotty+Malappuram+Kerala',
    locales: {
      en: {
        shortName: 'Kondotty',
        badge: 'KONDOTTY • NEAR CALICUT AIRPORT (CCJ)',
        metaTitle:
          'Best Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty | KHAIR International',
        metaDescription:
          'KHAIR International in Kondotty near Calicut International Airport (CCJ) offers Kottakkal Ayurveda, Panchakarma, Physiotherapy, Neuro-Rehab, Speech Therapy, Naturopathy & Ano-Rectal Care with high-quality rooms. Call +91 89215 46584.',
        keywords: [
          'Ayurveda hospital in Kondotty',
          'Physiotherapy centre Kondotty',
          'Rehabilitation hospital Kondotty',
          'Hospital near Calicut International Airport Karipur',
          'Panchakarma treatment Kondotty Malappuram',
          'Speech therapy Kondotty',
          'Ano rectal clinic Kondotty',
          'Occupational therapy Kondotty',
        ],
        h1: 'Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty',
        subtitle:
          'Minutes from Calicut International Airport (CCJ) — Classical Kottakkal Ayurveda meets modern neuro-rehabilitation.',
        intro:
          'Situated in Kondotty, Malappuram, KHAIR International brings together authentic Kottakkal Ayurvedic therapies, evidence-based physiotherapy, speech therapy, occupational therapy, naturopathy, and specialized ano-rectal care inside a peaceful residential hospital minutes from Karipur Airport.',
        overviewHeading: 'Integrated Clinical Care Right in Kondotty, Malappuram',
        paragraphs: [
          'Patients from Kondotty, Karipur, Pulikkal, Morayur, Nediyiruppu, Manjeri, and neighbouring Malappuram towns visit KHAIR International for structured outpatient consultations and calm residential inpatient recovery. Unlike crowded urban clinics, our Kondotty centre offers dedicated therapy suites, senior physicians, and individualized care plans under one roof.',
          'Because we are positioned minutes from Calicut International Airport (CCJ) with direct connectivity to NH-966 and NH-66, visiting families from across Kerala, Indian metros, and GCC countries can arrive smoothly and check directly into quiet, well-appointed private recovery rooms.',
        ],
        highlightsHeading: 'Why Patients in Kondotty Choose KHAIR International',
        highlights: [
          'Minutes from Calicut International Airport (Karipur / CCJ) with arranged airport pickup',
          'Authentic Kottakkal Panchakarma integrated with modern neurological & orthopaedic physiotherapy',
          'Dedicated Speech Therapy, Occupational Therapy, Naturopathy & Yoga, and Advanced Ano-Rectal Clinic',
          'Quiet, spacious, high-quality private rooms designed for residential inpatient recovery',
          'Multilingual patient coordination in English, Malayalam, Arabic & Hindi — call +91 89215 46584',
        ],
        distances: [
          {
            label: 'Airport Proximity',
            value: '5–10 Mins',
            detail: 'From Calicut International Airport (CCJ), Karipur',
          },
          {
            label: 'Road Connectivity',
            value: 'NH-966 / NH-66',
            detail: 'Direct access from Kondotty, Manjeri, Feroke & Malappuram',
          },
          {
            label: 'Residential Care',
            value: 'Private Suites',
            detail: 'High-quality inpatient rooms with calm healing surroundings',
          },
        ],
        departmentsHeading: 'Clinical Departments Available at Our Kondotty Centre',
        departmentsIntro:
          'Every department in Kondotty combines classical clinical diagnostics with modern functional rehabilitation.',
        faqHeading: 'Frequently Asked Questions — Kondotty Hospital',
        faqs: [
          {
            question: 'How close is KHAIR International Kondotty to Calicut International Airport?',
            answer:
              'KHAIR International is located in Kondotty, just minutes away from Calicut International Airport (CCJ / Karipur), allowing patients and families arriving by air to reach our centre quickly and comfortably.',
          },
          {
            question: 'What treatments are available at KHAIR International in Kondotty?',
            answer:
              'Our Kondotty centre provides six specialized clinical departments: Ayurveda & Panchakarma, Physiotherapy & Neuro-Rehabilitation, Naturopathy & Yoga, Speech Therapy, Advanced Ano-Rectal Clinic, and Occupational Therapy.',
          },
          {
            question: 'Are residential inpatient rooms available in Kondotty?',
            answer:
              'Yes. We offer clean, spacious, high-quality private rooms designed for restful inpatient Ayurvedic and rehabilitation stays, with family accommodation convenience and personalized dietary care.',
          },
          {
            question: 'How can I book an appointment at KHAIR Kondotty?',
            answer:
              'You can book directly online through our consultation form, call our Kondotty desk on +91 89215 46584, or message us directly on WhatsApp for same-day appointment confirmation.',
          },
        ],
        waPrefill:
          'Hello KHAIR International, I would like to enquire about treatment and consultation at your Kondotty centre.',
      },
      hi: {
        shortName: 'कोंडोट्टी',
        badge: 'कोंडोट्टी • कालीकट एयरपोर्ट (CCJ) के निकट',
        metaTitle:
          'कोंडोट्टी में सर्वश्रेष्ठ आयुर्वेद, फिजियोथेरेपी और पुनर्वास अस्पताल | खैर इंटरनेशनल',
        metaDescription:
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे के पास कोंडोट्टी (केरल) में खैर इंटरनेशनल — कोट्टाक्कल आयुर्वेद, पंचकर्म, फिजियोथेरेपी, स्पीच थेरेपी, नेचुरोपैथी और एनो-रेक्टल देखभाल। कॉल करें: +91 89215 46584।',
        keywords: [
          'कोंडोट्टी आयुर्वेद अस्पताल',
          'कालीकट एयरपोर्ट के पास आयुर्वेद अस्पताल',
          'फिजियोथेरेपी कोंडोट्टी मलप्पुरम',
          'पंचकर्म उपचार कोंडोट्टी केरल',
        ],
        h1: 'कोंडोट्टी में आयुर्वेद, फिजियोथेरेपी और एकीकृत पुनर्वास अस्पताल',
        subtitle:
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से कुछ ही मिनटों की दूरी पर — प्रामाणिक कोट्टाक्कल आयुर्वेद और आधुनिक पुनर्वास।',
        intro:
          'मलप्पुरम के कोंडोट्टी में स्थित खैर इंटरनेशनल प्रामाणिक कोट्टाक्कल आयुर्वेद, आधुनिक फिजियोथेरेपी, न्यूरो-रिहैबिलिटेशन, स्पीच थेरेपी, ऑक्यूपेशनल थेरेपी, नेचुरोपैथी और एनो-रेक्टल देखभाल एक ही शांत आवासीय अस्पताल में प्रदान करता है।',
        overviewHeading: 'कोंडोट्टी, मलप्पुरम में समग्र नैदानिक देखभाल',
        paragraphs: [
          'कोंडोट्टी, करीपुर, मंजेरी और मलप्पुरम के रोगी और परिवार नियमित ओपीडी परामर्श तथा शांत आवासीय स्वास्थ्य लाभ के लिए खैर इंटरनेशनल को चुनते हैं। यहाँ प्रत्येक रोगी के लिए व्यक्तिगत उपचार योजना तैयार की जाती है।',
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) के बेहद करीब होने और NH-966 तथा NH-66 से सीधे जुड़े होने के कारण, पूरे केरल, भारत के बड़े शहरों और खाड़ी देशों से आने वाले रोगियों के लिए यहाँ पहुँचना अत्यंत सुविधाजनक है।',
        ],
        highlightsHeading: 'कोंडोट्टी में खैर इंटरनेशनल को क्यों चुनें',
        highlights: [
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से 5–10 मिनट की दूरी और एयरपोर्ट पिकअप सुविधा',
          'प्रामाणिक कोट्टाक्कल पंचकर्म और साक्ष्य-आधारित फिजियोथेरेपी का समन्वय',
          'स्पीच थेरेपी, ऑक्यूपेशनल थेरेपी, नेचुरोपैथी और उन्नत एनो-रेक्टल क्लिनिक',
          'आवासीय स्वास्थ्य लाभ के लिए स्वच्छ, शांत और उच्च गुणवत्ता वाले निजी कमरे',
          'हिंदी, अंग्रेज़ी, अरबी और मलयालम में रोगी समन्वय — कॉल करें +91 89215 46584',
        ],
        distances: [
          {
            label: 'एयरपोर्ट से दूरी',
            value: '5–10 मिनट',
            detail: 'कालीकट अंतर्राष्ट्रीय हवाई अड्डा (CCJ), करीपुर से',
          },
          {
            label: 'सड़क संपर्क',
            value: 'NH-966 / NH-66',
            detail: 'कोंडोट्टी, मलप्पुरम, मंजेरी और कालीकट से सीधी पहुंच',
          },
          {
            label: 'आवासीय सुविधा',
            value: 'निजी कक्ष',
            detail: 'शांत वातावरण में उच्च गुणवत्ता वाले आवासीय कमरे',
          },
        ],
        departmentsHeading: 'कोंडोट्टी केंद्र में उपलब्ध चिकित्सा विभाग',
        departmentsIntro:
          'हमारे सभी विभाग पारंपरिक आयुर्वेदिक निदान और आधुनिक पुनर्वास विज्ञान का संगम हैं।',
        faqHeading: 'अक्सर पूछे जाने वाले प्रश्न — कोंडोट्टी अस्पताल',
        faqs: [
          {
            question: 'खैर इंटरनेशनल कोंडोट्टी कालीकट एयरपोर्ट से कितनी दूर है?',
            answer:
              'हमारा अस्पताल कोंडोट्टी में कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से केवल कुछ ही मिनटों की दूरी पर स्थित है, जिससे उड़ान के बाद सीधे और आराम से पहुँच सकते हैं।',
          },
          {
            question: 'कोंडोट्टी केंद्र में कौन-कौन से उपचार उपलब्ध हैं?',
            answer:
              'यहाँ आयुर्वेद एवं पंचकर्म, फिजियोथेरेपी और न्यूरो-पुनर्वास, नेचुरोपैथी एवं योग, स्पीच थेरेपी, उन्नत एनो-रेक्टल क्लिनिक और ऑक्यूपेशनल थेरेपी की संपूर्ण सेवाएं उपलब्ध हैं।',
          },
          {
            question: 'क्या आवासीय ठहराव के लिए निजी कमरे उपलब्ध हैं?',
            answer:
              'हाँ, रोगी और परिवार के आरामदायक स्वास्थ्य लाभ के लिए स्वच्छ, शांत और सुसज्जित निजी कमरे उपलब्ध हैं।',
          },
          {
            question: 'परामर्श कैसे बुक करें?',
            answer:
              'आप सीधे +91 89215 46584 पर कॉल या व्हाट्सएप कर सकते हैं या वेबसाइट के माध्यम से ऑनलाइन अपॉइंटमेंट बुक कर सकते हैं।',
          },
        ],
        waPrefill:
          'नमस्ते खैर इंटरनेशनल, मैं कोंडोट्टी केंद्र में उपचार और परामर्श के बारे में जानकारी चाहता/चाहती हूँ।',
      },
      ar: {
        shortName: 'كوندوتي',
        badge: 'كوندوتي • بالقرب من مطار كاليكوت الدولي (CCJ)',
        metaTitle:
          'أفضل مستشفى أيورفيدا وعلاج طبيعي وإعادة تأهيل في كوندوتي، كيرالا | مركز خير الدولي',
        metaDescription:
          'مركز خير الدولي في كوندوتي بالقرب من مطار كاليكوت الدولي يقدم أيورفيدا كوتاكال، البانشاكارما، العلاج الطبيعي والتأهيل العصبي، علاج النطق، والعلاج بالطبيعة مع غرف إقامة عالية الجودة. اتصل على +91 89215 46584.',
        keywords: [
          'مستشفى أيورفيدا في كوندوتي',
          'مستشفى بالقرب من مطار كاليكوت الدولي',
          'العلاج الطبيعي وإعادة التأهيل كوندوتي كيرالا',
          'بانشاكارما كوندوتي مالابورام',
        ],
        h1: 'مستشفى الأيورفيدا والعلاج الطبيعي وإعادة التأهيل في كوندوتي',
        subtitle:
          'على بُعد دقائق من مطار كاليكوت الدولي (CCJ) — حيث تلتقي أيورفيدا كوتاكال الأصيلة بإعادة التأهيل الحديث.',
        intro:
          'يقع مركز خير الدولي في كوندوتي بولاية كيرالا، ويجمع بين علاجات أيورفيدا كوتاكال الأصيلة والعلاج الطبيعي الحديث وإعادة التأهيل العصبي وعلاج النطق والعلاج الوظيفي والطب الطبيعي وعيادة الشرج والمستقيم ضمن بيئة استشفائية هادئة.',
        overviewHeading: 'رعاية طبية وتأهيلية متكاملة في كوندوتي، مالابورام',
        paragraphs: [
          'يقصد المرضى والعائلات مركز خير الدولي في كوندوتي للاستشارات الطبية الدقيقة وبرامج الإقامة العلاجية الهادئة. يقدم فريقنا الطبي خطط علاجية مخصصة لكل حالة تجمع بين أصالة الأيورفيدا وكفاءة العلاج الطبيعي الحديث.',
          'بفضل موقعنا القريب جداً من مطار كاليكوت الدولي (CCJ) وارتباطنا المباشر بالطرق الرئيسية، يتمكن المرضى القادمون من دول الخليج والهند من الوصول بسهولة تامة والاستقرار مباشرة في غرف إقامة خاصة ومريحة.',
        ],
        highlightsHeading: 'لماذا يختار المرضى مركز خير الدولي في كوندوتي',
        highlights: [
          'على بُعد دقائق فقط من مطار كاليكوت الدولي (CCJ) مع خدمة الاستقبال من المطار',
          'برامج بانشاكارما وأيورفيدا كوتاكال متكاملة مع التأهيل العصبي والحركي',
          'أقسام متخصصة لعلاج النطق والعلاج الوظيفي واليوغا وعيادة الشرج والمستقيم',
          'غرف خاصة واسعة وهادئة وعالية الجودة مصممة لراحة المريض ومرافقيه',
          'تنسيق طبي باللغات العربية والإنجليزية والهندية — اتصل على +91 89215 46584',
        ],
        distances: [
          {
            label: 'القرب من المطار',
            value: '5–10 دقائق',
            detail: 'من مطار كاليكوت الدولي (CCJ) في كاريپور',
          },
          {
            label: 'سهولة الوصول',
            value: 'NH-966 / NH-66',
            detail: 'وصول مباشر من كوندوتي وكاليكوت وكوتاكال ومالابورام',
          },
          {
            label: 'الإقامة العلاجية',
            value: 'غرف خاصة',
            detail: 'أجنحة وغرف عالية الجودة لراحة واستشفاء المرضى',
          },
        ],
        departmentsHeading: 'الأقسام الطبية في مركزنا بكوندوتي',
        departmentsIntro:
          'تجمع أقسامنا المتخصصة بين التشخيص الأيورفيدي الدقيق وبروتوكولات التأهيل الطبي الحديثة.',
        faqHeading: 'الأسئلة الشائعة — مستشفى كوندوتي',
        faqs: [
          {
            question: 'كم يبعد مركز خير الدولي في كوندوتي عن مطار كاليكوت الدولي؟',
            answer:
              'يقع المركز في كوندوتي على بُعد 5 إلى 10 دقائق فقط من مطار كاليكوت الدولي (CCJ)، مما يوفر وصولاً مريحاً ومباشراً فور هبوط الرحلة.',
          },
          {
            question: 'ما هي التخصصات المتوفرة في مركز خير الدولي بكوندوتي؟',
            answer:
              'نقدم 6 أقسام متخصصة: الأيورفيدا والبانشاكارما، العلاج الطبيعي والتأهيل العصبي، الطب الطبيعي واليوغا، علاج النطق والتخاطب، عيادة الشرج والمستقيم المتقدمة، والعلاج الوظيفي.',
          },
          {
            question: 'هل تتوفر غرف إقامة خاصة للمرضى الدوليين والعائلات؟',
            answer:
              'نعم، تتوفر غرف خاصة واسعة وهادئة عالية الجودة مصممة خصيصاً للإقامة العلاجية مع رعاية غذائية وطبية يومية.',
          },
          {
            question: 'كيف يمكنني حجز استشارة أو الاستفسار عن الإقامة؟',
            answer:
              'يمكنك التواصل معنا مباشرة عبر الاتصال أو واتساب على الرقم +91 89215 46584 أو عبر نموذج الحجز الإلكتروني.',
          },
        ],
        waPrefill:
          'مرحباً مركز خير الدولي، أرغب في الاستفسار عن العلاج والإقامة في مركزكم بكوندوتي.',
      },
    },
  },

  calicut: {
    slug: 'calicut',
    heroImage: HERO_PHYSIO,
    mapQuery: 'https://maps.google.com/?q=Kondotty+near+Calicut+International+Airport+Kerala',
    locales: {
      en: {
        shortName: 'Calicut (Kozhikode)',
        badge: 'CALICUT (KOZHIKODE) • AIRPORT CORRIDOR',
        metaTitle:
          'Best Ayurveda, Physiotherapy & Neuro-Rehab Hospital near Calicut (Kozhikode) | KHAIR International',
        metaDescription:
          'Looking for the best Ayurveda, Panchakarma, Stroke & Neuro-Rehabilitation, Physiotherapy, or Speech Therapy hospital in Calicut (Kozhikode)? KHAIR International is located minutes from Calicut Airport with serene residential rooms. Call +91 89215 46584.',
        keywords: [
          'Best Ayurveda hospital Calicut',
          'Ayurveda hospital Kozhikode',
          'Physiotherapy and rehabilitation Calicut',
          'Neuro rehabilitation Kozhikode',
          'Stroke rehabilitation hospital Calicut',
          'Panchakarma centre Kozhikode',
          'Speech therapy Calicut',
          'Ayurveda treatment near Calicut Airport',
        ],
        h1: 'Ayurveda, Physiotherapy & Rehabilitation Hospital Serving Calicut (Kozhikode)',
        subtitle:
          'Seamless access from Kozhikode city and minutes from Calicut International Airport (CCJ).',
        intro:
          'Families across Calicut (Kozhikode), Feroke, Ramanattukara, Beypore, and Mavoor choose KHAIR International for long-term neurological rehabilitation, authentic Ayurvedic Panchakarma, spine and joint care, speech therapy, and dignified residential recovery in a calm sanctuary just outside city traffic.',
        overviewHeading: 'Specialized Rehabilitation & Ayurveda for Kozhikode Families',
        paragraphs: [
          'Whether recovering after a stroke, managing chronic back or knee pain, seeking structured paediatric or adult speech therapy, or completing a classical Ayurvedic detoxification program, patients from Calicut value an environment where quiet rest supports clinical progress.',
          'Located along the Calicut International Airport corridor in Kondotty — roughly 35 to 45 minutes from Kozhikode city and Calicut Railway Station via NH-66 and Ramanattukara — KHAIR International combines senior medical oversight with comfortable residential rooms and zero urban congestion.',
        ],
        highlightsHeading: 'Why Patients from Calicut & Kozhikode Choose KHAIR',
        highlights: [
          'Easy 35–45 minute access from Kozhikode city & Calicut Railway Station via Ramanattukara / NH-66',
          'Only minutes from Calicut International Airport (CCJ) for visiting relatives and NRI families',
          'Comprehensive Stroke, Spine, Post-Surgical & Neurological Physiotherapy paired with Kottakkal Ayurveda',
          'Dedicated Speech Therapy, Occupational Therapy, Naturopathy & Gentle Ano-Rectal Care',
          'Peaceful, hygienic private rooms for 7, 14, or 21-day residential recovery stays',
        ],
        distances: [
          {
            label: 'From Kozhikode City',
            value: '35–45 Mins',
            detail: 'Smooth highway drive via NH-66 & Ramanattukara',
          },
          {
            label: 'From Calicut Airport',
            value: '5–10 Mins',
            detail: 'Immediate access from Calicut International Airport (CCJ)',
          },
          {
            label: 'From Feroke & Ramanattukara',
            value: '15–20 Mins',
            detail: 'Convenient outpatient & residential visit corridor',
          },
        ],
        departmentsHeading: 'Treatments & Rehabilitation for Calicut Patients',
        departmentsIntro:
          'Explore our six integrated clinical specialties serving Kozhikode and Malabar.',
        faqHeading: 'Frequently Asked Questions — Calicut (Kozhikode) Patients',
        faqs: [
          {
            question: 'How far is KHAIR International from Calicut (Kozhikode) city?',
            answer:
              'KHAIR International is located near Calicut International Airport in Kondotty, approximately 35–45 minutes from Kozhikode city and Calicut Railway Station via NH-66 and Ramanattukara, and just 15–20 minutes from Feroke.',
          },
          {
            question: 'Do you offer stroke and neurological rehabilitation for patients from Calicut?',
            answer:
              'Yes. Our integrated Physiotherapy, Occupational Therapy, Speech Therapy, and Ayurvedic rehabilitation programs are specially structured for post-stroke recovery, spinal rehabilitation, nerve weakness, and mobility restoration.',
          },
          {
            question: 'Can Calicut patients visit for outpatient therapy as well as inpatient stays?',
            answer:
              'Yes. Patients from Kozhikode, Ramanattukara, Feroke, and surrounding areas visit for scheduled outpatient consultations and therapy sessions, as well as residential inpatient recovery programs.',
          },
          {
            question: 'How do I schedule a consultation from Kozhikode?',
            answer:
              'Call or WhatsApp our patient desk at +91 89215 46584 or use our online booking form to confirm your consultation slot with our senior specialists.',
          },
        ],
        waPrefill:
          'Hello KHAIR International, I am enquiring from Calicut (Kozhikode) regarding Ayurveda and rehabilitation treatment.',
      },
      hi: {
        shortName: 'कालीकट (कोझिकोड)',
        badge: 'कालीकट (कोझिकोड) • एयरपोर्ट कॉरिडोर',
        metaTitle:
          'कालीकट (कोझिकोड) के पास सर्वश्रेष्ठ आयुर्वेद और फिजियोथेरेपी अस्पताल | खैर इंटरनेशनल',
        metaDescription:
          'कालीकट (कोझिकोड) में आयुर्वेद, पंचकर्म, स्ट्रोक पुनर्वास, फिजियोथेरेपी और स्पीच थेरेपी के लिए खैर इंटरनेशनल। कालीकट एयरपोर्ट से कुछ ही मिनटों की दूरी पर शांत आवासीय कमरे। कॉल करें +91 89215 46584।',
        keywords: [
          'कालीकट आयुर्वेद अस्पताल',
          'कोझिकोड फिजियोथेरेपी और पुनर्वास',
          'कालीकट स्ट्रोक रिहैबिलिटेशन',
          'कालीकट एयरपोर्ट आयुर्वेद उपचार',
        ],
        h1: 'कालीकट (कोझिकोड) के लिए आयुर्वेद, फिजियोथेरेपी और न्यूरो-पुनर्वास अस्पताल',
        subtitle:
          'कोझिकोड शहर से सुगम पहुंच और कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से कुछ ही मिनट की दूरी।',
        intro:
          'कालीकट (कोझिकोड), फेरोक और रामनट्टुकारा के परिवार स्ट्रोक रिकवरी, रीढ़ और जोड़ों के दर्द, प्रामाणिक पंचकर्म और स्पीच थेरेपी के लिए खैर इंटरनेशनल को चुनते हैं।',
        overviewHeading: 'कोझिकोड के रोगियों के लिए एकीकृत आयुर्वेद व पुनर्वास',
        paragraphs: [
          'शहर के शोरगुल से दूर शांत वातावरण में स्थित हमारा अस्पताल कालीकट के रोगियों को उच्च स्तरीय फिजियोथेरेपी, ऑक्यूपेशनल थेरेपी और कोट्टाक्कल आयुर्वेदिक चिकित्सा एक साथ उपलब्ध कराता है।',
          'NH-66 और रामनट्टुकारा के रास्ते कोझिकोड शहर व कालीकट रेलवे स्टेशन से लगभग 35–45 मिनट और कालीकट एयरपोर्ट से 5–10 मिनट की दूरी पर स्थित यह केंद्र ओपीडी और आवासीय दोनों उपचारों के लिए आदर्श है।',
        ],
        highlightsHeading: 'कालीकट और कोझिकोड के रोगी खैर को क्यों चुनते हैं',
        highlights: [
          'कोझिकोड शहर और कालीकट रेलवे स्टेशन से NH-66 द्वारा 35–45 मिनट में आसान पहुंच',
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) के बेहद निकट',
          'स्ट्रोक, स्पाइन और न्यूरोलॉजिकल रिकवरी के लिए एकीकृत आयुर्वेद व फिजियोथेरेपी',
          'स्पीच थेरेपी, ऑक्यूपेशनल थेरेपी, नेचुरोपैथी और एनो-रेक्टल देखभाल',
          '7, 14 या 21 दिनों के आवासीय स्वास्थ्य लाभ के लिए शांत निजी कमरे',
        ],
        distances: [
          {
            label: 'कोझिकोड शहर से',
            value: '35–45 मिनट',
            detail: 'NH-66 और रामनट्टुकारा के माध्यम से सुगम यात्रा',
          },
          {
            label: 'कालीकट एयरपोर्ट से',
            value: '5–10 मिनट',
            detail: 'कालीकट अंतर्राष्ट्रीय हवाई अड्डा (CCJ) के निकट',
          },
          {
            label: 'फेरोक और रामनट्टुकारा',
            value: '15–20 मिनट',
            detail: 'नियमित ओपीडी और आवासीय परामर्श के लिए आसान दूरी',
          },
        ],
        departmentsHeading: 'कालीकट के रोगियों के लिए हमारे क्लिनिकल विभाग',
        departmentsIntro:
          'कोझिकोड और मालाबार क्षेत्र के लिए हमारी छह विशेषज्ञ चिकित्सा सेवाएं देखें।',
        faqHeading: 'अक्सर पूछे जाने वाले प्रश्न — कालीकट (कोझिकोड)',
        faqs: [
          {
            question: 'कोझिकोड शहर से खैर इंटरनेशनल कितनी दूर है?',
            answer:
              'हमारा केंद्र कालीकट एयरपोर्ट के पास कोंडोट्टी में स्थित है, जो NH-66 और रामनट्टुकारा के रास्ते कोझिकोड शहर और कालीकट रेलवे स्टेशन से लगभग 35–45 मिनट की दूरी पर है।',
          },
          {
            question: 'क्या कालीकट के मरीजों के लिए स्ट्रोक और न्यूरो रिहैबिलिटेशन उपलब्ध है?',
            answer:
              'हाँ, हम स्ट्रोक रिकवरी, स्पाइनल केयर और नसों की कमजोरी के लिए फिजियोथेरेपी, स्पीच थेरेपी, ऑक्यूपेशनल थेरेपी और आयुर्वेद का एकीकृत उपचार प्रदान करते हैं।',
          },
          {
            question: 'क्या ओपीडी परामर्श और आवासीय भर्ती दोनों सुविधाएं हैं?',
            answer:
              'जी हाँ, रोगी आवश्यकता के अनुसार ओपीडी थेरेपी सत्र या निजी कमरों में आवासीय स्वास्थ्य लाभ चुन सकते हैं।',
          },
          {
            question: 'अपॉइंटमेंट कैसे बुक करें?',
            answer:
              'सीधे +91 89215 46584 पर कॉल या व्हाट्सएप करें या वेबसाइट पर अपॉइंटमेंट फॉर्म भरें।',
          },
        ],
        waPrefill:
          'नमस्ते खैर इंटरनेशनल, मैं कालीकट (कोझिकोड) से आयुर्वेद और पुनर्वास उपचार के बारे में पूछताछ कर रहा/रही हूँ।',
      },
      ar: {
        shortName: 'كاليكوت (كوزيكود)',
        badge: 'كاليكوت (كوزيكود) • محور المطار الدولي',
        metaTitle:
          'أفضل مستشفى أيورفيدا وعلاج طبيعي وإعادة تأهيل بالقرب من كاليكوت، كيرالا | مركز خير الدولي',
        metaDescription:
          'تبحث عن أفضل مستشفى أيورفيدا وبانشاكارما وعلاج طبيعي وتأهيل الجلطات الدماغية في كاليكوت (كوزيكود)؟ يقع مركز خير الدولي على بُعد دقائق من مطار كاليكوت الدولي بغرف إقامة هادئة. اتصل على +91 89215 46584.',
        keywords: [
          'أفضل مستشفى أيورفيدا كاليكوت',
          'العلاج الطبيعي وإعادة التأهيل كاليكوت',
          'علاج الجلطات الدماغية كاليكوت كيرالا',
          'مستشفى أيورفيدا كوزيكود كيرالا',
        ],
        h1: 'مستشفى الأيورفيدا والعلاج الطبيعي وإعادة التأهيل في كاليكوت (كوزيكود)',
        subtitle:
          'وصول سهل من مدينة كوزيكود وعلى بُعد دقائق فقط من مطار كاليكوت الدولي (CCJ).',
        intro:
          'يختار المرضى القادمون إلى كاليكوت (كوزيكود) من الهند ودول الخليج مركز خير الدولي لبرامج إعادة التأهيل العصبي بعد السكتة الدماغية، وعلاجات البانشاكارما الأصيلة، وعلاج آلام الظهر والمفاصل، وعلاج النطق في بيئة استشفائية هادئة.',
        overviewHeading: 'رعاية تأهيلية وأيورفيدا متخصصة لقاصدي كاليكوت',
        paragraphs: [
          'سواء كنت قادماً من الخليج عبر مطار كاليكوت الدولي أو مقيماً في كوزيكود والمناطق المجاورة، يوفر لك مركز خير الدولي رعاية متكاملة تجمع بين طب أيورفيدا كوتاكال الأصيل والعلاج الطبيعي العصبي والعظمي الحديث.',
          'يقع المركز على محور مطار كاليكوت الدولي في كوندوتي — على بُعد 5 إلى 10 دقائق من المطار وحوالي 35 إلى 45 دقيقة من وسط مدينة كوزيكود ومحطة القطار، بعيداً عن الضوضاء وفي غرف إقامة خاصة مريحة.',
        ],
        highlightsHeading: 'لماذا يختار مرضى كاليكوت وزوار المطار مركز خير',
        highlights: [
          'على بُعد 5–10 دقائق فقط من مطار كاليكوت الدولي (CCJ) مع تنسيق الاستقبال والتوصيل',
          'وصول مريح من مدينة كوزيكود ومحطة قطار كاليكوت خلال 35–45 دقيقة عبر الطريق السريع',
          'تأهيل متكامل للجلطات الدماغية والعمود الفقري والمفاصل بالأيورفيدا والعلاج الطبيعي',
          'عيادات متخصصة لعلاج النطق والعلاج الوظيفي والطب الطبيعي وعيادة الشرج والمستقيم',
          'غرف خاصة عالية الجودة لبرامج الإقامة العلاجية لمدة 7 أو 14 أو 21 يوماً',
        ],
        distances: [
          {
            label: 'من مطار كاليكوت',
            value: '5–10 دقائق',
            detail: 'وصول مباشر ومريح من مطار كاليكوت الدولي (CCJ)',
          },
          {
            label: 'من مدينة كوزيكود',
            value: '35–45 دقيقة',
            detail: 'طريق سريع مباشر عبر NH-66 وراماناتوكارا',
          },
          {
            label: 'تواصل بالعربية',
            value: 'دعم مباشر',
            detail: 'تنسيق كامل للمرضى الدوليين عبر واتساب +91 89215 46584',
          },
        ],
        departmentsHeading: 'أقسام العلاج وإعادة التأهيل في منطقة كاليكوت',
        departmentsIntro:
          'تعرّف على أقسامنا الستة المتخصصة في الرعاية الشاملة والتعافي الحركي والعصبي.',
        faqHeading: 'الأسئلة الشائعة — كاليكوت (كوزيكود)',
        faqs: [
          {
            question: 'هل المركز قريب من مطار كاليكوت الدولي للقادمين من دول الخليج؟',
            answer:
              'نعم، يقع مركز خير الدولي على بُعد 5 إلى 10 دقائق فقط من مطار كاليكوت الدولي (CCJ)، كما نوفر خدمة الاستقبال من المطار وتنسيق الإقامة بالكامل.',
          },
          {
            question: 'هل تقدمون برامج إعادة التأهيل بعد الجلطة الدماغية في كاليكوت؟',
            answer:
              'نعم، لدينا برامج متخصصة تجمع بين العلاج الطبيعي العصبي وعلاج النطق والعلاج الوظيفي وعلاجات الأيورفيدا لتسريع استعادة الحركة والاستقلالية.',
          },
          {
            question: 'كم تبعد مدينة كوزيكود عن المركز؟',
            answer:
              'تبعد وسط مدينة كوزيكود ومحطة القطار حوالي 35 إلى 45 دقيقة عبر طريق NH-66 السريع.',
          },
          {
            question: 'كيف أحجز خطة علاجية قبل السفر إلى كاليكوت؟',
            answer:
              'تواصل مع مكتب تنسيق المرضى مباشرة عبر واتساب على +91 89215 46584 لمراجعة التقارير الطبية مجاناً قبل السفر.',
          },
        ],
        waPrefill:
          'مرحباً مركز خير الدولي، أرغب في الاستفسار عن العلاج والأيورفيدا بالقرب من كاليكوت ومطار كاليكوت الدولي.',
      },
    },
  },

  kottakkal: {
    slug: 'kottakkal',
    heroImage: HERO_AYURVEDA,
    mapQuery: 'https://maps.google.com/?q=Kottakkal+Malappuram+Kerala',
    locales: {
      en: {
        shortName: 'Kottakkal',
        badge: 'KOTTAKKAL AYURVEDA HERITAGE • MALAPPURAM',
        metaTitle:
          'Kottakkal Heritage Ayurveda, Panchakarma & Rehabilitation Hospital | KHAIR International',
        metaDescription:
          'Experience authentic Kottakkal heritage Ayurveda & Panchakarma combined with modern physiotherapy, neuro-rehab & speech therapy at KHAIR International, Malappuram, Kerala. Minutes from Calicut Airport. Call +91 89215 46584.',
        keywords: [
          'Kottakkal Ayurveda hospital',
          'Kottakkal Panchakarma Kerala',
          'Ayurveda rehabilitation Malappuram',
          'Best Ayurveda hospital near Kottakkal',
          'Kottakkal Ayurveda and physiotherapy',
          'Spine and joint Ayurveda treatment Kottakkal',
          'Residential Panchakarma Malappuram Kerala',
        ],
        h1: 'Kottakkal Heritage Ayurveda & Integrated Rehabilitation in Malappuram',
        subtitle:
          'Honouring Kerala’s renowned Kottakkal Ayurvedic tradition while elevating outcomes through modern physical rehabilitation.',
        intro:
          'For generations, Kottakkal in Malappuram has stood as the global heartland of classical Kerala Ayurveda. KHAIR International carries forward this Kottakkal healing lineage — pairing authentic Panchakarma and herbal medicine with modern physiotherapy, neuro-rehabilitation, speech therapy, and high-quality residential rooms near Calicut International Airport.',
        overviewHeading: 'Classical Kottakkal Lineage Meets Evidence-Based Rehabilitation',
        paragraphs: [
          'Many chronic neurological, musculoskeletal, and lifestyle conditions respond far better when authentic Ayurvedic therapies (Abhyanga, Pizhichil, Navarakizhi, Shirodhara, Basti, and customized Panchakarma) are thoughtfully coordinated alongside structured physiotherapy, gait training, and occupational therapy.',
          'Serving families across Kottakkal, Malappuram, Tirur, Perinthalmanna, Manjeri, and global visitors drawn to Kottakkal Ayurveda, KHAIR International offers smooth road connectivity along Malappuram’s NH-66 corridor plus effortless proximity to Calicut International Airport (CCJ).',
        ],
        highlightsHeading: 'The KHAIR Kottakkal Heritage Advantage',
        highlights: [
          'Rooted in classical Kottakkal Ayurvedic clinical traditions & authentic herbal formulations',
          'Dual physician-led evaluation uniting Ayurvedic Prakriti diagnostics with modern physiotherapy',
          'Targeted recovery programs for stroke, disc prolapse, arthritis, paralysis, and chronic pain',
          'Comfortable, sanitized private rooms with calm surroundings and therapeutic diet guidance',
          'Convenient Malappuram location connecting Kottakkal, Tirur Railway Station & Calicut Airport',
        ],
        distances: [
          {
            label: 'From Kottakkal Town',
            value: '35–40 Mins',
            detail: 'Connected via Malappuram & NH-66 corridor',
          },
          {
            label: 'From Calicut Airport',
            value: '5–10 Mins',
            detail: 'Easy arrival for overseas Kottakkal Ayurveda visitors',
          },
          {
            label: 'Clinical Heritage',
            value: 'Ayurveda + Rehab',
            detail: 'Classical Panchakarma integrated with physiotherapy',
          },
        ],
        departmentsHeading: 'Integrated Kottakkal Ayurveda & Rehabilitation Departments',
        departmentsIntro:
          'Six cohesive clinical units working together for deeper, longer-lasting recovery.',
        faqHeading: 'Frequently Asked Questions — Kottakkal Heritage Care',
        faqs: [
          {
            question: 'What makes KHAIR’s Kottakkal Ayurveda approach different?',
            answer:
              'We preserve classical Kottakkal Ayurvedic diagnostics and authentic Panchakarma therapies while integrating modern physiotherapy, speech therapy, and occupational therapy when a patient’s condition requires functional rehabilitation.',
          },
          {
            question: 'Which conditions are commonly treated with Ayurveda and rehabilitation here?',
            answer:
              'Patients regularly visit for post-stroke rehabilitation, lumbar and cervical disc issues, osteoarthritis, rheumatoid joint pain, neurological weakness, stress and sleep disorders, ano-rectal conditions, and holistic detoxification.',
          },
          {
            question: 'How accessible is KHAIR International for visitors travelling to Kottakkal?',
            answer:
              'Our hospital sits in Malappuram district near Calicut International Airport (CCJ), smoothly connecting both air travellers and local families from Kottakkal, Malappuram, Tirur, and Manjeri.',
          },
          {
            question: 'Can doctors review my medical reports before I plan a residential stay?',
            answer:
              'Yes. Share your medical reports via WhatsApp at +91 89215 46584 or email info@khairhealthcare.in for a pre-arrival clinical review and recommended stay duration.',
          },
        ],
        waPrefill:
          'Hello KHAIR International, I would like to enquire about Kottakkal Heritage Ayurveda and Panchakarma treatment.',
      },
      hi: {
        shortName: 'कोट्टाक्कल',
        badge: 'कोट्टाक्कल आयुर्वेद विरासत • मलप्पुरम',
        metaTitle:
          'कोट्टाक्कल विरासत आयुर्वेद, पंचकर्म और पुनर्वास अस्पताल | खैर इंटरनेशनल, केरल',
        metaDescription:
          'मलप्पुरम, केरल में प्रामाणिक कोट्टाक्कल आयुर्वेद और पंचकर्म का आधुनिक फिजियोथेरेपी, न्यूरो-रिहैब व स्पीच थेरेपी के साथ संगम। कालीकट एयरपोर्ट के निकट। कॉल करें +91 89215 46584।',
        keywords: [
          'कोट्टाक्कल आयुर्वेद अस्पताल',
          'कोट्टाक्कल पंचकर्म केरल',
          'मलप्पुरम आयुर्वेद पुनर्वास',
          'कोट्टाक्कल आयुर्वेद और फिजियोथेरेपी',
        ],
        h1: 'मलप्पुरम में कोट्टाक्कल विरासत आयुर्वेद एवं एकीकृत पुनर्वास अस्पताल',
        subtitle:
          'केरल की विश्व-प्रसिद्ध कोट्टाक्कल आयुर्वेद परंपरा का आधुनिक फिजियोथेरेपी और पुनर्वास विज्ञान के साथ मिलन।',
        intro:
          'पीढ़ियों से मलप्पुरम का कोट्टाक्कल प्रामाणिक केरल आयुर्वेद का केंद्र रहा है। खैर इंटरनेशनल इसी कोट्टाक्कल विरासत को आधुनिक फिजियोथेरेपी, न्यूरो-रिहैबिलिटेशन, स्पीच थेरेपी और आरामदायक आवासीय देखभाल के साथ आगे बढ़ाता है।',
        overviewHeading: 'पारंपरिक कोट्टाक्कल आयुर्वेद और साक्ष्य-आधारित पुनर्वास',
        paragraphs: [
          'अभ्यंग, पिझिचिल, नवरकिझी, शिरोधारा और व्यक्तिगत पंचकर्म जब आधुनिक फिजियोथेरेपी और ऑक्यूपेशनल थेरेपी के साथ समन्वित किए जाते हैं, तो स्ट्रोक, स्लिप डिस्क, गठिया और पुराने दर्द में अधिक प्रभावी और स्थायी सुधार मिलता है।',
          'कोट्टाक्कल, मलप्पुरम, तिरूर और पेरिंथलमन्ना के साथ-साथ कालीकट अंतर्राष्ट्रीय हवाई अड्डे से बेहद करीब होने के कारण यहाँ देश-विदेश के मरीजों के लिए पहुंचना अत्यंत आसान है।',
        ],
        highlightsHeading: 'खैर कोट्टाक्कल विरासत उपचार की विशेषताएं',
        highlights: [
          'शास्त्रीय कोट्टाक्कल आयुर्वेदिक निदान और प्रामाणिक हर्बल औषधियां',
          'आयुर्वेद चिकित्सकों और आधुनिक फिजियोथेरेपिस्टों की संयुक्त निगरानी',
          'स्ट्रोक, कमर दर्द, सर्वाइकल, आर्थराइटिस और नसों की कमजोरी के लिए विशेष कार्यक्रम',
          'स्वच्छ निजी कमरे और व्यक्तिगत आयुर्वेदिक आहार मार्गदर्शन',
          'मलप्पुरम व कालीकट एयरपोर्ट से सीधी और सुगम कनेक्टिविटी',
        ],
        distances: [
          {
            label: 'कोट्टाक्कल टाउन से',
            value: '35–40 मिनट',
            detail: 'मलप्पुरम और NH-66 के माध्यम से आसान पहुंच',
          },
          {
            label: 'कालीकट एयरपोर्ट से',
            value: '5–10 मिनट',
            detail: 'बाहर से आने वाले कोट्टाक्कल आयुर्वेद रोगियों के लिए सुगम',
          },
          {
            label: 'चिकित्सा पद्धति',
            value: 'आयुर्वेद + रिहैब',
            detail: 'प्रामाणिक पंचकर्म और आधुनिक पुनर्वास का एकीकरण',
          },
        ],
        departmentsHeading: 'एकीकृत कोट्टाक्कल आयुर्वेद व पुनर्वास विभाग',
        departmentsIntro: 'गहन और दीर्घकालिक स्वास्थ्य लाभ के लिए छह विशेष विभाग।',
        faqHeading: 'अक्सर पूछे जाने वाले प्रश्न — कोट्टाक्कल आयुर्वेद',
        faqs: [
          {
            question: 'खैर का कोट्टाक्कल आयुर्वेद दृष्टिकोण कैसे अलग है?',
            answer:
              'हम पारंपरिक कोट्टाक्कल आयुर्वेद व पंचकर्म को आधुनिक फिजियोथेरेपी, स्पीच थेरेपी और ऑक्यूपेशनल थेरेपी के साथ जोड़ते हैं ताकि रोगी को संपूर्ण कार्यात्मक स्वास्थ्य लाभ मिले।',
          },
          {
            question: 'यहाँ किन रोगों का विशेष उपचार होता है?',
            answer:
              'स्ट्रोक रिकवरी, स्लिप डिस्क, सर्वाइकल व कमर दर्द, जोड़ों का गठिया, पक्षाघात, तनाव-अनिद्रा, और एनो-रेक्टल समस्याओं का विशेष उपचार किया जाता है।',
          },
          {
            question: 'क्या यात्रा से पहले डॉक्टर मेरी मेडिकल रिपोर्ट देख सकते हैं?',
            answer:
              'हाँ, आप +91 89215 46584 पर व्हाट्सएप या info@khairhealthcare.in पर रिपोर्ट भेजकर पूर्व-मूल्यांकन प्राप्त कर सकते हैं।',
          },
          {
            question: 'आवासीय पंचकर्म कितने दिनों का होता है?',
            answer:
              'स्वास्थ्य स्थिति के अनुसार डॉक्टर आमतौर पर 7, 14 या 21 दिनों की व्यक्तिगत योजना सुझाते हैं।',
          },
        ],
        waPrefill:
          'नमस्ते खैर इंटरनेशनल, मैं कोट्टाक्कल विरासत आयुर्वेद और पंचकर्म उपचार के बारे में जानकारी चाहता/चाहती हूँ।',
      },
      ar: {
        shortName: 'كوتاكال',
        badge: 'تراث أيورفيدا كوتاكال • مالابورام، كيرالا',
        metaTitle:
          'أيورفيدا كوتاكال الأصيلة والبانشاكارما وإعادة التأهيل في كيرالا | مركز خير الدولي',
        metaDescription:
          'اختبر أيورفيدا كوتاكال الأصيلة وبرامج البانشاكارما المتكاملة مع العلاج الطبيعي والتأهيل العصبي في مركز خير الدولي بمالابورام، كيرالا، بالقرب من مطار كاليكوت. اتصل على +91 89215 46584.',
        keywords: [
          'أيورفيدا كوتاكال كيرالا',
          'مستشفى أيورفيدا كوتاكال',
          'بانشاكارما كوتاكال مالابورام',
          'علاج الديسك والمفاصل كوتاكال كيرالا',
        ],
        h1: 'أيورفيدا كوتاكال الأصيلة وإعادة التأهيل المتكامل في مالابورام، كيرالا',
        subtitle:
          'نواصل إرث كوتاكال العريق في طب الأيورفيدا مع تعزيز النتائج ببروتوكولات العلاج الطبيعي الحديثة.',
        intro:
          'تُعرف منطقة كوتاكال في مالابورام عالمياً بأنها مهد طب الأيورفيدا الكيرالي الأصيل. ويجمع مركز خير الدولي هذا الإرث العلاجي العريق مع العلاج الطبيعي الحديث وإعادة التأهيل العصبي وعلاج النطق في غرف إقامة مريحة قريبة من مطار كاليكوت الدولي.',
        overviewHeading: 'حيث يلتقي تراث كوتاكال الكلاسيكي بالتأهيل الطبي الحديث',
        paragraphs: [
          'تحقق الحالات العصبية ومشكلات العمود الفقري والمفاصل نتائج أفضل وأكثر استدامة عند دمج جلسات الأيورفيدا الأصيلة (أبيانغا، بيزيتشيل، نافاراكيزي، شيرودارا، وبرامج البانشاكارما) مع العلاج الطبيعي المنظم والعلاج الوظيفي.',
          'بموقعنا في محافظة مالابورام على مقربة من مطار كاليكوت الدولي والطرق المؤدية إلى كوتاكال، نوفر للزوار من دول الخليج والهند تجربة استشفائية سلسة ومريحة.',
        ],
        highlightsHeading: 'مزايا برنامج أيورفيدا كوتاكال في مركز خير',
        highlights: [
          'بروتوكولات أيورفيدا كوتاكال الكلاسيكية وتركيبات عشبية أصلية بإشراف أطباء مختصين',
          'تقييم مزدوج يجمع بين التشخيص الأيورفيدي الدقيق والتأهيل الطبي الحركي',
          'برامج مخصصة للجلطات الدماغية، الانزلاق الغضروفي، التهاب المفاصل، والآلام المزمنة',
          'غرف خاصة نظيفة وهادئة مع نظام غذائي علاجي مخصص لكل مريض',
          'موقع مثالي في مالابورام يربط كوتاكال بمطار كاليكوت الدولي بسهولة',
        ],
        distances: [
          {
            label: 'من مدينة كوتاكال',
            value: '35–40 دقيقة',
            detail: 'وصول مباشر عبر محور مالابورام وطريق NH-66',
          },
          {
            label: 'من مطار كاليكوت',
            value: '5–10 دقائق',
            detail: 'وصول مريح لزوار أيورفيدا كوتاكال من خارج الهند',
          },
          {
            label: 'المنهج العلاجي',
            value: 'أيورفيدا + تأهيل',
            detail: 'بانشاكارما أصيلة مدعومة بالعلاج الطبيعي الحديث',
          },
        ],
        departmentsHeading: 'أقسام أيورفيدا كوتاكال وإعادة التأهيل',
        departmentsIntro: 'ستة أقسام متكاملة تعمل بتناغم لتحقيق تعافٍ عميق ومستدام.',
        faqHeading: 'الأسئلة الشائعة — أيورفيدا كوتاكال',
        faqs: [
          {
            question: 'ما الذي يميز أيورفيدا كوتاكال في مركز خير الدولي؟',
            answer:
              'نحافظ على أصالة علاجات كوتاكال والبانشاكارما مع دمجها ببرامج العلاج الطبيعي وعلاج النطق والعلاج الوظيفي لتحقيق أفضل استعادة حركية وصحية.',
          },
          {
            question: 'ما هي أبرز الحالات التي يتم علاجها؟',
            answer:
              'نستقبل حالات إعادة التأهيل بعد الجلطات، الانزلاق الغضروفي، آلام الركبة والمفاصل، ضعف الأعصاب، التوتر المزمن، وبرامج تنقية الجسم الشاملة.',
          },
          {
            question: 'هل يمكن مراجعة التقارير الطبية قبل السفر؟',
            answer:
              'نعم، يمكنك إرسال التقارير عبر واتساب على +91 89215 46584 ليقوم أطباؤنا بمراجعتها وتحديد المدة العلاجية المناسبة قبل السفر.',
          },
          {
            question: 'كم تستغرق برامج الإقامة العلاجية عادةً؟',
            answer:
              'تتراوح البرامج العلاجية عادةً بين 7 أو 14 أو 21 يوماً حسب الحالة السريرية وخطة الطبيب.',
          },
        ],
        waPrefill:
          'مرحباً مركز خير الدولي، أرغب في الاستفسار عن برامج أيورفيدا كوتاكال والبانشاكارما.',
      },
    },
  },

  kerala: {
    slug: 'kerala',
    heroImage: HERO_NATUROPATHY,
    mapQuery: 'https://maps.google.com/?q=Kondotty+Malappuram+Kerala+India',
    locales: {
      en: {
        shortName: 'Kerala',
        badge: 'KERALA • INDIAN & INTERNATIONAL PATIENTS',
        metaTitle:
          'Best Ayurveda, Panchakarma & Holistic Rehabilitation Hospital in Kerala | KHAIR International',
        metaDescription:
          'KHAIR International is a premier Ayurveda, Panchakarma, Physiotherapy, Neuro-Rehabilitation, Speech Therapy & Naturopathy hospital in Kerala near Calicut International Airport (CCJ), offering high-quality residential rooms & airport pickup for Indian and GCC/international patients. Call +91 89215 46584.',
        keywords: [
          'Best Ayurveda hospital in Kerala',
          'Panchakarma hospital Kerala',
          'Ayurveda rehabilitation hospital Kerala',
          'Ayurveda medical tourism Kerala',
          'Neuro rehabilitation hospital Kerala',
          'Ayurveda treatment in Kerala for international patients',
          'Ayurveda hospital Kerala for UAE Saudi Oman patients',
          'Residential Ayurveda wellness retreat Kerala',
        ],
        h1: 'Ayurveda, Panchakarma & Holistic Rehabilitation Hospital in Kerala',
        subtitle:
          'Trusted by patients across India, the UAE, Saudi Arabia, Oman, Qatar, Kuwait, Bahrain & beyond — minutes from Calicut International Airport.',
        intro:
          'Kerala is celebrated worldwide as the home of authentic Ayurveda. At KHAIR International in North Kerala (Kondotty, Malappuram), we welcome both Indian and international guests into a serene clinical sanctuary where classical Kottakkal Ayurveda, modern physiotherapy, neuro-rehabilitation, speech therapy, naturopathy, and restful hospitality come together seamlessly.',
        overviewHeading: 'Effortless Residential Healing in Kerala for Domestic & Global Guests',
        paragraphs: [
          'Travelling for medical recovery should feel calm and unhurried from the moment you land. Located just 5–10 minutes from Calicut International Airport (CCJ) — which offers direct international flights from Dubai, Abu Dhabi, Sharjah, Riyadh, Jeddah, Dammam, Muscat, Doha, Kuwait, and Bahrain, plus major Indian cities — KHAIR eliminates exhausting multi-hour transfers after your flight.',
          'Our dedicated International & Outstation Patient Desk coordinates pre-arrival physician reviews, transparent stay planning, airport pickup, multilingual care (English, Arabic, Hindi & Malayalam), therapeutic meals, and high-quality private residential rooms for 7, 14, or 21+ day recovery programs.',
        ],
        highlightsHeading: 'Designed for Indian & International Medical Guests in Kerala',
        highlights: [
          'Direct arrival convenience — 5–10 minutes from Calicut International Airport (CCJ)',
          'Pre-arrival medical report review & tailored stay planning via WhatsApp (+91 89215 46584)',
          'High-quality private residential recovery rooms designed for patients and accompanying family',
          'Full clinical integration: Ayurveda, Physiotherapy, Neuro-Rehab, Speech Therapy, Naturopathy & Ano-Rectal Care',
          'Warm multilingual hospitality in English, Arabic, Hindi & Malayalam',
        ],
        distances: [
          {
            label: 'International Flights',
            value: 'CCJ Airport',
            detail: 'Direct GCC & major Indian metro connectivity, 5–10 mins away',
          },
          {
            label: 'Multilingual Desk',
            value: 'EN · AR · HI',
            detail: 'Dedicated patient coordinators from pre-arrival to follow-up',
          },
          {
            label: 'Stay Programs',
            value: '7 / 14 / 21 Days',
            detail: 'Structured residential Ayurveda & rehabilitation recovery',
          },
        ],
        departmentsHeading: 'Six Integrated Clinical Specialties in Kerala',
        departmentsIntro:
          'Comprehensive medical healing tailored to your diagnosis, mobility goals, and stay length.',
        faqHeading: 'Frequently Asked Questions — Treatment in Kerala',
        faqs: [
          {
            question: 'Which airport should international or outstation patients fly into for KHAIR Kerala?',
            answer:
              'Fly into Calicut International Airport (IATA: CCJ, Karipur, Kerala). KHAIR International is located just 5–10 minutes from the airport, and our patient desk arranges seamless pickup directly to your room.',
          },
          {
            question: 'Do you support Arabic, Hindi, and English-speaking patients?',
            answer:
              'Yes. Our clinical and coordination staff assist guests comfortably in English, Arabic, Hindi, and Malayalam — from pre-arrival consultation through discharge and follow-up.',
          },
          {
            question: 'What is included in a residential Ayurveda or rehabilitation stay in Kerala?',
            answer:
              'Residential programs typically include daily physician consultations, personalized Ayurvedic and/or physiotherapy sessions, high-quality private accommodation, therapeutic diet guidance, and continuous clinical monitoring.',
          },
          {
            question: 'How far in advance should I plan my medical trip to KHAIR Kerala?',
            answer:
              'We recommend contacting our desk via WhatsApp (+91 89215 46584) or online booking 1–2 weeks prior so our doctors can review your reports and reserve your preferred room and therapy schedule.',
          },
        ],
        waPrefill:
          'Hello KHAIR International, I would like to enquire about residential Ayurveda and rehabilitation stays in Kerala.',
      },
      hi: {
        shortName: 'केरल',
        badge: 'केरल • भारतीय एवं अंतर्राष्ट्रीय रोगी',
        metaTitle:
          'केरल में सर्वश्रेष्ठ आयुर्वेद, पंचकर्म और समग्र पुनर्वास अस्पताल | खैर इंटरनेशनल',
        metaDescription:
          'केरल में कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) के निकट खैर इंटरनेशनल — प्रामाणिक आयुर्वेद, पंचकर्म, फिजियोथेरेपी, न्यूरो-रिहैब, स्पीच थेरेपी और नेचुरोपैथी। उच्च गुणवत्ता वाले कमरे और एयरपोर्ट पिकअप। कॉल करें +91 89215 46584।',
        keywords: [
          'केरल में सर्वश्रेष्ठ आयुर्वेद अस्पताल',
          'पंचकर्म अस्पताल केरल',
          'केरल आयुर्वेद चिकित्सा पर्यटन',
          'न्यूरो रिहैबिलिटेशन अस्पताल केरल',
        ],
        h1: 'केरल में आयुर्वेद, पंचकर्म और समग्र पुनर्वास अस्पताल',
        subtitle:
          'भारत और विश्व भर के रोगियों का विश्वास — कालीकट अंतर्राष्ट्रीय हवाई अड्डे से कुछ ही मिनटों की दूरी पर।',
        intro:
          'केरल को विश्व स्तर पर प्रामाणिक आयुर्वेद की भूमि माना जाता है। उत्तरी केरल (कोंडोट्टी, मलप्पुरम) में स्थित खैर इंटरनेशनल भारत के विभिन्न राज्यों और विदेशों से आने वाले रोगियों को शांत आवासीय वातावरण में कोट्टाक्कल आयुर्वेद, फिजियोथेरेपी और न्यूरो-पुनर्वास प्रदान करता है।',
        overviewHeading: 'भारत और विदेश के रोगियों के लिए केरल में सहज आवासीय उपचार',
        paragraphs: [
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से मात्र 5–10 मिनट की दूरी पर स्थित होने के कारण मुंबई, दिल्ली, बेंगलुरु, चेन्नई, हैदराबाद और खाड़ी देशों से सीधी उड़ानों द्वारा आने वाले रोगी बिना किसी लंबी सड़क थकान के सीधे अपने आरामदायक कमरे में पहुँच सकते हैं।',
          'हमारा रोगी सहायता डेस्क आगमन-पूर्व डॉक्टर परामर्श, एयरपोर्ट पिकअप, हिंदी/अंग्रेज़ी/अरबी सहायता, स्वास्थ्यवर्धक आहार और 7, 14 या 21 दिनों की आवासीय चिकित्सा योजना का पूरा ध्यान रखता है।',
        ],
        highlightsHeading: 'केरल में भारतीय व अंतर्राष्ट्रीय रोगियों के लिए विशेष सुविधाएं',
        highlights: [
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से केवल 5–10 मिनट की दूरी व एयरपोर्ट पिकअप',
          'यात्रा से पहले व्हाट्सएप (+91 89215 46584) पर डॉक्टर द्वारा रिपोर्ट समीक्षा',
          'रोगी और परिवार के लिए शांत, स्वच्छ और उच्च गुणवत्ता वाले निजी आवासीय कमरे',
          'आयुर्वेद, फिजियोथेरेपी, न्यूरो-रिहैब, स्पीच थेरेपी, नेचुरोपैथी और एनो-रेक्टल देखभाल',
          'हिंदी, अंग्रेज़ी, अरबी और मलयालम में व्यक्तिगत रोगी समन्वय',
        ],
        distances: [
          {
            label: 'सीधी उड़ान सुविधा',
            value: 'CCJ एयरपोर्ट',
            detail: 'प्रमुख भारतीय शहरों और खाड़ी देशों से सीधी उड़ानें, 5–10 मिनट दूर',
          },
          {
            label: 'बहुभाषी सहायता',
            value: 'HI · EN · AR',
            detail: 'आगमन-पूर्व से फॉलो-अप तक समर्पित समन्वयक',
          },
          {
            label: 'आवासीय कार्यक्रम',
            value: '7 / 14 / 21 दिन',
            detail: 'रोगी की आवश्यकता के अनुसार व्यक्तिगत चिकित्सा ठहराव',
          },
        ],
        departmentsHeading: 'केरल में हमारी छह एकीकृत चिकित्सा विशेषज्ञताएं',
        departmentsIntro:
          'आपकी स्वास्थ्य स्थिति और ठहराव की अवधि के अनुरूप समग्र चिकित्सा देखभाल।',
        faqHeading: 'अक्सर पूछे जाने वाले प्रश्न — केरल में उपचार',
        faqs: [
          {
            question: 'खैर केरल पहुँचने के लिए सबसे नजदीकी एयरपोर्ट कौन सा है?',
            answer:
              'कालीकट अंतर्राष्ट्रीय हवाई अड्डा (CCJ, करीपुर, केरल) सबसे नजदीकी एयरपोर्ट है, जो हमारे केंद्र से केवल 5–10 मिनट की दूरी पर है। हम एयरपोर्ट पिकअप भी व्यवस्थित करते हैं।',
          },
          {
            question: 'क्या हिंदी भाषी मरीजों के लिए समन्वय उपलब्ध है?',
            answer:
              'जी हाँ, हमारी टीम हिंदी, अंग्रेज़ी, अरबी और मलयालम में सहजता से रोगियों और परिवारों की सहायता करती है।',
          },
          {
            question: 'आवासीय पैकेज में क्या शामिल होता है?',
            answer:
              'आवासीय देखभाल में प्रतिदिन डॉक्टर परामर्श, व्यक्तिगत आयुर्वेद/फिजियोथेरेपी सत्र, निजी कमरा और चिकित्सीय आहार मार्गदर्शन शामिल रहता है।',
          },
          {
            question: 'यात्रा की योजना कितने दिन पहले बनानी चाहिए?',
            answer:
              'हम 1–2 सप्ताह पहले +91 89215 46584 पर संपर्क करने की सलाह देते हैं ताकि डॉक्टर आपकी रिपोर्ट देखकर कमरा और उपचार समय सुनिश्चित कर सकें।',
          },
        ],
        waPrefill:
          'नमस्ते खैर इंटरनेशनल, मैं केरल में आवासीय आयुर्वेद और पुनर्वास उपचार के बारे में जानकारी चाहता/चाहती हूँ।',
      },
      ar: {
        shortName: 'كيرالا',
        badge: 'كيرالا • للمرضى من الخليج والعالم والهند',
        metaTitle:
          'أفضل مستشفى أيورفيدا وبانشاكارما وإعادة تأهيل في كيرالا، الهند | مركز خير الدولي',
        metaDescription:
          'مركز خير الدولي — مستشفى رائد للأيورفيدا والبانشاكارما والعلاج الطبيعي وإعادة التأهيل العصبي وعلاج النطق في كيرالا بالقرب من مطار كاليكوت الدولي، مع غرف خاصة عالية الجودة واستقبال من المطار للمرضى العرب والدوليين. واتساب: +91 89215 46584.',
        keywords: [
          'أفضل مستشفى أيورفيدا في كيرالا',
          'السياحة العلاجية في كيرالا للعرب',
          'علاج البانشاكارما في كيرالا الهند',
          'العلاج الطبيعي وإعادة التأهيل في كيرالا',
          'مستشفى أيورفيدا في كيرالا للإمارات والسعودية وعمان وقطر والكويت',
        ],
        h1: 'مستشفى الأيورفيدا والبانشاكارما وإعادة التأهيل الشامل في كيرالا، الهند',
        subtitle:
          'وجهة موثوقة للمرضى من الإمارات والسعودية وعُمان وقطر والكويت والبحرين والهند — على بُعد دقائق من مطار كاليكوت الدولي.',
        intro:
          'تُعد ولاية كيرالا الوجهة العالمية الأولى لطب الأيورفيدا الأصيل. في مركز خير الدولي بشمال كيرالا (كوندوتي، مالابورام)، نرحب بالمرضى العرب والدوليين في ملاذ استشفائي هادئ يجمع بين أيورفيدا كوتاكال الأصيلة والعلاج الطبيعي الحديث وإعادة التأهيل العصبي وعلاج النطق مع إقامة فندقية طبية مريحة.',
        overviewHeading: 'رحلة علاجية هادئة وميسّرة في كيرالا للمرضى من الخليج والعالم',
        paragraphs: [
          'لأن راحة المريض تبدأ منذ لحظة وصول الطائرة، يقع مركز خير الدولي على بُعد 5 إلى 10 دقائق فقط من مطار كاليكوت الدولي (CCJ) الذي يستقبل رحلات مباشرة يومياً من دبي وأبوظبي والشارقة والرياض وجدة والدمام ومسقط والدوحة والكويت والبحرين — دون الحاجة لرحلات برية طويلة ومرهقة.',
          'يتولى مكتب المرضى الدوليين لدينا تنسيق مراجعة التقارير الطبية قبل السفر، والاستقبال من المطار، وتوفير الدعم باللغة العربية والإنجليزية والهندية، وتجهيز غرف خاصة واسعة وهادئة لبرامج الإقامة لمدة 7 أو 14 أو 21 يوماً.',
        ],
        highlightsHeading: 'خدمات مصممة خصيصاً للمرضى العرب والدوليين في كيرالا',
        highlights: [
          'موقع مثالي على بُعد 5–10 دقائق فقط من مطار كاليكوت الدولي (CCJ) مع استقبال مباشر',
          'تقييم مجاني للتقارير الطبية وتخطيط الإقامة قبل السفر عبر واتساب (+91 89215 46584)',
          'غرف إقامة خاصة عالية الجودة وهادئة ومناسبة للمريض ومرافقيه من العائلة',
          'رعاية متكاملة: الأيورفيدا والبانشاكارما، العلاج الطبيعي، التأهيل العصبي، علاج النطق، واليوغا',
          'فريق تنسيق يتحدث العربية والإنجليزية والهندية طوال فترة الإقامة والمتابعة',
        ],
        distances: [
          {
            label: 'رحلات مباشرة',
            value: 'مطار كاليكوت CCJ',
            detail: 'رحلات مباشرة من دول الخليج، على بُعد 5–10 دقائق من المركز',
          },
          {
            label: 'مكتب المرضى العرب',
            value: 'AR · EN · HI',
            detail: 'تنسيق كامل باللغة العربية من الاستشارة حتى المغادرة',
          },
          {
            label: 'برامج الإقامة',
            value: '7 / 14 / 21 يوماً',
            detail: 'خطط علاجية مخصصة للأيورفيدا وإعادة التأهيل الطبي',
          },
        ],
        departmentsHeading: 'أقسامنا الطبية الستة في كيرالا',
        departmentsIntro:
          'رعاية طبية شاملة مصممة وفق حالتك الصحية وأهداف التعافي ومدة الإقامة.',
        faqHeading: 'الأسئلة الشائعة — العلاج في كيرالا للمرضى الدوليين',
        faqs: [
          {
            question: 'ما هو أقرب مطار لمركز خير الدولي في كيرالا؟',
            answer:
              'أقرب مطار هو مطار كاليكوت الدولي (CCJ) في كيرالا، ويبعد 5 إلى 10 دقائق فقط عن المركز. تتوفر رحلات مباشرة إليه من معظم مدن الخليج، ويوفر المركز خدمة الاستقبال والتوصيل.',
          },
          {
            question: 'هل يتوفر تواصل ودعم باللغة العربية للمرضى القادمين من الخليج؟',
            answer:
              'نعم، يتوفر لدينا تنسيق كامل باللغة العربية والإنجليزية والهندية لمساعدتك قبل السفر وأثناء الجلسات الطبية وحتى بعد العودة.',
          },
          {
            question: 'ماذا تشمل برامج الإقامة العلاجية في كيرالا؟',
            answer:
              'تشمل عادةً استشارات يومية مع الأطباء، جلسات الأيورفيدا أو العلاج الطبيعي المخصصة، إقامة في غرفة خاصة عالية الجودة، وإشرافاً غذائياً وطبياً مستمراً.',
          },
          {
            question: 'كيف أبدأ الترتيب للرحلة العلاجية إلى كيرالا؟',
            answer:
              'أرسل لنا رسالة عبر واتساب على +91 89215 46584 مع ملخص الحالة أو التقارير الطبية، وسيتواصل معك فريقنا لوضع خطة العلاج وحجز الغرفة وتنسيق الاستقبال من المطار.',
          },
        ],
        waPrefill:
          'مرحباً مركز خير الدولي، أرغب في الاستفسار عن برامج العلاج والإقامة للمرضى الدوليين في كيرالا.',
      },
    },
  },
};

export function getLocationConfig(slug: string): LocationPageConfig | null {
  if (!isValidLocationSlug(slug)) return null;
  return LOCATION_PAGES[slug];
}

export function getLocationsHubCopy(locale: AppLocale) {
  switch (locale) {
    case 'hi':
      return {
        badge: 'स्थान एवं पहुंच',
        metaTitle:
          'हमारे सेवा क्षेत्र — कोंडोट्टी, कालीकट (कोझिकोड), कोट्टाक्कल और केरल | खैर इंटरनेशनल',
        metaDescription:
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे के पास कोंडोट्टी में स्थित खैर इंटरनेशनल — कालीकट (कोझिकोड), कोट्टाक्कल, मलप्पुरम, केरल और अंतर्राष्ट्रीय रोगियों के लिए आयुर्वेद, फिजियोथेरेपी और पुनर्वास केंद्र।',
        h1: 'कोंडोट्टी, कालीकट, कोट्टाक्कल और संपूर्ण केरल में हमारी सेवाएं',
        intro:
          'कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से कुछ ही मिनटों की दूरी पर कोंडोट्टी (मलप्पुरम) में स्थित हमारा शांत अस्पताल केरल और विश्व भर के रोगियों को प्रामाणिक आयुर्वेद और आधुनिक पुनर्वास प्रदान करता है।',
        exploreLocation: 'विस्तार से जानें',
        airportBannerTitle: 'कालीकट अंतर्राष्ट्रीय हवाई अड्डे से मात्र 5–10 मिनट',
        airportBannerDesc:
          'निजी आवासीय कमरे, एयरपोर्ट पिकअप और हिंदी, अंग्रेज़ी व अरबी में व्यक्तिगत सहायता।',
        otherLocationsHeading: 'अन्य सेवा क्षेत्र देखें',
        locationsNavLabel: 'सेवा क्षेत्र',
      };
    case 'ar':
      return {
        badge: 'المواقع والوصول',
        metaTitle:
          'مواقع خدماتنا — كوندوتي، كاليكوت، كوتاكال وكيرالا | مركز خير الدولي',
        metaDescription:
          'مركز خير الدولي في كوندوتي بالقرب من مطار كاليكوت الدولي يخدم كاليكوت (كوزيكود)، كوتاكال، مالابورام، كيرالا والمرضى الدوليين في الأيورفيدا والعلاج الطبيعي وإعادة التأهيل.',
        h1: 'نخدم المرضى في كوندوتي وكاليكوت وكوتاكال وكيرالا والعالم',
        intro:
          'يقع مركزنا الهادئ في كوندوتي بمالابورام على بُعد دقائق من مطار كاليكوت الدولي (CCJ)، ليجمع بين أصالة أيورفيدا كوتاكال وأحدث بروتوكولات إعادة التأهيل الطبي.',
        exploreLocation: 'استكشف التفاصيل',
        airportBannerTitle: '5–10 دقائق فقط من مطار كاليكوت الدولي (CCJ)',
        airportBannerDesc:
          'غرف إقامة خاصة عالية الجودة، استقبال من المطار، وتنسيق طبي مباشر بالعربية والإنجليزية والهندية.',
        otherLocationsHeading: 'مواقع أخرى نخدمها',
        locationsNavLabel: 'المواقع',
      };
    default:
      return {
        badge: 'LOCATIONS & ACCESSIBILITY',
        metaTitle:
          'Locations We Serve — Kondotty, Calicut (Kozhikode), Kottakkal & Kerala | KHAIR International',
        metaDescription:
          'Discover KHAIR International in Kondotty near Calicut International Airport (CCJ) — serving Calicut (Kozhikode), Kottakkal, Malappuram, Kerala & international guests with Ayurveda, Physiotherapy, Speech Therapy & Holistic Rehabilitation.',
        h1: 'Serving Kondotty, Calicut, Kottakkal & All of Kerala',
        intro:
          'Positioned minutes from Calicut International Airport (CCJ) in Kondotty, Malappuram, KHAIR International unites classical Kottakkal Ayurveda with modern physiotherapy and neuro-rehabilitation for regional families and international guests.',
        exploreLocation: 'Explore Location Guide',
        airportBannerTitle: '5–10 Minutes from Calicut International Airport (CCJ)',
        airportBannerDesc:
          'High-quality private residential rooms, arranged airport pickup, and multilingual care coordination in English, Arabic, Hindi & Malayalam.',
        otherLocationsHeading: 'Explore Other Regions We Serve',
        locationsNavLabel: 'Locations',
      };
  }
}

export function getHomepageFaqs(locale: AppLocale): FaqItem[] {
  switch (locale) {
    case 'hi':
      return [
        {
          question: 'खैर इंटरनेशनल अस्पताल कहाँ स्थित है?',
          answer:
            'खैर इंटरनेशनल उत्तरी केरल के मलप्पुरम जिले के कोंडोट्टी में, कालीकट अंतर्राष्ट्रीय हवाई अड्डे (CCJ) से केवल 5–10 मिनट की दूरी पर स्थित है और कालीकट (कोझिकोड), कोट्टाक्कल और संपूर्ण केरल के रोगियों की सेवा करता है।',
        },
        {
          question: 'खैर इंटरनेशनल में कौन-कौन से प्रमुख चिकित्सा विभाग हैं?',
          answer:
            'हमारे यहाँ छह प्रमुख विभाग हैं: आयुर्वेद उपचार एवं पंचकर्म, फिजियोथेरेपी एवं न्यूरो-पुनर्वास, नेचुरोपैथी और योग, स्पीच थेरेपी, उन्नत एनो-रेक्टल क्लिनिक, और ऑक्यूपेशनल थेरेपी।',
        },
        {
          question: 'क्या अंतर्राष्ट्रीय और बाहर के मरीजों के लिए कमरे और एयरपोर्ट पिकअप उपलब्ध हैं?',
          answer:
            'हाँ, हम आवासीय स्वास्थ्य लाभ के लिए उच्च गुणवत्ता वाले निजी कमरे, कालीकट एयरपोर्ट से पिकअप और हिंदी, अंग्रेज़ी व अरबी में सहायता प्रदान करते हैं।',
        },
        {
          question: 'परामर्श के लिए खैर इंटरनेशनल से कैसे संपर्क करें?',
          answer:
            'आप हमारे कार्यालय नंबर +91 89215 46584 पर कॉल या व्हाट्सएप कर सकते हैं या वेबसाइट के माध्यम से ऑनलाइन अपॉइंटमेंट बुक कर सकते हैं।',
        },
      ];
    case 'ar':
      return [
        {
          question: 'أين يقع مركز خير الدولي في كيرالا؟',
          answer:
            'يقع مركز خير الدولي في كوندوتي بمحافظة مالابورام في ولاية كيرالا، على بُعد 5 إلى 10 دقائق فقط من مطار كاليكوت الدولي (CCJ)، ويخدم مرضى كوندوتي وكاليكوت وكوتاكال والمرضى الدوليين.',
        },
        {
          question: 'ما هي التخصصات الطبية المتاحة في مركز خير الدولي؟',
          answer:
            'نقدم ستة أقسام طبية متكاملة: الأيورفيدا والبانشاكارما، العلاج الطبيعي والتأهيل العصبي، الطب الطبيعي واليوغا، علاج النطق والتخاطب، عيادة الشرج والمستقيم المتقدمة، والعلاج الوظيفي.',
        },
        {
          question: 'هل تتوفر غرف إقامة عالية الجودة واستقبال من المطار للمرضى الدوليين؟',
          answer:
            'نعم، نوفر غرف إقامة خاصة هادئة وعالية الجودة، وخدمة الاستقبال من مطار كاليكوت الدولي، ودعماً كاملاً باللغة العربية والإنجليزية والهندية.',
        },
        {
          question: 'كيف يمكنني التواصل أو حجز موعد في مركز خير الدولي؟',
          answer:
            'يمكنك الاتصال أو مراسلتنا مباشرة عبر واتساب على الرقم الرسمي +91 89215 46584 أو الحجز إلكترونياً عبر موقعنا.',
        },
      ];
    default:
      return [
        {
          question: 'Where is KHAIR International located in Kerala?',
          answer:
            'KHAIR International is located in Kondotty, Malappuram, Kerala — just 5–10 minutes from Calicut International Airport (CCJ), serving patients from Kondotty, Calicut (Kozhikode), Kottakkal, across Kerala, and international destinations.',
        },
        {
          question: 'What clinical departments and therapies does KHAIR International offer?',
          answer:
            'We offer six integrated clinical departments: Ayurveda Treatments & Panchakarma, Physiotherapy & Neuro-Rehabilitation, Naturopathy & Yoga, Speech Therapy, Advanced Ano-Rectal Clinic, and Occupational Therapy.',
        },
        {
          question: 'Does KHAIR offer residential rooms and airport pickup for international patients?',
          answer:
            'Yes. We provide quiet, high-quality private recovery rooms, coordinated pickup from Calicut International Airport (CCJ), pre-arrival doctor consultations, and multilingual support in English, Arabic, Hindi, and Malayalam.',
        },
        {
          question: 'How do I book an appointment or enquire on WhatsApp?',
          answer:
            'Call or message our official office desk on WhatsApp at +91 89215 46584, email info@khairhealthcare.in, or book online through our consultation form.',
        },
      ];
  }
}
