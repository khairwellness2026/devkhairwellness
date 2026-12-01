import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-khair-warmIvory/60 px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-khair-softBeige shadow-xl text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-khair-warmIvory border border-khair-gold/40 text-khair-deepForest flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7 text-khair-goldDark" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-khair-botanical">
            ERROR 404
          </p>
          <h1 className="font-serif text-3xl font-bold text-khair-deepForest">Page Not Found</h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            The page you are looking for may have been moved or is no longer available.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/en"
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-md transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </Link>
          <Link
            href="/en/contact"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-full border border-khair-gold/40 transition-colors"
          >
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
