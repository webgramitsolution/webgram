import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(30).default(""),
  service: z.string().trim().max(80).default(""),
  message: z.string().trim().min(5).max(3000),
  website: z.string().max(0).optional(), // honeypot
});

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => enquirySchema.parse(input))
  .handler(async ({ data }) => {
    // Public client + validated security-definer RPC: works on any host without the private key.
    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: id, error } = await client.rpc("submit_enquiry", { _name: data.name, _email: data.email, _phone: data.phone, _service: data.service, _message: data.message });
    if (error || !id) throw new Error(error?.message?.length && error.message.length < 120 ? error.message : "Enquiry could not be saved.");
    const row = { id: id as string };
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      await sendTemplateEmail("new-enquiry", "info@webgramitsolution.com", {
        templateData: { name: data.name, email: data.email, phone: data.phone, service: data.service, message: data.message },
        idempotencyKey: `new-enquiry-${row.id}`,
        replyTo: data.email,
      });
    } catch (e) {
      // The enquiry remains saved even if the team notification cannot be delivered.
      console.error("enquiry team email failed", e);
    }
    try {
      await sendTemplateEmail("enquiry-acknowledgement", data.email, {
        templateData: { name: data.name, service: data.service },
        idempotencyKey: `enquiry-acknowledgement-${row.id}`,
        replyTo: "info@webgramitsolution.com",
      });
    } catch (e) {
      console.error("enquiry acknowledgement email failed", e);
    }
    return { ok: true };
  });

export const replyToEnquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), message: z.string().trim().min(5).max(3000) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Administrator access required.");
    const { data: enquiry, error } = await context.supabase.from("enquiries").select("id,name,email,service,status,reply_message,replied_at,reply_count").eq("id", data.id).single();
    if (error || !enquiry) throw new Error("Enquiry not found.");
    const { MAX_ENQUIRY_REPLIES, canReplyToEnquiry, oneLineMailText } = await import("./enquiry-reply-rules");
    if (!canReplyToEnquiry(enquiry.reply_count)) throw new Error(`This enquiry already has ${MAX_ENQUIRY_REPLIES} emailed replies. Please continue the conversation from your mailbox.`);
    // Claim the reply before sending: the count must still be the one just read, so two
    // requests cannot both send, and an enquiry can never receive more than the cap.
    const { data: claimed, error: claimErr } = await context.supabase.from("enquiries")
      .update({ reply_message: data.message, replied_at: new Date().toISOString(), status: "contacted", reply_count: enquiry.reply_count + 1 })
      .eq("id", data.id).eq("reply_count", enquiry.reply_count).select("id");
    if (claimErr || !claimed?.length) throw new Error("This enquiry was just updated. Please reload and try again.");
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const name = oneLineMailText(enquiry.name, 100);
    const service = oneLineMailText(enquiry.service, 80) || "Project";
    const { sendSmtpMail } = await import("./smtp.server");
    try {
      await sendSmtpMail({
        to: enquiry.email,
        subject: `Re: Your Webgram enquiry — ${service}`,
        text: `Hi ${name},\n\n${data.message}\n\nWebgram IT Solution\ninfo@webgramitsolution.com`,
        html: `<p>Hi ${esc(name)},</p><p style="white-space:pre-line">${esc(data.message)}</p><p>Webgram IT Solution<br/>info@webgramitsolution.com</p>`,
        replyTo: "info@webgramitsolution.com",
      });
    } catch (e) {
      // Nothing was delivered, so give the reply back and restore what the enquiry showed before.
      await context.supabase.from("enquiries")
        .update({ reply_message: enquiry.reply_message, replied_at: enquiry.replied_at, status: enquiry.status, reply_count: enquiry.reply_count })
        .eq("id", data.id).eq("reply_count", enquiry.reply_count + 1);
      console.error("enquiry reply email failed", e);
      throw new Error("Reply could not be sent. Please try again.");
    }
    return { ok: true };
  });
