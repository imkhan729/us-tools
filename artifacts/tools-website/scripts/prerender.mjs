// Prerender: generate static SEO HTML per keep route into dist/public.
// Preserves live behavior: GA4 G-6890H2SDJH + events (calculator_start/complete,
// copy_result, related_tool_click, download_result; tool_calculate kept for continuity), Adsterra lazy slot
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
(function(){var started=false;function params(extra){var p={tool_path:location.pathname,tool_category:(location.pathname.split('/')[1]||'home')};if(extra)for(var k in extra)p[k]=extra[k];return p;}
document.addEventListener('input',function(e){if(started)return;var el=e.target;if(el&&/INPUT|SELECT|TEXTAREA/.test(el.tagName||'')){started=true;gtag('event','calculator_start',params());}},true);
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
var a=t.closest('a[href]');if(a){var href=a.getAttribute('href')||'';
if(a.hasAttribute('download')||/download/i.test(a.textContent||'')){gtag('event','download_result',params());}
else if(href.charAt(0)==='/'&&href!==location.pathname){var node=a,related=false;for(var i=0;i<5&&node;i++){node=node.parentElement;if(node&&/related tools/i.test((node.textContent||'').slice(0,400))){related=true;break;}}
if(related)gtag('event','related_tool_click',params({destination_path:href}));}return;}
var b=t.closest('button');if(!b)return;var txt=(b.textContent||'').trim();
if(/copy/i.test(txt)){gtag('event','copy_result',params());}
else if(/download/i.test(txt)){gtag('event','download_result',params());}
else if(b.type==='submit'||/calculate|convert|generate/i.test(txt)){gtag('event','calculator_complete',params());gtag('event','tool_calculate',{page_path:location.pathname});}},true);})();</script>`;

const ADS = `<!-- Adsterra (website 6273844): lazy banner + native, no popunder/social/smartlink -->
<div id="uot-ad-slot" style="max-width:760px;margin:24px auto;padding:8px;text-align:center;min-height:106px"><div id="uot-ad-banner" style="min-height:90px"></div><div id="container-dd52782e200b12114dfc29b0a0dd53f7"></div></div>
<script defer>(function(){var loaded=false;function load(){if(loaded)return;loaded=true;var slot=document.getElementById('uot-ad-slot');if(!slot)return;var desktop=window.innerWidth>=768;var cfg=desktop?{key:'9f13eb74e3a4fb0c39089694024057e8',src:'https://bauval.org/22/9f13eb74e3a4fb0c39089694024057e8',height:90,width:728}:{key:'0cee25a0169af7e8f86eeb3505f88d27',src:'https://bauval.org/22/0cee25a0169af7e8f86eeb3505f88d27',height:50,width:320};var banner=document.getElementById('uot-ad-banner');banner.style.minHeight=cfg.height+'px';window.atOptions={key:cfg.key,format:'iframe',height:cfg.height,width:cfg.width,params:{}};var s=document.createElement('script');s.src=cfg.src;banner.appendChild(s);var n=document.createElement('script');n.async=true;n.setAttribute('data-cfasync','false');n.src='https://breathinggeoff.com/dd52782e200b12114dfc29b0a0dd53f7/invoke.js';slot.appendChild(n);setTimeout(function(){if(!banner.querySelector('iframe'))banner.style.minHeight='0';var c=document.getElementById('container-dd52782e200b12114dfc29b0a0dd53f7');if(c&&!c.children.length&&!banner.querySelector('iframe'))slot.style.minHeight='0';},6000);}var slot=document.getElementById('uot-ad-slot');if('IntersectionObserver' in window&&slot){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){io.disconnect();load();}});},{rootMargin:'400px 0px'});io.observe(slot);}else if('requestIdleCallback' in window){requestIdleCallback(load);}else{setTimeout(load,1500);}})();</script>`;


// Static quotable reference tables (AI-search friendly, no JS needed)
function minecraftTable() {
  const rows = [5,7,9,11,13,15,17,19,21,25,31].map((d) => {
    const c = (d - 1) / 2, r = (d - 1) / 2, grid = [];
    let filled = 0;
    for (let y = 0; y < d; y++) { const row = []; for (let x = 0; x < d; x++) { const inside = Math.hypot(x - c, y - c) <= r + 0.5; row.push(inside); if (inside) filled++; } grid.push(row); }
    let outline = 0;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { if (grid[y][x] && (!grid[y-1]?.[x] || !grid[y+1]?.[x] || !grid[y][x-1] || !grid[y][x+1])) outline++; }
    return `<tr><td>${d}</td><td>${outline}</td><td>${filled}</td></tr>`;
  }).join("");
  return `<section><h2>Minecraft circle block counts by diameter</h2><p>Outline and filled block counts for common diameters, using the same distance method as the generator above.</p><table><thead><tr><th>Diameter (blocks)</th><th>Outline blocks</th><th>Filled blocks</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}
