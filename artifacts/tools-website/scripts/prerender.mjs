// Prerender: generate static SEO HTML per keep route into dist/public.
// Preserves live behavior: GA4 G-6890H2SDJH + tool_calculate, Adsterra lazy slot
// (728x90/320x50/native, NO popunder), IndexNow key, robots/sitemap/llms/ads.txt.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TOOLS, HUBS, SITE } from "./seo-content.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist/public");
const shell = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const GA = `<!-- Google tag (gtag.js) GA4 G-6890H2SDJH -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-6890H2SDJH"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-6890H2SDJH');
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('button'):null;if(!b)return;var t=(b.textContent||'').trim();if(b.type==='submit'||/calculate|convert|generate/i.test(t)){gtag('event','tool_calculate',{page_path:location.pathname});}},true);</script>`;

const ADS = `<!-- Adsterra (website 6273844): lazy banner + native, no popunder/social/smartlink -->
<div id="uot-ad-slot" style="max-width:760px;margin:24px auto;padding:8px;text-align:center;min-height:106px"><div id="uot-ad-banner" style="min-height:90px"></div><div id="container-dd52782e200b12114dfc29b0a0dd53f7"></div></div>
<script defer>(function(){var loaded=false;function load(){if(loaded)return;loaded=true;var slot=document.getElementById('uot-ad-slot');if(!slot)return;var desktop=window.innerWidth>=768;var cfg=desktop?{key:'9f13eb74e3a4fb0c39089694024057e8',src:'https://bauval.org/22/9f13eb74e3a4fb0c39089694024057e8',height:90,width:728}:{key:'0cee25a0169af7e8f86eeb3505f88d27',src:'https://bauval.org/22/0cee25a0169af7e8f86eeb3505f88d27',height:50,width:320};var banner=document.getElementById('uot-ad-banner');banner.style.minHeight=cfg.height+'px';window.atOptions={key:cfg.key,format:'iframe',height:cfg.height,width:cfg.width,params:{}};var s=document.createElement('script');s.src=cfg.src;banner.appendChild(s);var n=document.createElement('script');n.async=true;n.setAttribute('data-cfasync','false');n.src='https://breathinggeoff.com/dd52782e200b12114dfc29b0a0dd53f7/invoke.js';slot.appendChild(n);setTimeout(function(){if(!banner.querySelector('iframe'))banner.style.minHeight='0';var c=document.getElementById('container-dd52782e200b12114dfc29b0a0dd53f7');if(c&&!c.children.length&&!banner.querySelector('iframe'))slot.style.minHeight='0';},6000);}var slot=document.getElementById('uot-ad-slot');if('IntersectionObserver' in window&&slot){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){io.disconnect();load();}});},{rootMargin:'400px 0px'});io.observe(slot);}else if('requestIdleCallback' in window){requestIdleCallback(load);}else{setTimeout(load,1500);}})();</script>`;

function related(tool, n = 5) {
  const same = TOOLS.filter((t) => t.path !== tool.path && t.catPath === tool.catPath);
  const rest = TOOLS.filter((t) => t.path !== tool.path && t.catPath !== tool.catPath);
  return [...same, ...rest].slice(0, n);
}

function page({ path, title, meta, h1, bodyHtml, schema, ads = true }) {
  const canonical = SITE + (path === "/" ? "" : path);
  let html = shell;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta)}" />`);
  const head = `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="canonical" href="${canonical}" />
<meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(meta)}" />
<meta property="og:type" content="website" /><meta property="og:site_name" content="US Online Tools" />
<meta property="og:locale" content="en_US" /><meta property="og:url" content="${canonical}" />
<meta property="og:image" content="${SITE}/opengraph.jpg" />
<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(meta)}" /><meta name="twitter:image" content="${SITE}/opengraph.jpg" />
<script>document.documentElement.classList.add("js-enabled");</script>
<style>.js-enabled .seo-prerender{display:none!important}</style>
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n")}
${GA}
</head>`;
  html = html.replace("</head>", head);
  html = html.replace('<div id="root"></div>', `<div id="root"><main class="seo-prerender"><h1>${esc(h1)}</h1>${bodyHtml}</main></div>\n<noscript>This tool works best with JavaScript enabled. The formula, example and FAQs above are available without it.</noscript>`);
  if (ads) html = html.replace("</body>", `${ADS}\n</body>`);
  const out = path === "/" ? join(dist, "index.html") : join(dist, path.replace(/^\//, ""), "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  return path;
}

const breadcrumb = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })),
});
const faqSchema = (faqs) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

