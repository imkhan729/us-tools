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
      <p>Found an error? Check the formula and example on the tool page first; results are estimates for planning, not professional, medical or financial advice.</p>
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