const TABLES = {
  "/construction/mulch-calculator": `<section><h2>Mulch coverage reference</h2><p>1 cubic yard = 27 cubic feet. A 2 cu ft bag covers 12 sq ft at 2 in deep, 8 sq ft at 3 in, and 6 sq ft at 4 in. One cubic yard equals 13.5 bags of 2 cu ft, so buy 14 bags.</p><table><thead><tr><th>Depth</th><th>Coverage per cubic yard</th><th>Coverage per 2 cu ft bag</th><th>Bags per 100 sq ft</th></tr></thead><tbody><tr><td>2 in</td><td>162 sq ft</td><td>12 sq ft</td><td>9</td></tr><tr><td>3 in</td><td>108 sq ft</td><td>8 sq ft</td><td>13</td></tr><tr><td>4 in</td><td>81 sq ft</td><td>6 sq ft</td><td>17</td></tr></tbody></table></section>`,
  "/construction/concrete-calculator": `<section><h2>Concrete bag yield reference</h2><p>Typical pre-mixed bag yields: 40 lb ≈ 0.30 ft³, 60 lb ≈ 0.45 ft³, 80 lb ≈ 0.60 ft³. One cubic yard (27 ft³) therefore takes about 90 × 40 lb, 60 × 60 lb or 45 × 80 lb bags.</p><table><thead><tr><th>Bag size</th><th>Yield per bag</th><th>Bags per cubic yard</th><th>Bags per 10 ft × 10 ft × 4 in slab</th></tr></thead><tbody><tr><td>40 lb</td><td>0.30 ft³</td><td>90</td><td>112</td></tr><tr><td>60 lb</td><td>0.45 ft³</td><td>60</td><td>75</td></tr><tr><td>80 lb</td><td>0.60 ft³</td><td>45</td><td>56</td></tr></tbody></table></section>`,
  "/conversion/cubic-yards-to-tons": `<section><h2>Material density reference (tons per cubic yard)</h2><p>Typical loose bulk densities used by this converter. Actual density varies with moisture and compaction — confirm with your supplier.</p><table><thead><tr><th>Material</th><th>Tons per cubic yard</th><th>5 cubic yards =</th></tr></thead><tbody><tr><td>Gravel / pea gravel</td><td>1.35</td><td>6.75 tons</td></tr><tr><td>Crushed stone</td><td>1.35</td><td>6.75 tons</td></tr><tr><td>Sand (dry, loose)</td><td>1.35</td><td>6.75 tons</td></tr><tr><td>Fill dirt</td><td>1.25</td><td>6.25 tons</td></tr><tr><td>Clay</td><td>1.20</td><td>6.00 tons</td></tr><tr><td>Topsoil (screened)</td><td>1.10</td><td>5.50 tons</td></tr><tr><td>Compost</td><td>0.50</td><td>2.50 tons</td></tr><tr><td>Wood / bark mulch</td><td>0.35</td><td>1.75 tons</td></tr><tr><td>Riprap / large rock</td><td>1.50</td><td>7.50 tons</td></tr></tbody></table></section>`,
};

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
${TABLES[t.path] || (t.path === "/gaming/minecraft-circle-calculator" ? minecraftTable() : "")}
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
  const body = `<p>US Online Tools is a free online tools hub: 61 free tools online — calculators, converters and generators that actually work, from concrete and mortgage to BMI, GPA, salary, percentage and JSON formatting. Online tools free to use with no signup; every tool runs in your browser with US units first, its formula and a worked example.</p><nav><h2>Browse free online tools by category</h2><ul>${HUBS.map((h) => `<li><a href="${h.path}">${esc(h.name)}</a></li>`).join("")}</ul></nav>
${HUBS.map((h) => `<section><h2><a href="${h.path}">${esc(h.name)}</a></h2><ul>${TOOLS.filter((t) => t.catPath === h.path).map((t) => `<li><a href="${t.path}">${esc(t.name)}</a></li>`).join("")}</ul></section>`).join("")}
<section><h2>Frequently asked questions</h2>
<details><summary>Are the tools really free?</summary><p>Yes. All 61 tools are free with no signup; pages carry a small number of ads to cover hosting.</p></details>
<details><summary>Do tools upload my data?</summary><p>No. Calculations run locally in your browser; inputs are not sent to our server.</p></details>
<details><summary>Why only 61 tools?</summary><p>We removed hundreds of placeholder pages in December 2026. Every tool listed now works, with its formula and a worked example.</p></details></section>`;
  urls.unshift(page({
    path: "/", title: "Free Online Tools: Calculators & Converters | US Online Tools",
    meta: "US Online Tools: 61 free online tools — calculators, converters and generators for concrete, BMI, GPA, mortgage, salary and more. No signup, in your browser.",
    h1: "Free Online Tools: Calculators and Converters", bodyHtml: body,
    schema: [
      { "@context": "https://schema.org", "@type": "WebSite", name: "US Online Tools", url: SITE, inLanguage: "en-US" },
      { "@context": "https://schema.org", "@type": "Organization", name: "US Online Tools", url: SITE, logo: SITE + "/favicon.svg" },
    ],
  }));
}
// Static pages
const statics = [
  ["/methodology", "Calculation Methodology | US Online Tools", "How US Online Tools calculators work: formulas, constants and their sources, rounding, testing against hand calculations, and how to report an error.", "Calculation Methodology", "<p>Every calculator on US Online Tools shows its formula, a worked example and its assumptions on the tool page, so you can check the math yourself. This page explains where the numbers come from.</p><h2>Formulas and constants</h2><p>Formulas are the standard published ones for each task (for example volume = length × width × thickness; cubic yards = cubic feet ÷ 27). Material constants are typical published values: pre-mixed concrete bag yields of about 0.30 ft³ (40 lb), 0.45 ft³ (60 lb) and 0.60 ft³ (80 lb); loose bulk densities such as gravel and sand at about 1.35 tons per cubic yard and topsoil at about 1.10; mulch coverage from 1 cubic yard = 27 cubic feet. Where a constant varies by supplier, moisture or compaction, the tool says so and lets you adjust waste or density.</p><h2>Rounding</h2><p>Results are rounded for display (usually two decimals), but purchasable quantities — bags, sheets, pavers, blocks — are always rounded up to whole units. Money is shown to cents. Intermediate values are not rounded before the final step.</p><h2>Testing</h2><p>Each tool was tested against hand-calculated reference values before publishing (for example a 10 ft × 10 ft × 4 in slab = 33.3 ft³ = 56 × 80 lb bags; a 9-block Minecraft circle = 24 outline / 69 filled blocks) and re-checked when formulas change. Inputs are validated so empty, negative or impossible values show an error instead of a misleading number.</p><h2>Data handling</h2><p>Calculations run entirely in your browser. Values you type are not sent to or stored on our server. Analytics records only that a tool was used (page path and event type), never your input values.</p><h2>Report an error</h2><p>If a result looks wrong, note the tool URL, the exact inputs, the result shown and the result you expected, then see our <a href=\"/contact\">contact page</a>. Estimates are for planning; verify important figures with your supplier or a professional. Last verified December 2026.</p>"],
  ["/contact", "Contact & Report an Error | US Online Tools", "Contact US Online Tools to report a calculator error or suggest a tool. Include the tool URL, your inputs and the expected result so we can reproduce it.", "Contact & Report an Error", "<p>Found a wrong result, a broken tool, or want to suggest a calculator? To help us reproduce and fix it quickly, include:</p><ul><li>The tool URL (copy it from your browser address bar)</li><li>The exact inputs you entered, including units</li><li>The result the tool showed</li><li>The result you expected, and how you calculated it</li><li>Your device and browser, if the page itself looked broken</li></ul><p>Before reporting, check the formula, worked example and assumptions on the tool page and our <a href=\"/methodology\">calculation methodology</a> — many differences come from bag yields, densities or waste allowances, which vary by supplier.</p><p>A monitored contact email for this site is being set up; until it is published here, please keep your report details ready. We do not offer professional, medical or financial advice by email — health and finance tools are planning estimates only.</p>"],
  ["/about", "About US Online Tools | US Online Tools", "US Online Tools offers 61 free calculators, converters and generators that run in your browser — no signup, US units first, formulas and worked examples on every tool page.", "About US Online Tools", "<p>US Online Tools is a small collection of 61 free, working calculators, converters and generators. Every listed tool works — placeholder pages were removed in December 2026 rather than claim hundreds of tools that did not exist.</p><p>Tools run in your browser; values you type are not uploaded. Each tool shows its formula, a worked example and assumptions, and was tested against hand-calculated reference values before publishing — see our <a href='/methodology'>calculation methodology</a>. Found an error? See <a href='/contact'>contact &amp; report an error</a>. Sister sites: bitumencalc.com, geomapsuite.com, imageseo.cc, freegeotagger.com, coast-firecalculator.com.</p>"],
  ["/privacy-policy", "Privacy Policy | US Online Tools", "How US Online Tools handles data: tool inputs stay in your browser, Google Analytics measures page use, and Adsterra ads may set cookies. No accounts, no signup.", "Privacy Policy", "<p><strong>Tool inputs</strong> stay in your browser and are not sent to our server. <strong>Analytics:</strong> Google Analytics 4 measures page views and tool usage. <strong>Advertising:</strong> Adsterra ads may set cookies. There are no accounts or signups. Generated passwords never leave your device.</p>"],
  ["/terms-of-service", "Terms of Service | US Online Tools", "Terms for using US Online Tools: free browser calculators and converters provided as-is for planning estimates, not professional, medical or financial advice.", "Terms of Service", "<p>Tools are free planning estimates provided as-is. Health results are not medical advice or contraception; finance results are not financial advice or a lending offer; construction estimates do not replace contractor calculations. Verify important figures independently.</p>"],
];
for (const [path, title, meta, h1, body] of statics) {
  const schema = [breadcrumb([["Home", SITE], [h1, SITE + path]])];
  if (path === "/about") schema.push({ "@context": "https://schema.org", "@type": "Organization", name: "US Online Tools", url: SITE, logo: SITE + "/favicon.svg", description: meta });
  urls.push(page({ path, title, meta, h1, bodyHtml: body + "<p>Last updated December 12, 2026.</p>", schema }));
}
// 404 (no ads)
page({ path: "/404", title: "Page Not Found | US Online Tools", meta: "This page does not exist. Browse 61 free working calculators, converters and generators on US Online Tools.", h1: "Page Not Found", bodyHtml: `<p>The page you requested does not exist or was removed in our December 2026 cleanup of placeholder pages.</p><p><a href="/">Browse all 61 working tools</a></p>`, schema: [], ads: false });
// move /404/index.html -> /404.html
import { renameSync, rmSync } from "node:fs";
renameSync(join(dist, "404/index.html"), join(dist, "404.html"));
rmSync(join(dist, "404"), { recursive: true, force: true });

