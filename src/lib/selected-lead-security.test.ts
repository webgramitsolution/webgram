import { it } from "node:test";
import assert from "node:assert/strict";

// Integration regression: creates two test enquiries; cleanup uses their exact email.
it("denies unbound lead updates and accepts a one-use token for its own enquiry", async () => {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  assert.ok(url && key, "App connection is required for this integration test.");
  const rpc = async (name: string, args: object) => {
    const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
      method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify(args),
    });
    return { status: response.status, body: await response.text() };
  };
  const token = crypto.randomUUID();
  const otherToken = crypto.randomUUID();
  const args = { _region: "ae", _name: "Security regression", _email: "selected-security-test@example.invalid", _whatsapp: "+971500000001", _scope: "Test enquiry for the selected security regression." };
  const lead = await rpc("submit_regional_lead", { ...args, _delivery_token: token });
  assert.equal(lead.status, 200);
  const id = JSON.parse(lead.body);
  const otherLead = await rpc("submit_regional_lead", { ...args, _region: "kw", _delivery_token: otherToken });
  assert.equal(otherLead.status, 200);
  assert.equal((await rpc("mark_regional_lead_webhook", { _id: id, _status: "sent" })).status, 401);
  assert.equal((await rpc("mark_regional_lead_webhook", { _id: id, _status: "sent", _delivery_token: otherToken })).status, 401);
  assert.equal((await rpc("mark_regional_lead_webhook", { _id: id, _status: "sent", _delivery_token: null })).status, 401);
  assert.equal((await rpc("mark_regional_lead_webhook", { _id: id, _status: "invalid", _delivery_token: token })).status, 401);
  assert.equal((await rpc("mark_regional_lead_webhook", { _id: id, _status: "sent", _delivery_token: token })).status, 204);
  assert.equal((await rpc("mark_regional_lead_webhook", { _id: id, _status: "failed", _delivery_token: token })).status, 401);
});