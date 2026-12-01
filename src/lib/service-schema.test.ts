import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { serviceFaqSchema } from "./schema";
import { BUSINESS_ID, WEBSITE_ID } from "./site-identity";
import { websiteDesignSeo, websiteDesignFaqs, wooCommerceSeo, wooCommerceFaqs } from "./service-seo-content";

describe("service FAQ graph", () => {
  for (const [seo, faqs] of [[websiteDesignSeo, websiteDesignFaqs], [wooCommerceSeo, wooCommerceFaqs]] as const) {
    it(`preserves visible answer data and page identity for ${seo.url}`, () => {
      const graph = JSON.parse(serviceFaqSchema(seo.url, faqs).children);
      assert.equal(graph["@type"], "FAQPage");
      assert.equal(graph["@id"], `${seo.url}#faq`);
      assert.equal(graph.url, seo.url);
      assert.equal(graph.about["@id"], BUSINESS_ID);
      assert.equal(graph.isPartOf["@id"], WEBSITE_ID);
      assert.deepEqual(graph.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [item.name, item.acceptedAnswer.text]), faqs);
    });
  }
});