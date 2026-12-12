import { SEO } from "@/components/SEO";
import { Layout } from "@/components/Layout";

function Page({ title, description, canonical, children }: { title: string; description: string; canonical: string; children: React.ReactNode }) {
  return (
    <Layout>
      <SEO title={title} description={description} canonical={canonical} />
      <main className="max-w-3xl mx-auto px-4 py-12 prose prose-neutral">
        <h1>{title}</h1>
        {children}
        <p><em>Last updated: December 12, 2026.</em></p>
      </main>
    </Layout>
  );
}

export function AboutPage() {
  return (
    <Page title="About US Online Tools" description="US Online Tools offers 61 free calculators, converters and generators that run in your browser — no signup, US units first, formulas and worked examples on every tool page." canonical="https://usonlinetools.com/about">
      <p>US Online Tools is a small collection of 61 free, working calculators, converters and generators. Every listed tool works — we removed placeholder pages in December 2026 rather than claim hundreds of tools that did not exist.</p>
      <p>Tools run in your browser: the values you type are not uploaded to our server. Pages include the formula, a worked example and assumptions so you can check the math yourself. US units (feet, pounds, Fahrenheit, dollars) are the default, with metric toggles where relevant.</p>
      <p>We also run sister sites for specialist topics — bitumencalc.com (asphalt/bitumen), geomapsuite.com (maps), imageseo.cc (image tools), freegeotagger.com (photo geotagging) and coast-firecalculator.com (FIRE planning) — and link to them where a specialist tool fits better.</p>
      <p>Each tool was tested against hand-calculated reference values before publishing. How formulas, constants, rounding and testing work is documented on our <a href="/methodology">calculation methodology</a> page.</p>
      <p>Found an error? Check the formula and example on the tool page first, then see <a href="/contact">contact &amp; report an error</a>. Results are estimates for planning, not professional, medical or financial advice.</p>
    </Page>
  );
}

export function PrivacyPage() {
  return (
    <Page title="Privacy Policy" description="How US Online Tools handles data: tool inputs stay in your browser, Google Analytics measures page use, and Adsterra ads may set cookies. No accounts, no signup." canonical="https://usonlinetools.com/privacy-policy">
      <p><strong>Tool inputs:</strong> calculations run locally in your browser. Values you enter into calculators and converters are not sent to or stored on our server.</p>
      <p><strong>Analytics:</strong> we use Google Analytics 4 to measure page views and tool usage (for example, that a Calculate button was clicked, with the page path). Google may set cookies and process usage data under its own privacy policy.</p>
      <p><strong>Advertising:</strong> pages show ads from Adsterra. Ad partners may set cookies to serve and measure ads. You can block cookies in your browser settings; tools still work.</p>
      <p><strong>Accounts:</strong> there are no accounts, signups or newsletters, so we do not collect names, emails or passwords. The password generator creates passwords locally — generated passwords never leave your device.</p>
      <p><strong>Children:</strong> the site is a general-audience utility and is not directed at children under 13.</p>
    </Page>
  );
}

export function TermsPage() {
  return (
    <Page title="Terms of Service" description="Terms for using US Online Tools: free browser calculators and converters provided as-is for planning estimates, not professional, medical or financial advice." canonical="https://usonlinetools.com/terms-of-service">
      <p>US Online Tools provides free calculators, converters and generators for general information and planning estimates. Results depend on the values and assumptions you enter; always verify important figures independently.</p>
      <p>Health tools (BMI, BMR, body fat, ovulation) are estimates, not medical advice or contraception. Finance tools (loan, mortgage, salary, ROI, interest) are estimates, not financial advice or a lending offer. Construction estimates (concrete) do not replace supplier or contractor calculations.</p>
      <p>The site is provided "as is" without warranties. We may add, change or remove tools at any time. Do not misuse the site, scrape it at abusive rates, or use generated passwords as your only security measure — use a password manager and unique passwords per account.</p>
    </Page>
  );
}

export function MethodologyPage() {
  return (
    <Page title="Calculation Methodology" description="How US Online Tools calculators work: formulas, constants and their sources, rounding, testing against hand calculations, and how to report an error." canonical="https://usonlinetools.com/methodology">
      <p>Every calculator shows its formula, a worked example and its assumptions on the tool page, so you can check the math yourself. This page explains where the numbers come from.</p>
      <h2>Formulas and constants</h2>
      <p>Formulas are the standard published ones for each task (for example volume = length × width × thickness; cubic yards = cubic feet ÷ 27). Material constants are typical published values: pre-mixed concrete bag yields of about 0.30 ft³ (40 lb), 0.45 ft³ (60 lb) and 0.60 ft³ (80 lb); loose bulk densities such as gravel and sand at about 1.35 tons per cubic yard and topsoil at about 1.10; mulch coverage from 1 cubic yard = 27 cubic feet. Where a constant varies by supplier, moisture or compaction, the tool says so and lets you adjust waste or density.</p>
      <h2>Rounding</h2>
      <p>Results are rounded for display (usually two decimals), but purchasable quantities — bags, sheets, pavers, blocks — are always rounded up to whole units. Money is shown to cents. Intermediate values are not rounded before the final step.</p>
      <h2>Testing</h2>
      <p>Each tool was tested against hand-calculated reference values before publishing (for example a 10 ft × 10 ft × 4 in slab = 33.3 ft³ = 56 × 80 lb bags; a 9-block Minecraft circle = 24 outline / 69 filled blocks) and re-checked when formulas change. Inputs are validated so empty, negative or impossible values show an error instead of a misleading number.</p>
      <h2>Data handling</h2>
      <p>Calculations run entirely in your browser. Values you type are not sent to or stored on our server. Analytics records only that a tool was used (page path and event type), never your input values.</p>
      <h2>Report an error</h2>
      <p>If a result looks wrong, note the tool URL, the exact inputs, the result shown and the result you expected, then see our <a href="/contact">contact page</a>. Estimates are for planning; verify important figures with your supplier or a professional. Last verified December 2026.</p>
    </Page>
  );
}

export function ContactPage() {
  return (
    <Page title="Contact & Report an Error" description="Contact US Online Tools to report a calculator error or suggest a tool. Include the tool URL, your inputs and the expected result so we can reproduce it." canonical="https://usonlinetools.com/contact">
      <p>Found a wrong result, a broken tool, or want to suggest a calculator? To help us reproduce and fix it quickly, include:</p>
      <ul>
        <li>The tool URL (copy it from your browser address bar)</li>
        <li>The exact inputs you entered, including units</li>
        <li>The result the tool showed</li>
        <li>The result you expected, and how you calculated it</li>
        <li>Your device and browser, if the page itself looked broken</li>
      </ul>
      <p>Before reporting, check the formula, worked example and assumptions on the tool page and our <a href="/methodology">calculation methodology</a> — many differences come from bag yields, densities or waste allowances, which vary by supplier.</p>
      <p>A monitored contact email for this site is being set up; until it is published here, please keep your report details ready. We do not offer professional, medical or financial advice by email — health and finance tools are planning estimates only.</p>
    </Page>
  );
}
