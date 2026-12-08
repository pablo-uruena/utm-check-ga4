import { describe, expect, it } from "vitest";
import { check, classify, normalize } from "../lib/rules";

const v = (s: string, m: string, c = "", content = "", term = "") => ({
  utm_source: s, utm_medium: m, utm_campaign: c, utm_content: content, utm_term: term,
});

describe("normalize", () => {
  it("lowercases and replaces spaces with underscores", () => {
    expect(normalize("Newsletter Email")).toBe("newsletter_email");
  });
  it("strips accents and stray characters", () => {
    expect(normalize("  Campaña Navidad!! 2026 ")).toBe("campana_navidad_2026");
  });
  it("keeps hyphens and dots", () => {
    expect(normalize("e-mail")).toBe("e-mail");
    expect(normalize("m.facebook.com")).toBe("m.facebook.com");
  });
});

describe("classify — GA4 default channel group", () => {
  const cases: [string, string, string, string][] = [
    ["google", "cpc", "", "Paid Search"],
    ["facebook", "paid_social", "", "Paid Social"],
    ["instagram", "cpc", "", "Paid Social"],
    ["youtube", "cpv", "", "Paid Video"],
    ["amazon", "cpc", "", "Paid Shopping"],
    ["newsletter", "cpc", "black_friday_shopping", "Paid Shopping"],
    ["criteo", "display", "", "Display"],
    ["criteo", "cpm", "", "Display"],
    ["criteo", "retargeting", "", "Paid Other"],
    ["facebook", "social", "", "Organic Social"],
    ["mastodon", "social", "", "Organic Social"],
    ["youtube", "referral", "", "Organic Video"],
    ["google", "organic", "", "Organic Search"],
    ["partner", "referral", "", "Referral"],
    ["newsletter_email", "email", "", "Email"],
    ["email", "newsletter", "", "Email"],
    ["awin", "affiliate", "", "Affiliates"],
    ["spotify", "audio", "", "Audio"],
    ["sms", "text", "", "SMS"],
    ["onesignal", "web_push", "", "Mobile Push Notifications"],
    ["any", "any", "spring cross-network", "Cross-network"],
    ["mailchimp", "newsletter_email", "", "Unassigned"],
    ["mailchimp", "mail", "", "Unassigned"],
  ];
  it.each(cases)("%s / %s (%s) → %s", (s, m, c, expected) => {
    expect(classify(s, m, c).channel).toBe(expected);
  });
});

describe("check", () => {
  it("builds the final URL with normalized values", () => {
    const r = check("https://example.com/sale", v("Newsletter Email", "Email", "Winter Sale 2026"));
    expect(r.status).toBe("ok");
    expect(r.classification?.channel).toBe("Email");
    expect(r.finalUrl).toBe(
      "https://example.com/sale?utm_source=newsletter_email&utm_medium=email&utm_campaign=winter_sale_2026",
    );
    expect(r.corrections.map((c) => c.field)).toEqual(["utm_source", "utm_medium", "utm_campaign"]);
  });

  it("flags Unassigned and suggests a fix", () => {
    const r = check("https://example.com", v("Mailchimp", "Newsletter Email", "x"));
    expect(r.status).toBe("bad");
    expect(r.suggestion).toBe("email");
  });

  it("adds https:// and keeps existing query and hash", () => {
    const r = check("example.com/p?id=3#top", v("google", "cpc", "brand"));
    expect(r.finalUrl).toBe("https://example.com/p?id=3&utm_source=google&utm_medium=cpc&utm_campaign=brand#top");
    expect(r.corrections[0].field).toBe("url");
  });

  it("replaces UTMs already in the URL", () => {
    const r = check("https://example.com/?utm_source=old&utm_medium=old", v("google", "cpc", "brand"));
    expect(r.finalUrl).toBe("https://example.com/?utm_source=google&utm_medium=cpc&utm_campaign=brand");
  });

  it("marks invalid URLs as bad", () => {
    expect(check("not a url", v("google", "cpc")).status).toBe("bad");
  });

  it("warns when the campaign is missing", () => {
    expect(check("https://example.com", v("google", "cpc")).missingCampaign).toBe(true);
  });
});
