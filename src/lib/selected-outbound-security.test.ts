import { it } from "node:test";
import assert from "node:assert/strict";
import { ownUrlsOnly } from "./indexing.server";
import { MAX_ENQUIRY_REPLIES, canReplyToEnquiry, oneLineMailText } from "./enquiry-reply-rules";

it("sends only this site's own https addresses to search engines", () => {
  assert.deepEqual(
    ownUrlsOnly([
      "https://webgramitsolution.com/blog/a",
      "https://example.com/x",
      "http://webgramitsolution.com/insecure",
      "https://webgramitsolution.com.evil.test/a",
      "https://evil.test/?u=https://webgramitsolution.com/",
      "https://webgramitsolution.com/blog/a",
    ]),
    ["https://webgramitsolution.com/blog/a"],
  );
});

it("allows at most three emailed replies per enquiry", () => {
  assert.equal(MAX_ENQUIRY_REPLIES, 3);
  assert.equal(canReplyToEnquiry(0), true);
  assert.equal(canReplyToEnquiry(2), true);
  assert.equal(canReplyToEnquiry(3), false);
  assert.equal(canReplyToEnquiry(9), false);
});

it("keeps visitor text on one line inside the email subject", () => {
  assert.equal(oneLineMailText("Shopify\r\nBcc: other@example.com", 80), "Shopify Bcc: other@example.com");
  assert.equal(oneLineMailText("x".repeat(200), 80).length, 80);
});
