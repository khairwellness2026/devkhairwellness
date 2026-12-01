'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-khair-warmIvory/60 px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-khair-softBeige shadow-xl text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold text-khair-deepForest">
            Something went wrong
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            We encountered a temporary issue loading this page. Please try again or return to the homepage.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/en"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-full border border-khair-gold/40 transition-colors"
          >
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
