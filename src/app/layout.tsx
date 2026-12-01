import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter, Amiri } from 'next/font/google';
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'KHAIR International — Ayurveda, Physiotherapy & Holistic Wellbeing',
    template: '%s',
  },
  description:
    'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala. Time-honoured Kottakkal heritage meets evidence-based modern rehabilitation.',
  icons: {
    icon: '/favicon.ico',
    apple: '/images/branding/khair-emblem.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'KHAIR International',
    title: 'KHAIR International — Ayurveda, Physiotherapy & Holistic Wellbeing',
    description:
      'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala.',
    images: [{ url: '/images/hero/hero-ayurveda-still-life.jpg', width: 1200, height: 630, alt: 'KHAIR International' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KHAIR International — Ayurveda, Physiotherapy & Holistic Wellbeing',
    description:
      'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala.',
    images: ['/images/hero/hero-ayurveda-still-life.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${inter.variable} ${amiri.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased bg-white text-khair-charcoal selection:bg-khair-gold/20 selection:text-khair-deepForest min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
