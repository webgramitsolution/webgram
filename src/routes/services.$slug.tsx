import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { ApiIntegrationPage } from "@/components/api-integration-page";
import { WebPortalDevelopmentPage } from "@/components/web-portal-development-page";
import { WebsiteMaintenancePage } from "@/components/website-maintenance-page";
import { WebsiteDesignDevelopmentPage } from "@/components/website-design-development-page";
import { WooCommercePage } from "@/components/woocommerce-page";
import { SpeedOptimizationPage } from "@/components/speed-optimization-page";
import { SubpageTemplate } from "@/components/subpage";
import { LatestBlogPosts } from "@/components/latest-blog-posts";
import { getSubpage, menuSections } from "@/lib/menu-pages";
import { serviceFaqSchema, servicePageSchema } from "@/lib/schema";
import { wooCommerceFaqs, wooCommerceSeo } from "@/lib/service-seo-content";
import { NotFoundPage } from "@/components/not-found-page";

const section = menuSections.services;

const portalBanner = "https://ik.imagekit.io/home1/custome%20wesite%20banner.png";
const apiIntegrationBanner = "https://ik.imagekit.io/home1/home%20page/Api%20integration%20page.png";
const maintenanceBanner = "https://ik.imagekit.io/x3cipokny/maintence%20banner.png";
const websiteDesignBanner = "https://ik.imagekit.io/archfacingb2b/Modern%20E-Commerce%20Tech%20Hero%20Banner.png";

const dedicatedBanners: Record<string, string> = {
  "web-portal-development": portalBanner,
  "api-integration": apiIntegrationBanner,
  "website-maintenance": maintenanceBanner,
  "website-design": websiteDesignBanner,
};

const seoTitles: Record<string, string> = {
  "speed-optimization": "Website Speed Optimization Services in Delhi NCR | Webgram IT Solution",
  woocommerce: "WooCommerce Development Company in Delhi NCR | Webgram IT Solution",
};
export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    // Keep the pre-rename URL working: /services/website-development → Web Portal Development.
    if (params.slug === "website-development") throw redirect({ href: "/services/web-portal-development", replace: true });
    const page = getSubpage("services", params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData, params }) => ({
    links: [{ rel: "canonical", href: `https://webgramitsolution.com/services/${params.slug}` }],
    meta: [
      { title: (seoTitles[params.slug] ?? `${loaderData?.title ?? "Services"} | Webgram IT Solution`) },
      { name: "description", content: params.slug === "woocommerce" ? wooCommerceSeo.description : loaderData?.description ?? "" },
      { property: "og:title", content: (seoTitles[params.slug] ?? `${loaderData?.title ?? "Services"} | Webgram IT Solution`) },
      { property: "og:description", content: params.slug === "woocommerce" ? wooCommerceSeo.description : loaderData?.description ?? "" },
      { property: "og:url", content: `https://webgramitsolution.com/services/${params.slug}` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(params.slug in dedicatedBanners
        ? [
            { property: "og:image", content: dedicatedBanners[params.slug] },
            { name: "twitter:image", content: dedicatedBanners[params.slug] },
          ]
        : []),
    ],
    scripts: [
      ...servicePageSchema("services", "Services", params.slug, loaderData),
      ...(params.slug === "woocommerce" ? [serviceFaqSchema(wooCommerceSeo.url, wooCommerceFaqs)] : []),
    ],
  }),
  component: ServicesPage,
  notFoundComponent: NotFoundPage,
  errorComponent: () => <NotFoundPage />,
});

function ServicesPage() {
  const page = Route.useLoaderData();
  const { slug } = Route.useParams();
  const body =
    slug === "web-portal-development" ? <WebPortalDevelopmentPage /> :
    slug === "website-design" ? <WebsiteDesignDevelopmentPage /> :
    slug === "woocommerce" ? <WooCommercePage /> :
    slug === "api-integration" ? <ApiIntegrationPage /> :
    slug === "website-maintenance" ? <WebsiteMaintenancePage /> :
    slug === "speed-optimization" ? <SpeedOptimizationPage /> :
    <SubpageTemplate sectionLabel={section.label} page={page} />;
  const showLatestPosts = slug !== "web-portal-development" && slug !== "website-maintenance";
  return <>{body}{showLatestPosts ? <LatestBlogPosts /> : null}</>;
}
