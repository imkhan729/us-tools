import { Helmet } from "react-helmet-async";

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  schema?: Record<string, any> | Record<string, any>[];
}

export function SEO({ title, description, canonical, schema }: SEOProps) {
  const siteName = "US Online Tools";
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const canonicalUrl = canonical || `https://usonlinetools.com${path === "/" ? "" : path.replace(/\/$/, "")}`;
  const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : [];
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content="https://usonlinetools.com/opengraph.jpg" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content="https://usonlinetools.com/opengraph.jpg" />
      <link rel="canonical" href={canonicalUrl} />
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>
      ))}
    </Helmet>
  );
}
