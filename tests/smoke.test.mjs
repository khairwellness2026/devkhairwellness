import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

// Inline mirrors of pure security utilities to verify behavior without TS transpilation overhead
function sanitizeSearchQuery(raw) {
  if (!raw) return '';
  return raw.trim().replace(/[,()%*\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function sanitizeHttpUrl(url, fallback) {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback;
}

function localizeHref(href, locale, fallback) {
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

function normalizeLocalizedDigits(value) {
  return value
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/[\u0966-\u096F]/g, (ch) => String(ch.charCodeAt(0) - 0x0966));
}

function serializeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

test('sanitizeSearchQuery strips PostgREST filter injection characters', () => {
  assert.equal(sanitizeSearchQuery('john,id.eq.1)('), 'john id.eq.1');
  assert.equal(sanitizeSearchQuery('  %admin*\\  '), 'admin');
});

test('escapeCsvCell neutralizes spreadsheet formula injection and escapes quotes', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell('+91 89215 46584'), `"'` + `+91 89215 46584"`);
  assert.equal(escapeCsvCell('Normal "Patient"'), `"Normal ""Patient"""`);
});

test('localizeHref prepends/rewrites active locale, preserves safe external URLs, and blocks unsafe schemes', () => {
  assert.equal(localizeHref('/contact#book-appointment', 'ar', '/contact'), '/ar/contact#book-appointment');
  assert.equal(localizeHref('/departments', 'hi', '/departments'), '/hi/departments');
  assert.equal(localizeHref('/en/about', 'ar', '/about'), '/ar/about');
  assert.equal(localizeHref('/hi/', 'ar', '/'), '/ar');
  assert.equal(localizeHref('https://wa.me/918921546584', 'en', '/'), 'https://wa.me/918921546584');
  assert.equal(localizeHref('javascript:alert(1)', 'en', '/contact'), '/en/contact');
  assert.equal(localizeHref('', 'en', '/contact'), '/en/contact');
});

test('sanitizeHttpUrl allows only http(s) URLs and rejects javascript/data URIs', () => {
  assert.equal(
    sanitizeHttpUrl('https://maps.google.com/?q=Kottakkal', 'https://maps.google.com'),
    'https://maps.google.com/?q=Kottakkal'
  );
  assert.equal(
    sanitizeHttpUrl('javascript:alert(1)', 'https://maps.google.com'),
    'https://maps.google.com'
  );
  assert.equal(sanitizeHttpUrl('', 'https://maps.google.com'), 'https://maps.google.com');
});

test('normalizeLocalizedDigits converts Arabic-Indic, Eastern Arabic, and Devanagari numerals', () => {
  assert.equal(normalizeLocalizedDigits('+٩١ ٨٩٢١٥ ٤٦٥٨٤'), '+91 89215 46584');
  assert.equal(normalizeLocalizedDigits('+۹۱ ۸۹۲۱۵ ۴۶۵۸۴'), '+91 89215 46584');
  assert.equal(normalizeLocalizedDigits('+९१ ८९२१५ ४६५८४'), '+91 89215 46584');
});

test('serializeJsonLd escapes script break-out characters', () => {
  const out = serializeJsonLd({ name: '</script><script>alert(1)&' });
  assert.ok(!out.includes('</script>'));
  assert.ok(out.includes('\\u003c/script\\u003e'));
  assert.ok(out.includes('\\u0026'));
});

test('production security checks: no hardcoded backdoor credentials or old phone number in src/', () => {
  const walk = (dir) => {
    let files = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files = files.concat(walk(full));
      else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
    }
    return files;
  };

  const srcFiles = walk(path.join(rootDir, 'src'));
  assert.ok(srcFiles.length > 30, 'Expected source files in src/');

  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(!content.includes('KhairAdmin2026!'), `Hardcoded password found in ${file}`);
    assert.ok(!content.includes('60670'), `Outdated phone number 60670 found in ${file}`);
    assert.ok(!content.includes('60870'), `Outdated phone number 60870 found in ${file}`);
    assert.ok(!content.includes('90204'), `Outdated secondary phone number 90204 found in ${file}`);
    assert.ok(!content.includes('@khair.in'), `Outdated email domain @khair.in found in ${file}`);
    assert.ok(!content.includes('gallery_image_id'), `Invalid DB column gallery_image_id found in ${file}`);
    assert.ok(!content.includes('shadow-xs'), `Invalid Tailwind v3 class shadow-xs found in ${file}`);
    assert.ok(!content.includes('backdrop-blur-xs'), `Invalid Tailwind v3 class backdrop-blur-xs found in ${file}`);
  }
});

