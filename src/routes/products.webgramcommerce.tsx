import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Blocks, Boxes, Code2, Layers, Palette, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { publicPageSchema } from "@/lib/site-identity";

const PAGE_URL = "https://webgramitsolution.com/products/webgramcommerce";
const TITLE = "WebgramCommerce | WooCommerce Theme & Commerce Framework (Early Access)";
const DESCRIPTION =
  "WebgramCommerce is a WooCommerce theme and companion commerce plugin by Webgram IT Solution for B2C and B2B stores. Currently in development; early access on request.";

export const Route = createFileRoute("/products/webgramcommerce")({
  head: () => ({
    links: [{ rel: "canonical", href: PAGE_URL }],
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:card", content: "summary" },
    ],
    scripts: publicPageSchema("/products/webgramcommerce", "WebgramCommerce", DESCRIPTION),
  }),
  component: WebgramCommercePage,
});

const parts: Array<{ icon: typeof Palette; title: string; text: string }> = [
  {
    icon: Palette,
    title: "Webgram theme",
    text: "The presentation layer: a WordPress theme for WooCommerce storefronts, with options in the WordPress Customizer.",
  },
  {
    icon: Blocks,
    title: "Webgram Core plugin",
    text: "The functionality layer: store features delivered as modules you switch on from the Webgram menu, independent of the theme.",
  },
  {
    icon: Layers,
    title: "Child theme",
    text: "A child theme shipped alongside the main theme, so design changes stay safe across updates.",
  },
];

const points: Array<{ icon: typeof Boxes; title: string; text: string }> = [
  {
    icon: Boxes,
    title: "Built for WooCommerce",
    text: "Designed for WooCommerce stores selling to consumers (B2C) and to businesses (B2B).",
  },
  {
    icon: Code2,
    title: "Modern requirements",
    text: "Targets PHP 8.1+, WordPress 6.4+ and WooCommerce 8.5+.",
  },
  {
    icon: ShieldCheck,
    title: "Separate theme and plugin",
    text: "The theme never depends on the plugin and the plugin never assumes the theme, so either can be used on its own.",
  },
];

function WebgramCommercePage() {
  return (
    <>
      <SiteHeader />
      <main>
      <section className="bg-navy py-16 text-on-dark">
        <div className="page-shell max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">Product · Early access</p>
          <h1 className="mt-3 text-[32px] font-extrabold leading-[1.1] sm:text-[40px]">WebgramCommerce</h1>
          <p className="mt-4 text-lg">
            A WooCommerce theme and companion commerce plugin from Webgram IT Solution, for B2C stores and B2B
            ecommerce websites.
          </p>
          <p className="mt-3 text-sm opacity-80">
            WebgramCommerce is currently in development and is not yet available to download. Contact us to request
            early access or to use it in your store project.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/contact">
                Request early access <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/services/woocommerce">WooCommerce development</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="page-shell">
          <h2 className="text-2xl font-bold">What WebgramCommerce includes</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {parts.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border p-6">
                <Icon className="h-7 w-7 text-gold" aria-hidden />
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="page-shell">
          <h2 className="text-2xl font-bold">Why it is built this way</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {points.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border p-6">
                <Icon className="h-7 w-7 text-gold" aria-hidden />
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            WebgramCommerce is made by Webgram IT Solution, an ecommerce development agency in New Delhi that builds
            B2B and B2C ecommerce websites on WooCommerce, Shopify and custom stacks.{" "}
            <Link to="/work/portfolio" className="underline">
              See our portfolio
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
    </>
  );
}
