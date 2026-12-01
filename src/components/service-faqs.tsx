import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/faq-content";

export function ServiceFaqs({ id, title, faqs }: { id: string; title: string; faqs: FaqItem[] }) {
  return (
    <section className="bg-card py-6 md:py-8" aria-labelledby={id}>
      <div className="ecom-shell">
        <h2 id={id} className="text-[23px] font-medium leading-tight text-navy md:text-[27px]">{title}</h2>
        <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group rounded-lg border border-border bg-card px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium text-navy">
                {question}<ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-[15px] leading-7 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
        <nav aria-label="Related website services" className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-[15px] text-primary underline">
          <Link to="/services/website-design">Website design</Link>
          <Link to="/services/shopify">Shopify development</Link>
          <Link to="/services/$slug" params={{ slug: "woocommerce" }}>WooCommerce development</Link>
          <Link to="/work/$slug" params={{ slug: "portfolio" }}>Client portfolio</Link>
        </nav>
      </div>
    </section>
  );
}