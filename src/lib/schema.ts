import type { FaqItem } from "@/lib/faq-content";
import { BUSINESS_ID, WEBSITE_ID } from "@/lib/site-identity";

const SITE = "https://webgramitsolution.com";

/** The caller must render these same answers visibly on this page. */
export function serviceFaqSchema(url: string, faqs: FaqItem[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      url,
      inLanguage: "en-IN",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": BUSINESS_ID },
      mainEntity: faqs.map(([name, text]) => ({
        "@type": "Question", name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    }),
  };
}

/** Describe visible services without generating hidden FAQ or fixed-price claims. */
export function servicePageSchema(
  section: string,
  _sectionLabel: string,
  slug: string,
  page: { title: string; description: string; points: string[] } | undefined,
) {
  if (!page) return [];
  const url = `${SITE}/${section}/${slug}`;
  return [
    {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.title,
        description: page.description,
        url,
        serviceType: page.title,
        areaServed: { "@type": "Country", name: "India" },
        provider: { "@id": `${SITE}/#business` },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: page.title,
          itemListElement: page.points.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p } })),
        },
      }),
    },
    {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: page.title, item: url },
        ],
      }),
    },
  ];
}
