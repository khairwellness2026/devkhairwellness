import { NextRequest } from 'next/server';

interface RateLimitEntry {
  timestamps: number[];
}

const store = new Map<string, RateLimitEntry>();

/**
 * Sliding-window in-memory rate limiter.
 * Returns { allowed, remaining, retryAfterSeconds }.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  const entry = store.get(key) || { timestamps: [] };
  const recent = entry.timestamps.filter((t) => t > windowStart);

  if (recent.length >= limit) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });

  // Opportunistic cleanup to keep map bounded
  if (store.size > 5000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.every((t) => t <= windowStart)) {
        store.delete(k);
      }
    }
  }

  return { allowed: true, remaining: limit - recent.length, retryAfterSeconds: 0 };
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

/**
 * Sanitizes user-supplied search input before interpolation into PostgREST `.or()` filters.
 * Strips filter-syntax metacharacters to prevent filter injection.
 */
export function sanitizeSearchQuery(raw?: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/[,()%*\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

/**
 * Neutralizes spreadsheet formula injection (CSV Injection) and escapes RFC 4180 quotes.
 */
export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/**
 * Validates that an external URL uses http:// or https:// before rendering in an href.
 */
export function sanitizeHttpUrl(url: string | undefined | null, fallback: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Malformed URL
  }
  return fallback;
}

/**
 * Ensures internal navigation links use the active locale prefix (rewriting any
 * existing /en, /hi, or /ar prefix) while preserving safe external links and anchors.
 */
export function localizeHref(href: string | undefined | null, locale: string, fallback: string): string {
  const buildFallback = () => {
    const cleanFallback = fallback.startsWith('/') ? fallback : `/${fallback}`;
    return cleanFallback === '/' ? `/${locale}` : `/${locale}${cleanFallback}`;
  };

  const target = (href || '').trim();
  if (!target) return buildFallback();

  if (
    target.startsWith('http://') ||
    target.startsWith('https://') ||
    target.startsWith('mailto:') ||
    target.startsWith('tel:') ||
    target.startsWith('#')
  ) {
    return target;
  }

  // Block unsafe URI schemes like javascript:, data:, vbscript:
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
    return buildFallback();
  }

  const normalized = target.startsWith('/') ? target : `/${target}`;
  const localePrefixMatch = normalized.match(/^\/(en|hi|ar)(\/.*|$|#.*|\?.*)/);
  if (localePrefixMatch) {
    const rest = localePrefixMatch[2] || '';
    return `/${locale}${rest === '/' ? '' : rest}`;
  }
  if (normalized === '/') return `/${locale}`;
  return `/${locale}${normalized}`;
}