const urls = [];
// Tools
for (const t of TOOLS) {
  const rel = related(t);
  const body = `<p>${esc(t.meta)}</p>
<section><h2>Formula</h2><p>${esc(t.formula)}</p></section>
<section><h2>Worked example</h2><p>${esc(t.example)}</p></section>
<section><h2>Assumptions</h2><p>${esc(t.assume)}</p></section>
<section><h2>Frequently asked questions</h2>${t.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<nav><h2>Related tools</h2><ul>${rel.map((r) => `<li><a href="${r.path}">${esc(r.name)}</a></li>`).join("")}<li><a href="${t.catPath}">${esc(t.cat)}</a></li></ul></nav>
<p>By US Online Tools. Last updated December 12, 2026. Free, no signup; inputs stay in your browser.</p>`;
  urls.push(page({
    path: t.path, title: t.title, meta: t.meta, h1: t.name, bodyHtml: body,
    schema: [
      { "@context": "https://schema.org", "@type": "WebApplication", name: t.name, url: SITE + t.path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: t.meta },
      faqSchema(t.faqs),
      breadcrumb([["Home", SITE], [t.cat, SITE + t.catPath], [t.name, SITE + t.path]]),
    ],
  }));
}
// Hubs
for (const h of HUBS) {
  const tools = TOOLS.filter((t) => t.catPath === h.path);
  const body = `<p>${esc(h.meta)}</p><ul>${tools.map((t) => `<li><a href="${t.path}">${esc(t.name)}</a> — ${esc(t.meta)}</li>`).join("")}</ul>
<p>Every tool listed here works today, runs in your browser, and includes its formula and a worked example. Last updated December 12, 2026.</p>`;
  urls.push(page({
    path: h.path, title: h.title, meta: h.meta, h1: h.name, bodyHtml: body,
    schema: [
      { "@context": "https://schema.org", "@type": "CollectionPage", name: h.name, url: SITE + h.path, description: h.meta },
      breadcrumb([["Home", SITE], [h.name, SITE + h.path]]),
    ],
  }));
}
// Home
{
  const body = `<p>US Online Tools is a free online tools hub: 30 free tools online — calculators, converters and generators that actually work, from concrete and mortgage to BMI, GPA, salary, percentage and JSON formatting. Online tools free to use with no signup; every tool runs in your browser with US units first, its formula and a worked example.</p><nav><h2>Browse free online tools by category</h2><ul>${HUBS.map((h) => `<li><a href="${h.path}">${esc(h.name)}</a></li>`).join("")}</ul></nav>
${HUBS.map((h) => `<section><h2><a href="${h.path}">${esc(h.name)}</a></h2><ul>${TOOLS.filter((t) => t.catPath === h.path).map((t) => `<li><a href="${t.path}">${esc(t.name)}</a></li>`).join("")}</ul></section>`).join("")}
<section><h2>Frequently asked questions</h2>
<details><summary>Are the tools really free?</summary><p>Yes. All 30 tools are free with no signup; pages carry a small number of ads to cover hosting.</p></details>
<details><summary>Do tools upload my data?</summary><p>No. Calculations run locally in your browser; inputs are not sent to our server.</p></details>
<details><summary>Why only 30 tools?</summary><p>We removed hundreds of placeholder pages in December 2026. Every tool listed now works, with its formula and a worked example.</p></details></section>`;
  urls.unshift(page({
    path: "/", title: "Free Online Tools: Calculators & Converters | US Online Tools",
    meta: "US Online Tools: 30 free online tools — calculators, converters and generators for concrete, BMI, GPA, mortgage, salary and more. No signup, in your browser.",
    h1: "Free Online Tools: Calculators and Converters", bodyHtml: body,
    schema: [
      { "@context": "https://schema.org", "@type": "WebSite", name: "US Online Tools", url: SITE, inLanguage: "en-US" },
      { "@context": "https://schema.org", "@type": "Organization", name: "US Online Tools", url: SITE, logo: SITE + "/favicon.svg" },
    ],
  }));
}
// Static pages
const statics = [
  ["/about", "About US Online Tools | US Online Tools", "US Online Tools offers 30 free calculators, converters and generators that run in your browser — no signup, US units first, formulas and worked examples on every tool page.", "About US Online Tools", "<p>US Online Tools is a small collection of 30 free, working calculators, converters and generators. Every listed tool works — placeholder pages were removed in December 2026 rather than claim hundreds of tools that did not exist.</p><p>Tools run in your browser; values you type are not uploaded. Sister sites: bitumencalc.com, geomapsuite.com, imageseo.cc, freegeotagger.com, coast-firecalculator.com.</p>"],
  ["/privacy-policy", "Privacy Policy | US Online Tools", "How US Online Tools handles data: tool inputs stay in your browser, Google Analytics measures page use, and Adsterra ads may set cookies. No accounts, no signup.", "Privacy Policy", "<p><strong>Tool inputs</strong> stay in your browser and are not sent to our server. <strong>Analytics:</strong> Google Analytics 4 measures page views and tool usage. <strong>Advertising:</strong> Adsterra ads may set cookies. There are no accounts or signups. Generated passwords never leave your device.</p>"],
  ["/terms-of-service", "Terms of Service | US Online Tools", "Terms for using US Online Tools: free browser calculators and converters provided as-is for planning estimates, not professional, medical or financial advice.", "Terms of Service", "<p>Tools are free planning estimates provided as-is. Health results are not medical advice or contraception; finance results are not financial advice or a lending offer; construction estimates do not replace contractor calculations. Verify important figures independently.</p>"],
];
for (const [path, title, meta, h1, body] of statics) {
  urls.push(page({ path, title, meta, h1, bodyHtml: body + "<p>Last updated December 12, 2026.</p>", schema: [breadcrumb([["Home", SITE], [h1, SITE + path]])] }));
}
// 404 (no ads)
page({ path: "/404", title: "Page Not Found | US Online Tools", meta: "This page does not exist. Browse 30 free working calculators, converters and generators on US Online Tools.", h1: "Page Not Found", bodyHtml: `<p>The page you requested does not exist or was removed in our December 2026 cleanup of placeholder pages.</p><p><a href="/">Browse all 30 working tools</a></p>`, schema: [], ads: false });
// move /404/index.html -> /404.html
import { renameSync, rmSync } from "node:fs";
renameSync(join(dist, "404/index.html"), join(dist, "404.html"));
rmSync(join(dist, "404"), { recursive: true, force: true });

