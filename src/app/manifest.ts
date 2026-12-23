import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KHAIR International — Ayurveda, Physiotherapy & Rehabilitation Hospital',
    short_name: 'KHAIR Healthcare',
    description:
      'Authentic Kottakkal Ayurveda, Physiotherapy, Neuro-Rehabilitation, Speech Therapy, Naturopathy & Ano-Rectal Care in Kondotty near Calicut International Airport, Kerala.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#FAF7EF',
    theme_color: '#073D2C',
    icons: [
      {
        src: '/images/branding/khair-emblem.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/favicon.ico',
        sizes: '48x48',
        type: 'image/x-icon',
      },
    ],
  };
}
