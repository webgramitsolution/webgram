import { createFileRoute } from "@tanstack/react-router";

import { LatestBlogPosts } from "@/components/latest-blog-posts";
import { WebsiteDesignDevelopmentPage } from "@/components/website-design-development-page";
import { getSubpage } from "@/lib/menu-pages";
import { serviceFaqSchema, servicePageSchema } from "@/lib/schema";
import { websiteDesignFaqs, websiteDesignSeo } from "@/lib/service-seo-content";

const heroImage = "https://ik.imagekit.io/archfacingb2b/Modern%20E-Commerce%20Tech%20Hero%20Banner.png";
const { title, description } = websiteDesignSeo;

export const Route = createFileRoute("/services/website-design")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://webgramitsolution.com/services/website-design" }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: websiteDesignSeo.url },
      { property: "og:image", content: heroImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: heroImage },
    ],
    scripts: [
      ...servicePageSchema("services", "Services", "website-design", getSubpage("services", "website-design")),
      serviceFaqSchema(websiteDesignSeo.url, websiteDesignFaqs),
    ],
  }),
  component: WebsiteDesignPage,
});

function WebsiteDesignPage() {
  return <><WebsiteDesignDevelopmentPage serviceDetails /><LatestBlogPosts /></>;
}