import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

interface StaticDossierMeta {
  id: string;
  slug: string;
  title: string;
  year: number;
  paper: string;
  theme: string;
  themeSlug: string;
  tags?: string[];
  seoDescription: string;
  publishedAt?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStaticHtml(
  template: string,
  meta: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogType?: 'website' | 'article';
    jsonLd?: Record<string, unknown>;
  },
): string {
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeUrl = escapeHtml(meta.canonicalUrl);
  const ogType = meta.ogType ?? 'website';

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:type" content="${ogType}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );

  const headInjections = [
    `<link rel="canonical" href="${safeUrl}" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
  ];
  if (meta.jsonLd) {
    headInjections.push(
      `<script id="civils-dossier-jsonld" type="application/ld+json">${JSON.stringify(
        meta.jsonLd,
      )}</script>`,
    );
  }

  return html.replace('</head>', `    ${headInjections.join('\n    ')}\n  </head>`);
}

function writeRouteHtml(
  distDir: string,
  routePath: string,
  htmlContent: string,
): void {
  const cleanRoute = routePath.replace(/^\/+/, '');
  const targetDir = cleanRoute ? path.join(distDir, cleanRoute) : distDir;
  fs.mkdirSync(targetDir, {recursive: true});
  fs.writeFileSync(path.join(targetDir, 'index.html'), htmlContent, 'utf-8');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Emits route-specific static HTML (OpenGraph + canonical + JSON-LD) and sitemap.xml
      // so crawlers and Telegram/WhatsApp link previews work without client-side JS execution.
      {
        name: 'generate-static-seo',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const indexPath = path.join(distDir, 'index.html');
          const essaysDir = path.resolve(__dirname, 'src/content/essays');
          if (!fs.existsSync(indexPath) || !fs.existsSync(essaysDir)) {
            return;
          }

          const template = fs.readFileSync(indexPath, 'utf-8');
          const rawAppUrl = process.env.APP_URL?.trim();
          const siteUrl =
            rawAppUrl && rawAppUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(rawAppUrl)
              ? rawAppUrl.replace(/\/+$/, '')
              : 'https://civilsdossier.pages.dev';

          const dossiers: StaticDossierMeta[] = fs
            .readdirSync(essaysDir)
            .filter((f) => f.endsWith('.json'))
            .map((f) =>
              JSON.parse(
                fs.readFileSync(path.join(essaysDir, f), 'utf-8'),
              ) as StaticDossierMeta,
            )
            .filter((d) => Boolean(d.slug && d.title));

          const sitemapUrls: Array<{loc: string; lastmod?: string}> = [
            {loc: `${siteUrl}/`},
            {loc: `${siteUrl}/themes`},
            {loc: `${siteUrl}/anchors`},
            {loc: `${siteUrl}/about`},
          ];

          // Static top-level route HTML pages
          const topRoutes = [
            {
              route: '/themes',
              title: 'UPSC PYQ Theme Clusters – Civils Dossier',
              description:
                'High-ROI UPSC Civil Services Mains and Essay theme clusters with repeat frequencies and quick revision summaries.',
            },
            {
              route: '/anchors',
              title:
                'Constitutional Articles & Supreme Court Cases Index – Civils Dossier',
              description:
                'Browse every Constitutional Article, landmark Supreme Court judgment, and Committee Report indexed across UPSC CSE Mains & Essay PYQ dossiers.',
            },
            {
              route: '/about',
              title: 'About & Answer-Writing Approach – Civils Dossier',
              description:
                'How Civils Dossier structures UPSC CSE Mains & Essay Previous Year Questions into high-yield, source-verified revision sheets.',
            },
          ];

          for (const page of topRoutes) {
            writeRouteHtml(
              distDir,
              page.route,
              buildStaticHtml(template, {
                title: page.title,
                description: page.description,
                canonicalUrl: `${siteUrl}${page.route}`,
                ogType: 'website',
              }),
            );
          }

          // Theme Master static HTML pages
          const themesMap = new Map<string, {theme: string; count: number}>();
          for (const d of dossiers) {
            const existing = themesMap.get(d.themeSlug);
            themesMap.set(d.themeSlug, {
              theme: d.theme,
              count: (existing?.count ?? 0) + 1,
            });
          }

          for (const [themeSlug, info] of themesMap.entries()) {
            const route = `/themes/${themeSlug}`;
            sitemapUrls.push({loc: `${siteUrl}${route}`});
            writeRouteHtml(
              distDir,
              route,
              buildStaticHtml(template, {
                title: `${info.theme} – UPSC PYQ Theme Master | Civils Dossier`,
                description: `Chronological UPSC CSE Mains & Essay PYQ dossiers and revision briefs under ${info.theme} (${info.count} indexed).`,
                canonicalUrl: `${siteUrl}${route}`,
                ogType: 'website',
              }),
            );
          }

          // Individual Dossier static HTML pages
          for (const d of dossiers) {
            const route = `/pyq/${d.slug}`;
            const canonicalUrl = `${siteUrl}${route}`;
            sitemapUrls.push({
              loc: canonicalUrl,
              lastmod: d.publishedAt,
            });

            writeRouteHtml(
              distDir,
              route,
              buildStaticHtml(template, {
                title: `${d.title} (${d.paper} ${d.year}) – Civils Dossier`,
                description: d.seoDescription,
                canonicalUrl,
                ogType: 'article',
                jsonLd: {
                  '@context': 'https://schema.org',
                  '@type': 'Article',
                  headline: d.title,
                  description: d.seoDescription,
                  datePublished: d.publishedAt,
                  url: canonicalUrl,
                  author: {
                    '@type': 'Organization',
                    name: 'Civils Dossier Editorial Desk',
                  },
                  publisher: {
                    '@type': 'Organization',
                    name: 'Civils Dossier',
                  },
                  keywords: (d.tags ?? []).join(', '),
                },
              }),
            );
          }

          const sitemapXml =
            `<?xml version="1.0" encoding="UTF-8"?>\n` +
            `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
            sitemapUrls
              .map(
                (entry) =>
                  `  <url>\n    <loc>${escapeHtml(entry.loc)}</loc>${
                    entry.lastmod
                      ? `\n    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>`
                      : ''
                  }\n  </url>`,
              )
              .join('\n') +
            `\n</urlset>\n`;

          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
