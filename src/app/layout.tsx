import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter, Amiri, Noto_Sans_Devanagari } from 'next/font/google';
import { getSiteSettings } from '@/services/contentService';
import { getSiteUrl } from '@/lib/seo/metadata';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  adjustFontFallback: false,
});

// Inter is a variable font on Google Fonts — omit explicit static weight array
// so next/font downloads standard .woff2 variable font assets cleanly.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: false,
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-amiri',
  display: 'swap',
  adjustFontFallback: false,
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  variable: '--font-noto-devanagari',
  display: 'swap',
  adjustFontFallback: false,
});

function safeAssetUrl(raw: string | undefined | null, fallback: string): string {
  const val = (raw || '').trim();
  if (!val) return fallback;
  if (val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://')) {
    return val;
  }
  return fallback;
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const siteUrl = getSiteUrl();
  const siteName = settings?.site_name?.trim() || 'KHAIR International';
  const faviconUrl = safeAssetUrl(settings?.favicon_url, '/favicon.ico');
  const appleIconUrl = safeAssetUrl(settings?.emblem_url, '/images/branding/khair-emblem.png');

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${siteName} — Ayurveda, Physiotherapy & Holistic Wellbeing`,
      template: '%s',
    },
    description:
      'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala. Time-honoured Kottakkal heritage meets evidence-based modern rehabilitation.',
    icons: {
      icon: faviconUrl,
      apple: appleIconUrl,
    },
    openGraph: {
      type: 'website',
      siteName,
      title: `${siteName} — Ayurveda, Physiotherapy & Holistic Wellbeing`,
      description:
        'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala.',
      images: [
        {
          url: '/images/hero/hero-ayurveda-still-life.jpg',
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${siteName} — Ayurveda, Physiotherapy & Holistic Wellbeing`,
      description:
        'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala.',
      images: ['/images/hero/hero-ayurveda-still-life.jpg'],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable} ${amiri.variable} ${notoDevanagari.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-white text-khair-charcoal selection:bg-khair-gold/20 selection:text-khair-deepForest min-h-screen flex flex-col"
      >
        {children}
      </body>
    </html>
  );
}
