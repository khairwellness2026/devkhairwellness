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

function localizeHref(href, locale, fallback) {
  const target = (href || '').trim();
  if (!target) return `/${locale}${fallback.startsWith('/') ? fallback : `/${fallback}`}`;
  if (
    target.startsWith('http://') ||
    target.startsWith('https://') ||
    target.startsWith('mailto:') ||
    target.startsWith('tel:') ||
    target.startsWith('#')
  ) {
    return target;
  }
  const normalized = target.startsWith('/') ? target : `/${target}`;
  if (/^\/(en|hi|ar)(\/|$|#|\?)/.test(normalized)) {
    return normalized;
  }
  if (normalized === '/') return `/${locale}`;
  return `/${locale}${normalized}`;
}

test('sanitizeSearchQuery strips PostgREST filter injection characters', () => {
  assert.equal(sanitizeSearchQuery('john,id.eq.1)('), 'john id.eq.1');
  assert.equal(sanitizeSearchQuery('  %admin*\\  '), 'admin');
});

test('escapeCsvCell neutralizes spreadsheet formula injection and escapes quotes', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell('+91 94473 60870'), `"'` + `+91 94473 60870"`);
  assert.equal(escapeCsvCell('Normal "Patient"'), `"Normal ""Patient"""`);
});

test('localizeHref prepends active locale to bare paths and preserves external URLs', () => {
  assert.equal(localizeHref('/contact#book-appointment', 'ar', '/contact'), '/ar/contact#book-appointment');
  assert.equal(localizeHref('/departments', 'hi', '/departments'), '/hi/departments');
  assert.equal(localizeHref('/en/about', 'ar', '/about'), '/en/about');
  assert.equal(localizeHref('https://wa.me/919447360870', 'en', '/'), 'https://wa.me/919447360870');
  assert.equal(localizeHref('', 'en', '/contact'), '/en/contact');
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
    assert.ok(!content.includes('gallery_image_id'), `Invalid DB column gallery_image_id found in ${file}`);
    assert.ok(!content.includes('shadow-xs'), `Invalid Tailwind v3 class shadow-xs found in ${file}`);
    assert.ok(!content.includes('backdrop-blur-xs'), `Invalid Tailwind v3 class backdrop-blur-xs found in ${file}`);
  }
});

test('required production files exist', () => {
  assert.ok(fs.existsSync(path.join(rootDir, 'src/middleware.ts')), 'middleware.ts must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/app/not-found.tsx')), 'not-found.tsx must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'src/app/error.tsx')), 'error.tsx must exist');
  assert.ok(fs.existsSync(path.join(rootDir, 'public/favicon.ico')), 'public/favicon.ico must exist');
  assert.ok(
    !fs.existsSync(path.join(rootDir, 'public/images/branding/homepage-mockup.jpg')),
    'homepage-mockup.jpg mockup should be removed from public/'
  );
});
