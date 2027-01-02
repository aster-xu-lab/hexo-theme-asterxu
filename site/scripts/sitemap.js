/* global hexo */

'use strict';

function formatDate(value) {
  if (!value) return '';
  if (typeof value.format === 'function') return value.format('YYYY-MM-DD');
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

hexo.extend.generator.register('site_sitemap', function(locals) {
  const base = String(this.config.url || '').replace(/\/+$/, '') + '/';
  const entries = new Map();

  const add = (relPath, lastmod) => {
    const clean = String(relPath || '').replace(/^\/+/, '').replace(/index\.html$/, '');
    const loc = base + encodeURI(clean);
    const prev = entries.get(loc);
    if (!prev || (lastmod && (!prev.lastmod || lastmod > prev.lastmod))) {
      entries.set(loc, { loc, lastmod: lastmod || '' });
    }
  };

  const posts = locals.posts.sort('-date').toArray();
  const latestMod = posts.length ? formatDate(posts[0].updated || posts[0].date) : '';

  add('', latestMod);
  const archiveDir = String(this.config.archive_dir || 'archives').replace(/^\/+|\/+$/g, '');
  add(archiveDir + '/', latestMod);
  add('tags/', latestMod);
  add('categories/', latestMod);

  for (const post of posts) {
    add(post.path, formatDate(post.updated || post.date));
  }

  for (const page of locals.pages.toArray()) {
    const p = String(page.path || '').replace(/^\/+/, '');
    if (p === '404.html' || p === 'robots.txt' || p === 'sitemap.xml') continue;
    add(p, formatDate(page.updated || page.date));
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];
  for (const item of entries.values()) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(item.loc)}</loc>`);
    if (item.lastmod) lines.push(`    <lastmod>${item.lastmod}</lastmod>`);
    lines.push('  </url>');
  }
  lines.push('</urlset>');

  return {
    path: 'sitemap.xml',
    data: lines.join('\n') + '\n'
  };
});
