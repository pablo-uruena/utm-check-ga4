/**
 * GA4 default channel group — rules for manually tagged traffic.
 *
 * Order and conditions follow Google's "[GA4] Default channel group" help page
 * (https://support.google.com/analytics/answer/9756891). Channel definitions are
 * case-insensitive in GA4, but reports split values by case, so the builder
 * always normalizes values to lowercase.
 *
 * Source lists are a curated subset of Google's official source-category
 * spreadsheet. See lib/sources.ts.
 */
import { SEARCH, SOCIAL, VIDEO, SHOPPING } from "./sources";

export type Channel =
  | "Cross-network"
  | "Paid Shopping"
  | "Paid Search"
  | "Paid Social"
  | "Paid Video"
  | "Display"
  | "Paid Other"
  | "Organic Shopping"
  | "Organic Social"
  | "Organic Video"
  | "Organic Search"
  | "AI Assistant"
  | "Referral"
  | "Email"
  | "Affiliates"
  | "Audio"
  | "SMS"
  | "Mobile Push Notifications"
  | "Unassigned";

/** Identifies which rule matched, so the UI can explain it in any language. */
export type RuleId =
  | "crossNetwork"
  | "paidShopping"
  | "paidSearch"
  | "paidSocial"
  | "paidVideo"
  | "display"
  | "paidOther"
  | "organicShopping"
  | "organicSocial"
  | "organicVideo"
  | "organicSearch"
  | "aiAssistant"
  | "referral"
  | "email"
  | "affiliates"
  | "audio"
  | "sms"
  | "push"
  | "unassigned";

export interface Classification {
  channel: Channel;
  rule: RuleId;
}

export const PAID_MEDIUM = /^(.*cp.*|ppc|retargeting|paid.*)$/;
export const SHOP_CAMPAIGN = /^(.*(([^a-df-z]|^)shop|shopping).*)$/;
export const DISPLAY_MEDIUMS = ["display", "banner", "expandable", "interstitial", "cpm"];
export const SOCIAL_MEDIUMS = ["social", "social-network", "social-media", "sm", "social network", "social media", "social_network", "social_media"];
export const EMAIL_VALUES = ["email", "e-mail", "e_mail", "e mail"];
export const REFERRAL_MEDIUMS = ["referral", "app", "link"];

/** Lowercase, strip accents, spaces -> "_", drop characters that do not belong in a UTM value. */
export function normalize(value: string | undefined | null): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_.\-()]/g, "")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

export function classify(sourceIn: string, mediumIn: string, campaignIn = ""): Classification {
  const s = sourceIn.toLowerCase();
  const m = mediumIn.toLowerCase();
  const c = campaignIn.toLowerCase();
  const paid = PAID_MEDIUM.test(m);
  const shopCampaign = SHOP_CAMPAIGN.test(c);
  const isShop = SHOPPING.has(s) || shopCampaign;

  if (c.includes("cross-network")) return { channel: "Cross-network", rule: "crossNetwork" };
  if (isShop && paid) return { channel: "Paid Shopping", rule: "paidShopping" };
  if (SEARCH.has(s) && paid) return { channel: "Paid Search", rule: "paidSearch" };
  if (SOCIAL.has(s) && paid) return { channel: "Paid Social", rule: "paidSocial" };
  if (VIDEO.has(s) && paid) return { channel: "Paid Video", rule: "paidVideo" };
  if (DISPLAY_MEDIUMS.includes(m)) return { channel: "Display", rule: "display" };
  if (paid) return { channel: "Paid Other", rule: "paidOther" };
  if (isShop) return { channel: "Organic Shopping", rule: "organicShopping" };
  if (SOCIAL.has(s) || SOCIAL_MEDIUMS.includes(m)) return { channel: "Organic Social", rule: "organicSocial" };
  if (VIDEO.has(s) || /^(.*video.*)$/.test(m)) return { channel: "Organic Video", rule: "organicVideo" };
  if (SEARCH.has(s) || m === "organic") return { channel: "Organic Search", rule: "organicSearch" };
  if (m === "ai-assistant") return { channel: "AI Assistant", rule: "aiAssistant" };
  if (REFERRAL_MEDIUMS.includes(m)) return { channel: "Referral", rule: "referral" };
  if (EMAIL_VALUES.includes(s) || EMAIL_VALUES.includes(m)) return { channel: "Email", rule: "email" };
  if (m === "affiliate") return { channel: "Affiliates", rule: "affiliates" };
  if (m === "audio") return { channel: "Audio", rule: "audio" };
  if (s === "sms" || m === "sms") return { channel: "SMS", rule: "sms" };
  if (/push$/.test(m) || m.includes("mobile") || m.includes("notification") || s === "firebase")
    return { channel: "Mobile Push Notifications", rule: "push" };
  return { channel: "Unassigned", rule: "unassigned" };
}

