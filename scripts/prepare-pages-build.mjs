import { readFile, writeFile, access } from "node:fs/promises";

const root = new URL("../dist/client/", import.meta.url);
const site = new URL(process.env.SITE_URL || "https://alisheykhzade.github.io/");
if (site.protocol !== "https:" || site.username || site.password || site.search || site.hash || site.pathname !== "/") {
  throw new Error("SITE_URL must be an HTTPS root URL without credentials, query or fragment.");
}
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let html = await readFile(new URL("index.html", root), "utf8");
const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
const description = html.match(/<meta name="description" content="([^"]+)"\s*\/>/)?.[1];
if (!title || !description || !html.includes('content="noindex, nofollow"')) {
  throw new Error("Expected the preview's title, description and indexing guard.");
}
const imagePath = "assets/work/operator-panel/poster.jpg";
await access(new URL(imagePath, root));
html = html.replace('content="noindex, nofollow"', 'content="index, follow"');
html = html.replace("</head>", `  <link rel="canonical" href="${escape(site.href)}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${escape(site.href)}" />
    <meta property="og:locale" content="fa_IR" />
    <meta property="og:image" content="${escape(new URL(imagePath, site).href)}" />
    <meta property="og:image:alt" content="نمونه طراحی پنل اپراتور" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${escape(new URL(imagePath, site).href)}" />
  </head>`);
await writeFile(new URL("index.html", root), html);
await writeFile(new URL(".nojekyll", root), "");
await writeFile(new URL("robots.txt", root), `User-agent: *\nAllow: /\nSitemap: ${site.href}sitemap.xml\n`);
await writeFile(new URL("sitemap.xml", root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(site.href)}</loc></url></urlset>\n`);
console.log(`Prepared GitHub Pages static site: ${site.href}`);