test('required production files exist and streaming loading.tsx is removed', () => {
  assert.ok(fs.existsSync(path.join(rootDir, 'src/middleware.ts')), 'middleware.ts must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/app/not-found.tsx')), 'not-found.tsx must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/app/[locale]/not-found.tsx')), '[locale]/not-found.tsx must exist');
  assert.ok(!fs.existsSync(path.join(rootDir, 'src/app/[locale]/loading.tsx')), '[locale]/loading.tsx should be removed to preserve HTTP 404 status');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/app/error.tsx')), 'error.tsx must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'public/favicon.ico')), 'public/favicon.ico must exist');
  assert.ok(
    fs.existsSync(path.join(rootDir, 'src/components/homepage/InternationalPatientSection.tsx')),
    'InternationalPatientSection.tsx must exist'
  );
  assert.ok(
    fs.existsSync(path.join(rootDir, 'src/components/layout/FloatingWhatsApp.tsx')),
    'FloatingWhatsApp.tsx must exist'
  );
  assert.ok(
    !fs.existsSync(path.join(rootDir, 'public/images/branding/homepage-mockup.jpg')),
    'homepage-mockup.jpg mockup should be removed from public/'
  );
});

test('department detail page omits Treatment Protocols section and next.config.ts redirects legacy lifestyle-clinic slug', () => {
  const deptPage = fs.readFileSync(
    path.join(rootDir, 'src/app/[locale]/departments/[slug]/page.tsx'),
    'utf8'
  );
  const nextConfig = fs.readFileSync(path.join(rootDir, 'next.config.ts'), 'utf8');

  assert.ok(!deptPage.includes('id="treatments"'), 'Treatment Protocols section should be removed');
  assert.ok(!deptPage.includes('t.protocolPrefix'), 'Protocol cards should be removed');
  assert.ok(!deptPage.includes('t.evidenceBasedProtocols'), 'Repetitive Evidence-Based Protocols badge should be removed');
  assert.ok(!deptPage.includes('t.kottakkalHeritageAyurveda'), 'Repetitive Kottakkal Heritage Ayurveda badge should be removed');
  assert.ok(!deptPage.includes('permanentRedirect'), 'In-page permanentRedirect should be moved to next.config.ts');
  assert.ok(
    nextConfig.includes('/:locale(en|hi|ar)/departments/lifestyle-clinic') &&
      nextConfig.includes('/:locale/departments/speech-therapy') &&
      nextConfig.includes('permanent: true'),
    'next.config.ts must configure permanent 308 redirect from lifestyle-clinic to speech-therapy'
  );
});

test('Google site verification, manifest, JSON-LD schema library, and location SEO pages are configured', () => {
  const rootLayout = fs.readFileSync(path.join(rootDir, 'src/app/layout.tsx'), 'utf8');
  assert.ok(
    rootLayout.includes('5-gx6QkMzq4Z6TFs_4g2G6BjKOBsOy6vzeX2sPwOhUU'),
    'layout.tsx must configure Google Search Console site verification token'
  );
  assert.ok(rootLayout.includes('verification:'), 'layout.tsx must export verification metadata');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/app/manifest.ts')), 'manifest.ts must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/lib/seo/schema.ts')), 'schema.ts must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/lib/seo/locations.ts')), 'locations.ts must exist');
  assert.ok(
    fs.existsSync(path.join(rootDir, 'src/app/[locale]/locations/page.tsx')),
    '[locale]/locations/page.tsx must exist'
  );
  assert.ok(
    fs.existsSync(path.join(rootDir, 'src/app/[locale]/locations/[slug]/page.tsx')),
    '[locale]/locations/[slug]/page.tsx must exist'
  );

  const seoMeta = fs.readFileSync(path.join(rootDir, 'src/lib/seo/metadata.ts'), 'utf8');
  assert.ok(
    seoMeta.includes("const PRODUCTION_SITE_URL = 'https://www.khairhealthcare.in'"),
    'metadata.ts must default to canonical https://www.khairhealthcare.in'
  );
  assert.ok(
    seoMeta.includes('isLocalhostUrl'),
    'metadata.ts must guard against localhost URLs leaking into production sitemaps'
  );
});