/** Common wrong mediums and the value GA4 actually expects. */
const MEDIUM_FIXES: Record<string, string> = {
  newsletter: "email",
  newsletter_email: "email",
  mail: "email",
  mailing: "email",
  emailing: "email",
  edm: "email",
  mailchimp: "email",
  email_marketing: "email",
  rrss: "social",
  redes_sociales: "social",
  organic_social: "social",
  social_organic: "social",
  ads: "cpc",
  sem: "cpc",
  facebook_ads: "paid_social",
  meta_ads: "paid_social",
  afiliados: "affiliate",
  afiliado: "affiliate",
  affiliates: "affiliate",
};

/** Suggested medium for an Unassigned result, or null when there is no obvious fix. */
export function suggestMedium(medium: string): string | null {
  return MEDIUM_FIXES[medium] ?? null;
}

export const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export type UtmField = (typeof UTM_FIELDS)[number];
export type UtmValues = Record<UtmField, string>;

export interface Correction {
  field: UtmField | "url";
  from: string;
  to: string;
}

export type Status = "ok" | "bad" | "empty";

export interface CheckResult {
  status: Status;
  finalUrl: string | null;
  urlValid: boolean;
  normalized: UtmValues;
  corrections: Correction[];
  classification: Classification | null;
  suggestion: string | null;
  missingCampaign: boolean;
}

/** Full pipeline: normalize every value, build the URL, predict the channel. */
export function check(rawUrl: string, values: UtmValues): CheckResult {
  const corrections: Correction[] = [];
  const normalized = {} as UtmValues;
  for (const f of UTM_FIELDS) {
    const raw = values[f] ?? "";
    normalized[f] = normalize(raw);
    if (raw && raw !== normalized[f]) corrections.push({ field: f, from: raw, to: normalized[f] });
  }

  let url = rawUrl.trim();
  if (url && !/^https?:\/\//i.test(url)) {
    corrections.unshift({ field: "url", from: url, to: `https://${url}` });
    url = `https://${url}`;
  }

  let finalUrl: string | null = null;
  let urlValid = false;
  if (url) {
    try {
      const u = new URL(url);
      if (!u.hostname.includes(".")) throw new Error("no tld");
      for (const f of UTM_FIELDS) {
        if (normalized[f]) u.searchParams.set(f, normalized[f]);
        else u.searchParams.delete(f);
      }
      finalUrl = u.toString();
      urlValid = true;
    } catch {
      urlValid = false;
    }
  }

  const s = normalized.utm_source;
  const m = normalized.utm_medium;
  const classification = s && m ? classify(s, m, normalized.utm_campaign) : null;

  let status: Status = "empty";
  if (url && !urlValid) status = "bad";
  else if (classification) status = classification.channel === "Unassigned" ? "bad" : url ? "ok" : "empty";

  return {
    status,
    finalUrl,
    urlValid,
    normalized,
    corrections,
    classification,
    suggestion: classification?.channel === "Unassigned" ? suggestMedium(m) : null,
    missingCampaign: Boolean(s && !normalized.utm_campaign),
  };
}