// Sitemap (81), robots, llms, ads, IndexNow
const today = "2026-12-12";
const sitemapUrls = ["/", "/about", "/methodology", "/contact", "/privacy-policy", "/terms-of-service", ...HUBS.map((h) => h.path), ...TOOLS.map((t) => t.path)];
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `  <url><loc>${SITE}${u === "/" ? "" : u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(dist, "sitemap-index.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}/sitemap.xml</loc><lastmod>${today}</lastmod></sitemap>\n</sitemapindex>\n`);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\n${["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot", "Applebot-Extended", "Meta-ExternalAgent"].map((b) => `User-agent: ${b}\nAllow: /\n`).join("\n")}\nSitemap: ${SITE}/sitemap.xml\n`);
const llms = `# US Online Tools\n> 61 free browser-based calculators, converters and generators. No signup; tools run in your browser.\n\n## About\n- [About](${SITE}/about)\n- [Calculation Methodology](${SITE}/methodology): formulas, constants, rounding, testing, report an error\n- [Contact](${SITE}/contact)\n\n${HUBS.map((h) => `## ${h.name}\n${TOOLS.filter((t) => t.catPath === h.path).map((t) => `- [${t.name}](${SITE}${t.path}): ${t.meta}`).join("\n")}`).join("\n\n")}\n`;
writeFileSync(join(dist, "llms.txt"), llms);
writeFileSync(join(dist, "llms-full.txt"), llms + `\n## Formulas and examples\n${TOOLS.map((t) => `### ${t.name}\n${t.formula}\nExample: ${t.example}`).join("\n\n")}\n`);
writeFileSync(join(dist, "ads.txt"), "# usonlinetools.com ads.txt — AdSense removed 2026-12-12. Adsterra (website 6273844) needs no ads.txt line.\n");
writeFileSync(join(dist, "00576febe6ae2a4ad76b2c42f2c83367.txt"), "00576febe6ae2a4ad76b2c42f2c83367");
console.log(`prerendered ${urls.length} pages, sitemap ${sitemapUrls.length} URLs`);
