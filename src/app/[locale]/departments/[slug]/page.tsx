import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getDepartmentBySlug, getDepartments, getSiteSettings } from '@/services/contentService';
import AppointmentForm from '@/components/forms/AppointmentForm';
import {
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Leaf,
  Activity,
  Heart,
  Stethoscope,
  HandHelping,
  Sparkles,
  Shield,
  Award,
  Phone,
  Calendar,
  Clock,
  MapPin,
  Check,
} from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const dept = await getDepartmentBySlug(slug, appLocale);
  if (!dept) return { title: 'Department Not Found | KHAIR International' };

  return buildPageMetadata({
    locale: appLocale,
    routePath: `/departments/${slug}`,
    fallbackTitle: dept.meta_title || `${dept.name} | KHAIR International`,
    fallbackDescription: dept.meta_description || dept.short_description,
    fallbackImage: dept.hero_banner_url || dept.featured_image,
  });
}

function DeptIcon({ slug }: { slug: string }) {
  const cls = 'w-6 h-6';
  switch (slug) {
    case 'ayurveda-treatments':
      return <Leaf className={cls} />;
    case 'physiotherapy-rehabilitation':
      return <Activity className={cls} />;
    case 'lifestyle-clinic':
      return <Heart className={cls} />;
    case 'advanced-ano-rectal-clinic':
      return <Stethoscope className={cls} />;
    case 'occupational-therapy':
      return <HandHelping className={cls} />;
    default:
      return <Leaf className={cls} />;
  }
}

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const [dept, allDepts, settings] = await Promise.all([
    getDepartmentBySlug(slug, appLocale),
    getDepartments(appLocale),
    getSiteSettings(),
  ]);

  if (!dept) notFound();

  const related = allDepts.filter((d) => d.slug !== slug).slice(0, 3);
  const phonePrimary = settings?.phone_primary || '+91 94473 60870';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const address = settings?.address_line || 'Kondotty / Kottakkal, Malappuram, Kerala, India';

  return (
    <div className="bg-white min-h-screen">
      {/* 1. Clinical Hero Banner */}
      <section
        className={`relative w-full overflow-hidden text-white py-16 sm:py-24 border-b border-khair-gold/30 ${
          dept.hero_banner_url || dept.hero_mobile_banner_url
            ? 'bg-[#03231A]'
            : 'bg-gradient-to-br from-[#03231A] via-[#073D2C] to-[#0A4B37]'
        }`}
      >
        {dept.hero_banner_url || dept.hero_mobile_banner_url ? (
          <>
            {dept.hero_banner_url ? (
              <img
                src={dept.hero_banner_url}
                alt={dept.name}
                className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              />
            ) : null}

            {dept.hero_mobile_banner_url || dept.hero_banner_url ? (
              <img
                src={dept.hero_mobile_banner_url || dept.hero_banner_url}
                alt={dept.name}
                className="block sm:hidden absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              />
            ) : null}

            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-black/15 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-khair-gold/20 via-transparent to-transparent pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-khair-botanical/25 blur-3xl pointer-events-none" />
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-khair-gold/15 blur-3xl pointer-events-none" />
          </>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/15 text-white/75 text-xs font-medium mb-6">
            <Link href={`/${appLocale}`} className="hover:text-white transition-colors">
              {t.home}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 rtl:rotate-180" />
            <Link href={`/${appLocale}/departments`} className="hover:text-white transition-colors">
              {t.departments}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 rtl:rotate-180" />
            <span className="text-khair-goldLight font-semibold">{dept.name}</span>
          </nav>

          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-khair-gold animate-pulse" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-goldLight">
                {t.clinicalSpecialtyBadge}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white tracking-tight leading-[1.12] drop-shadow-md">
              {dept.name}
            </h1>

            <p className="text-base sm:text-lg text-white/90 leading-relaxed font-normal max-w-2xl drop-shadow-sm">
              {dept.short_description}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs text-white">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/30 border border-white/20 backdrop-blur-md shadow-sm">
                <Shield className="w-3.5 h-3.5 text-khair-gold" />
                {t.evidenceBasedProtocols}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/30 border border-white/20 backdrop-blur-md shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-khair-gold" />
                {t.kottakkalHeritageAyurveda}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/30 border border-white/20 backdrop-blur-md shadow-sm">
                <Award className="w-3.5 h-3.5 text-khair-gold" />
                {t.certifiedSpecialists}
              </span>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#book-consultation"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 text-xs sm:text-sm font-bold text-khair-deepForest bg-gradient-to-r from-khair-gold via-khair-goldLight to-khair-gold hover:opacity-95 rounded-full shadow-lg shadow-black/20 transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{t.bookConsultation}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
              <a
                href="#treatments"
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/30 rounded-full transition-all backdrop-blur-md cursor-pointer"
              >
                <span>{t.exploreTherapies}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Department Overview */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {dept.featured_image ? (
              <div className="lg:col-span-6">
                <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-khair-gold/30 shadow-[0_12px_36px_-10px_rgba(7,61,44,0.12)] bg-[#FAF7EF] p-2.5 sm:p-3 transition-all">
                  <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-white/80">
                    <img
                      src={dept.featured_image}
                      alt={`${dept.name} - KHAIR Clinical Care`}
                      className="w-full h-auto object-contain block rounded-xl sm:rounded-2xl"
                    />
                  </div>
                  <div className="px-3 pt-3 pb-1 flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-khair-botanical/10 text-khair-botanical flex items-center justify-center flex-shrink-0">
                        <DeptIcon slug={dept.slug} />
                      </div>
                      <span className="font-semibold text-khair-deepForest">{dept.name}</span>
                    </div>
                    <span className="text-[11px] text-khair-goldDark font-medium">
                      {t.centreOfExcellence}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className={dept.featured_image ? 'lg:col-span-6 space-y-6' : 'lg:col-span-10 lg:mx-auto space-y-6'}>
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-6 h-[2px] bg-khair-gold" />
                  <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                    {t.clinicalCareOverview}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-khair-deepForest leading-tight">
                  {t.holisticPhilosophyHeading}
                </h2>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-[#FBF9F3] border-l-4 rtl:border-l-0 rtl:border-r-4 border-khair-gold shadow-sm">
                <p className="font-serif text-sm sm:text-base text-khair-deepForest leading-relaxed italic">
                  &ldquo;{dept.short_description}&rdquo;
                </p>
              </div>

              {dept.full_description && (
                <div className="text-gray-700 leading-relaxed text-sm sm:text-[15px] space-y-4">
                  <p className="whitespace-pre-line leading-7 text-gray-700">{dept.full_description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  t.evidenceBasedProtocols,
                  t.kottakkalHeritageAyurveda,
                  t.certifiedSpecialists,
                  t.centreOfExcellence,
                ].map((highlight, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 text-xs font-semibold text-khair-deepForest"
                  >
                    <div className="w-5 h-5 rounded-full bg-khair-botanical/15 text-khair-botanical flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </div>
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Specialised Treatment Protocols */}
      {dept.treatments && dept.treatments.length > 0 && (
        <section id="treatments" className="py-16 sm:py-24 bg-[#FAF7EF] border-y border-khair-gold/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center justify-center gap-2.5">
                <span className="w-6 h-[1.5px] bg-khair-gold" />
                <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-goldDark">
                  {t.treatmentProtocolsBadge}
                </span>
                <span className="w-6 h-[1.5px] bg-khair-gold" />
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-khair-deepForest">
                {t.treatmentsOffered}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{t.treatmentsIntro}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {dept.treatments.map((treatment, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-5 sm:p-6 border border-khair-softBeige/90 hover:border-khair-gold/60 shadow-sm hover:shadow-lg transition-all duration-300 flex items-start gap-4 group cursor-default"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0 group-hover:bg-khair-deepForest group-hover:text-white transition-colors duration-300 shadow-sm">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <span className="text-[10px] font-mono font-bold text-khair-goldDark uppercase tracking-wider block">
                      {t.protocolPrefix} #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-snug">
                      {treatment}
                    </h3>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-khair-gold/30 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left rtl:sm:text-right">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-khair-goldDark flex-shrink-0 hidden sm:block" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-khair-deepForest">
                    {t.individualizedPlansTitle}
                  </p>
                  <p className="text-[11px] text-gray-500">{t.individualizedPlansDesc}</p>
                </div>
              </div>
              <a
                href="#book-consultation"
                className="px-5 py-2.5 text-xs font-bold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-full border border-khair-gold/50 shadow-sm transition-colors flex-shrink-0"
              >
                {t.inquireAboutTherapy}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 4. Consultation Booking */}
      <section
        id="book-consultation"
        className="py-16 sm:py-24 bg-[#05261C] text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-khair-gold/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-khair-botanical/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-khair-gold/40 text-[10px] font-bold tracking-[0.2em] uppercase text-khair-goldLight">
                  <Calendar className="w-3 h-3 text-khair-gold" />
                  <span>{t.consultationIntake}</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                  {t.scheduleWithTeam} — {dept.name}
                </h2>
                <p className="text-sm text-white/80 leading-relaxed">{t.scheduleIntakeDesc}</p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <Clock className="w-5 h-5 text-khair-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white text-sm">{t.sameDayConfirmTitle}</p>
                    <p className="text-white/70 text-xs mt-0.5">{t.sameDayConfirmDesc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <Phone className="w-5 h-5 text-khair-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white text-sm">{t.directGuidanceTitle}</p>
                    <p className="text-white/70 text-xs mt-0.5">
                      {t.directGuidancePrefix}{' '}
                      <a
                        href={`tel:${cleanPhone}`}
                        dir="ltr"
                        className="text-khair-goldLight font-bold underline"
                      >
                        {phonePrimary}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <MapPin className="w-5 h-5 text-khair-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white text-sm">
                      {settings?.site_name || 'KHAIR International'}
                    </p>
                    <p className="text-white/70 text-xs mt-0.5">{address}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="shadow-2xl rounded-3xl overflow-hidden border border-khair-gold/40">
                <AppointmentForm
                  locale={appLocale}
                  departments={allDepts}
                  defaultDepartmentId={dept.id}
                  defaultDepartmentSlug={dept.slug}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Explore Other Departments */}
      {related.length > 0 && (
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  {t.comprehensiveWellbeing}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-khair-deepForest mt-1">
                  {t.relatedDepartments}
                </h3>
              </div>
              <Link
                href={`/${appLocale}/departments`}
                className="text-xs font-bold text-khair-goldDark hover:underline inline-flex items-center gap-1 flex-shrink-0"
              >
                <span>{t.viewAllDepartments}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <div className="flex sm:grid sm:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-none">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/${appLocale}/departments/${rel.slug}`}
                  className="group flex-shrink-0 w-[260px] xs:w-[280px] sm:w-auto snap-start flex flex-col justify-between p-6 rounded-2xl bg-[#FAF7EF] border border-khair-softBeige/90 hover:border-khair-gold/70 shadow-sm hover:shadow-xl transition-all duration-300"
                >
                  <div className="space-y-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-khair-gold/40 flex items-center justify-center text-khair-botanical shadow-sm group-hover:bg-khair-deepForest group-hover:text-white transition-colors duration-300">
                      <DeptIcon slug={rel.slug} />
                    </div>
                    <div>
                      <h4 className="font-serif text-base font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-snug">
                        {rel.name}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1.5 leading-relaxed">
                        {rel.short_description}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-khair-goldDark flex items-center gap-1 mt-5 pt-3.5 border-t border-khair-softBeige/60">
                    <span>{t.exploreDepartment}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform rtl:rotate-180" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
