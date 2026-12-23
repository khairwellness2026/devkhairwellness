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
  const googleVerification = (
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    '5-gx6QkMzq4Z6TFs_4g2G6BjKOBsOy6vzeX2sPwOhUU'
  ).trim();
  const defaultOgImage =
    'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png';

  const defaultTitle = `${siteName} — Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty, Calicut & Kerala`;
  const defaultDescription =
    'Premier Ayurveda, Physiotherapy, Neuro-Rehabilitation, Speech Therapy, Naturopathy & Ano-Rectal Hospital in Kondotty near Calicut International Airport (CCJ), serving Calicut (Kozhikode), Kottakkal, Malappuram, Kerala & international patients.';

  return {
    metadataBase: new URL(siteUrl),
    applicationName: siteName,
    category: 'healthcare',
    authors: [{ name: siteName, url: siteUrl }],
    creator: siteName,
    publisher: siteName,
    title: {
      default: defaultTitle,
      template: '%s',
    },
    description: defaultDescription,
    keywords: [
      'KHAIR International',
      'Ayurveda hospital Kondotty',
      'Ayurveda hospital near Calicut Airport',
      'Physiotherapy centre Kondotty',
      'Ayurveda hospital Calicut',
      'Rehabilitation hospital Kozhikode',
      'Kottakkal Ayurveda Kerala',
      'Neuro rehabilitation Malappuram',
      'Panchakarma treatment Kerala',
      'Speech therapy Kondotty Calicut',
      'Naturopathy and Yoga Kerala',
      'Ano rectal clinic Malappuram Kerala',
      'Medical tourism Ayurveda Kerala',
    ],
    verification: {
      google: googleVerification,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    icons: {
      icon: faviconUrl,
      apple: appleIconUrl,
    },
    openGraph: {
      type: 'website',
      siteName,
      title: defaultTitle,
      description: defaultDescription,
      images: [
        {
          url: defaultOgImage,
          width: 1200,
          height: 630,
          alt: `${siteName} — Kondotty, Calicut & Kerala`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description: defaultDescription,
      images: [defaultOgImage],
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