// Sitemap (47), robots, llms, ads, IndexNow
const today = "2026-12-12";
const sitemapUrls = ["/", "/about", "/privacy-policy", "/terms-of-service", ...HUBS.map((h) => h.path), ...TOOLS.map((t) => t.path)];
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `  <url><loc>${SITE}${u === "/" ? "" : u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(dist, "sitemap-index.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}/sitemap.xml</loc><lastmod>${today}</lastmod></sitemap>\n</sitemapindex>\n`);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\n${["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot", "Applebot-Extended", "Meta-ExternalAgent"].map((b) => `User-agent: ${b}\nAllow: /\n`).join("\n")}\nSitemap: ${SITE}/sitemap.xml\n`);
const llms = `# US Online Tools\n> 30 free browser-based calculators, converters and generators. No signup; tools run in your browser.\n\n${HUBS.map((h) => `## ${h.name}\n${TOOLS.filter((t) => t.catPath === h.path).map((t) => `- [${t.name}](${SITE}${t.path}): ${t.meta}`).join("\n")}`).join("\n\n")}\n`;
writeFileSync(join(dist, "llms.txt"), llms);
writeFileSync(join(dist, "llms-full.txt"), llms + `\n## Formulas and examples\n${TOOLS.map((t) => `### ${t.name}\n${t.formula}\nExample: ${t.example}`).join("\n\n")}\n`);
writeFileSync(join(dist, "ads.txt"), "# usonlinetools.com ads.txt — AdSense removed 2026-12-12. Adsterra (website 6273844) needs no ads.txt line.\n");
writeFileSync(join(dist, "00576febe6ae2a4ad76b2c42f2c83367.txt"), "00576febe6ae2a4ad76b2c42f2c83367");
console.log(`prerendered ${urls.length} pages, sitemap ${sitemapUrls.length} URLs`);
