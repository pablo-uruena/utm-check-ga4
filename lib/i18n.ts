import type { RuleId } from "./rules";

export type Lang = "en" | "es";

type Dict = {
  title: string;
  subtitle: string;
  tryExample: string;
  exOk: string;
  exBad: string;
  exMeta: string;
  destUrl: string;
  urlPlaceholder: string;
  normalizeHint: string;
  statusOk: string;
  statusBad: string;
  statusEmpty: string;
  predicted: string;
  emptyWhy: string;
  invalidUrl: string;
  tryMedium: string;
  keepAsSource: (v: string) => string;
  noFix: string;
  finalUrl: string;
  copy: string;
  copied: string;
  correctionsTitle: string;
  missingCampaign: string;
  warning: string;
  rulesTitle: string;
  rulesFootnote: string;
  rulesLink: string;
  github: string;
  madeBy: string;
  rules: Record<RuleId, (s: string, m: string) => string>;
};

const PAID_EN = "contains a paid value (cpc, ppc, paid…)";
const PAID_ES = "contiene un valor de pago (cpc, ppc, paid…)";

export const dict: Record<Lang, Dict> = {
  en: {
    title: "Build your campaign URL and check how GA4 will read it",
    subtitle:
      "Normalizes your values (lowercase, no spaces or accents) and predicts the GA4 default channel group before you launch.",
    tryExample: "Try an example:",
    exOk: "Well-tagged newsletter",
    exBad: "Newsletter that ends up Unassigned",
    exMeta: "Meta Ads with capitals",
    destUrl: "Destination URL",
    urlPlaceholder: "https://www.yourstore.com/sale",
    normalizeHint: "Type however you like: “Newsletter Email” is saved as",
    statusOk: "Correctly tagged for GA4",
    statusBad: "GA4 won't classify this correctly",
    statusEmpty: "Missing parameters",
    predicted: "Predicted GA4 channel:",
    emptyWhy: "Fill in utm_source and utm_medium to see how GA4 will classify the visit.",
    invalidUrl: "The destination URL is not valid.",
    tryMedium: "Try",
    keepAsSource: (v) => `To keep “${v}”, put it in utm_source or utm_campaign.`,
    noFix: "Use a medium GA4 recognizes: email, cpc, social, display, affiliate or referral.",
    finalUrl: "Final URL",
    copy: "Copy URL",
    copied: "Copied",
    correctionsTitle: "Corrections applied",
    missingCampaign: "No utm_campaign: the campaign will show as (not set) in GA4.",
    warning: "Note:",
    rulesTitle: "Which utm_medium GA4 expects for each channel",
    rulesFootnote:
      "Based on Google's GA4 default channel group definition. Source lists are a curated subset of Google's official list.",
    rulesLink: "Google's definition",
    github: "GitHub",
    madeBy: "Open source by",
    rules: {
      crossNetwork: () => "The campaign name contains “cross-network”.",
      paidShopping: () => `Shopping source or campaign, and the medium ${PAID_EN}.`,
      paidSearch: (s) => `“${s}” is a search engine and the medium ${PAID_EN}.`,
      paidSocial: (s) => `“${s}” is a social network and the medium ${PAID_EN}.`,
      paidVideo: (s) => `“${s}” is a video platform and the medium ${PAID_EN}.`,
      display: (_s, m) => `The medium “${m}” is in GA4's Display list.`,
      paidOther: () => "The medium is paid, but the source isn't a known search, social or video site.",
      organicShopping: () => "Shopping source or campaign without a paid medium.",
      organicSocial: () => "Social source or “social” medium without a paid value.",
      organicVideo: () => "Video source, or a medium that contains “video”.",
      organicSearch: () => "Search engine source or medium “organic”.",
      aiAssistant: () => "Medium “ai-assistant”.",
      referral: (_s, m) => `Medium “${m}”.`,
      email: () => "The source or medium is exactly “email” (or e-mail / e_mail).",
      affiliates: () => "Medium “affiliate”.",
      audio: () => "Medium “audio”.",
      sms: () => "Source or medium “sms”.",
      push: () => "Medium ends in “push” or contains “mobile” / “notification”.",
      unassigned: (s, m) =>
        `No GA4 rule recognizes medium “${m}” with source “${s}”. The session will show up as Unassigned.`,
    },
  },
  es: {
    title: "Crea la URL de campaña y comprueba cómo la va a leer GA4",
    subtitle:
      "Normaliza los valores (minúsculas, sin espacios ni acentos) y predice el canal de la agrupación predeterminada de GA4 antes de lanzar la campaña.",
    tryExample: "Probar un ejemplo:",
    exOk: "Newsletter bien etiquetada",
    exBad: "Newsletter que acaba en Unassigned",
    exMeta: "Meta Ads con mayúsculas",
    destUrl: "URL de destino",
    urlPlaceholder: "https://www.tutienda.com/rebajas",
    normalizeHint: "Escribe como quieras: «Newsletter Email» se guarda como",
    statusOk: "Bien etiquetada para GA4",
    statusBad: "GA4 no la va a clasificar bien",
    statusEmpty: "Faltan parámetros",
    predicted: "Canal previsto en GA4:",
    emptyWhy: "Rellena utm_source y utm_medium para ver cómo lo clasificará GA4.",
    invalidUrl: "La URL de destino no es válida.",
    tryMedium: "Prueba con",
    keepAsSource: (v) => `Si quieres conservar «${v}», ponlo en utm_source o utm_campaign.`,
    noFix: "Usa un medium que GA4 reconozca: email, cpc, social, display, affiliate o referral.",
    finalUrl: "URL final",
    copy: "Copiar URL",
    copied: "Copiada",
    correctionsTitle: "Correcciones aplicadas",
    missingCampaign: "Sin utm_campaign, la campaña aparecerá como (not set) en GA4.",
    warning: "Aviso:",
    rulesTitle: "Qué utm_medium espera GA4 para cada canal",
    rulesFootnote:
      "Basado en la definición de la agrupación de canales predeterminada de GA4 (Google). Las listas de fuentes son un subconjunto de la lista oficial.",
    rulesLink: "Definición de Google",
    github: "GitHub",
    madeBy: "Open source por",
    rules: {
      crossNetwork: () => "La campaña contiene «cross-network».",
      paidShopping: () => `Fuente o campaña de shopping y el medium ${PAID_ES}.`,
      paidSearch: (s) => `«${s}» es un buscador y el medium ${PAID_ES}.`,
      paidSocial: (s) => `«${s}» es una red social y el medium ${PAID_ES}.`,
      paidVideo: (s) => `«${s}» es una plataforma de vídeo y el medium ${PAID_ES}.`,
      display: (_s, m) => `El medium «${m}» está en la lista de Display de GA4.`,
      paidOther: () => "El medium es de pago, pero la fuente no es un buscador, red social ni vídeo conocidos.",
      organicShopping: () => "Fuente o campaña de shopping sin medium de pago.",
      organicSocial: () => "Fuente de red social o medium «social» sin valor de pago.",
      organicVideo: () => "Fuente de vídeo o medium que contiene «video».",
      organicSearch: () => "Buscador o medium «organic».",
      aiAssistant: () => "Medium «ai-assistant».",
      referral: (_s, m) => `Medium «${m}».`,
      email: () => "La fuente o el medium es exactamente «email» (o e-mail / e_mail).",
      affiliates: () => "Medium «affiliate».",
      audio: () => "Medium «audio».",
      sms: () => "Fuente o medium «sms».",
      push: () => "Medium que acaba en «push» o contiene «mobile» / «notification».",
      unassigned: (s, m) =>
        `Ninguna regla de GA4 reconoce el medium «${m}» con la fuente «${s}». La sesión aparecerá como Unassigned.`,
    },
  },
};

export const CHEATSHEET: Record<Lang, { channel: string; values: string }[]> = {
  en: [
    { channel: "Email", values: "email · e-mail · e_mail" },
    { channel: "Paid Social", values: "social source + cpc · paid_social · retargeting" },
    { channel: "Organic Social", values: "social · social-media · sm" },
    { channel: "Paid Search", values: "search source + cpc · ppc · paid_search" },
    { channel: "Display", values: "display · banner · cpm · interstitial" },
    { channel: "Affiliates · Referral · SMS · Push", values: "affiliate · referral · sms · push" },
  ],
  es: [
    { channel: "Email", values: "email · e-mail · e_mail" },
    { channel: "Paid Social", values: "red social + cpc · paid_social · retargeting" },
    { channel: "Organic Social", values: "social · social-media · sm" },
    { channel: "Paid Search", values: "buscador + cpc · ppc · paid_search" },
    { channel: "Display", values: "display · banner · cpm · interstitial" },
    { channel: "Affiliates · Referral · SMS · Push", values: "affiliate · referral · sms · push" },
  ],
};
