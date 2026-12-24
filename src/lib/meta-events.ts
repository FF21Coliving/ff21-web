import type { TrackEvent } from "./track";

type Params = Record<string, string | number | undefined>;
export type FbqCall = [method: "track" | "trackCustom", name: string, params: Params, options?: { eventID: string }];

const standard: Partial<Record<TrackEvent, string>> = {
  generate_lead: "Lead",
  whatsapp_click: "Contact",
  call_click: "Contact",
  view_property: "ViewContent",
};

// The Meta Pixel event the ad campaigns optimise for at the form's first page.
// It used to be a button-click rule in Meta's Events Manager, which counted
// every press of "Save & continue", even with errors on the page (2 Dec 2026).
// Now it is sent only when the server says the contact details are saved and
// on their way to Zoho, once per form run, with the lead's id so Meta drops a
// repeat. Keep the name: the campaigns use it.
export const META_SAVE_EVENT = "FindHome_SaveContinue";

// What the Meta Pixel gets for one of the site's events ("direct" tag mode).
export function metaCalls(event: TrackEvent, params: Params = {}): FbqCall[] {
  if (event === "contact_lead") {
    const id = typeof params.lead_id === "string" ? params.lead_id : undefined;
    return [id ? ["trackCustom", META_SAVE_EVENT, { form: params.form }, { eventID: id }] : ["trackCustom", META_SAVE_EVENT, { form: params.form }]];
  }
  const name = standard[event];
  return name ? [["track", name, params]] : [];
}

// What the ChatGPT Ads (OpenAI) pixel gets: one lead, at the same moment as
// Meta's FindHome_SaveContinue (19 Dec 2026). That is after the form's first
// page passes its checks and the server says the lead is saved, once per form
// run; never on the button press itself.
export type OaiqCall = [method: "measure", name: string, params: { type: string }];
export function openaiCalls(event: TrackEvent): OaiqCall[] {
  return event === "contact_lead" ? [["measure", "lead_created", { type: "customer_action" }]] : [];
}

// LinkedIn's lead conversion, made in Campaign Manager (24 Dec 2026): the same
// saved lead, at the same moment. The id is public, like the partner id.
export const LINKEDIN_LEAD_CONVERSION = 31308612;
export type LintrkCall = [method: "track", params: { conversion_id: number }];
export function linkedinCalls(event: TrackEvent): LintrkCall[] {
  return event === "contact_lead" ? [["track", { conversion_id: LINKEDIN_LEAD_CONVERSION }]] : [];
}
