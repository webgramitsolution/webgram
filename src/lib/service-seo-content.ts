import { pickFaqs, type FaqItem } from "@/lib/faq-content";

export const websiteDesignSeo = {
  url: "https://webgramitsolution.com/services/website-design",
  title: "Website Design Company in Delhi NCR | Webgram IT Solution",
  description: "Website design and development in Delhi NCR for business, corporate and professional websites. Mobile-first layouts, SEO-ready pages and ongoing support across India.",
  question: "What does Webgram's website design service include?",
  answer: "Webgram IT Solution is a website design and development company in Sangam Vihar, New Delhi, serving Delhi NCR, India and international clients. We plan your website structure, design mobile-first pages, develop the website, test enquiries and prepare it for launch with page titles, meta descriptions and structured data. Business websites usually take 2 to 4 weeks, with a fixed itemised quote agreed after discussing the pages and features.",
};

export const websiteDesignFaqs = pickFaqs([
  "How much does a website cost?",
  "How long does a website project take?",
  "What do you need from me to start?",
  "Will my website work on mobile and be SEO ready?",
  "Can you work on my existing website?",
  "Which areas does Webgram IT Solution serve?",
  "Who owns the website after it is built?",
  "Do you provide support after the website is launched?",
]);

export const wooCommerceSeo = {
  url: "https://webgramitsolution.com/services/woocommerce",
  title: "WooCommerce Development Company in Delhi NCR | Webgram IT Solution",
  description: "Custom WooCommerce development in Delhi NCR: store design, Razorpay payments, COD, shipping integrations and B2B features including MOQ and RFQ. Serving India and overseas.",
  question: "What does a WooCommerce development company do?",
  answer: "A WooCommerce development company builds and customises online stores on WordPress. Webgram IT Solution, based in New Delhi, handles store setup, theme and plugin development, product variations, Razorpay or PayU payments, COD and shipping integrations. For wholesale businesses, we also build customer-specific pricing, minimum order quantities (MOQ) and request-for-quotation (RFQ) workflows. We serve Delhi NCR, India and international clients; ecommerce projects usually take 4 to 8 weeks depending on scope.",
};

export const wooCommerceFaqs: FaqItem[] = [
  ["How long does WooCommerce development take?", "Ecommerce stores usually take 4 to 8 weeks. Product numbers, custom design, data migration and payment, shipping or B2B integrations determine the final schedule."],
  ["How much does a WooCommerce website cost?", "We provide a fixed itemised quote after discussing your catalogue, design and features. Hosting, domain and any paid plugin licences should be included in the budget; there is no single price that fits every store."],
  ["Can you set up Razorpay, COD and Shiprocket on WooCommerce?", "Yes. We configure payment and shipping integrations, including Razorpay, COD and Shiprocket. We confirm account requirements, available plugins and any provider charges before implementation, then test checkout, shipping rules and order updates."],
  ["Can WooCommerce support wholesale pricing, MOQ and RFQ?", "Yes. We build customer-specific wholesale pricing, minimum order quantities, bulk ordering and request-for-quotation workflows. The required plugins and custom development depend on your buyer groups and order process."],
  ...pickFaqs([
    "What is the best platform for an ecommerce website in India?",
    "Which areas does Webgram IT Solution serve?",
    "Who owns the website after it is built?",
    "Do you provide support after the website is launched?",
  ]),
];