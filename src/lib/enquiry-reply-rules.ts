// Shared by the admin screen and the server so the reply cap is one rule.
export const MAX_ENQUIRY_REPLIES = 3;

export function canReplyToEnquiry(replyCount: number | null | undefined) {
  return (replyCount ?? 0) < MAX_ENQUIRY_REPLIES;
}

/** Visitor-supplied text used in an email subject or greeting: one line, no control characters, bounded. */
export function oneLineMailText(value: string, max: number) {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
