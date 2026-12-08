/**
 * Source categories used by GA4's default channel group.
 *
 * Curated subset of Google's official source-category list (linked from
 * https://support.google.com/analytics/answer/9756891). Values are compared
 * after normalization (lowercase). PRs adding sources are welcome.
 */
export const SEARCH = new Set([
  "google", "bing", "yahoo", "duckduckgo", "baidu", "yandex", "ecosia", "naver",
  "ask", "aol", "qwant", "startpage", "seznam", "search.yahoo.com", "google.com", "bing.com",
]);

export const SOCIAL = new Set([
  "facebook", "fb", "facebook.com", "m.facebook.com", "l.facebook.com", "lm.facebook.com",
  "instagram", "ig", "instagram.com", "l.instagram.com",
  "linkedin", "linkedin.com", "lnkd.in",
  "twitter", "twitter.com", "x", "x.com", "t.co",
  "tiktok", "tiktok.com", "pinterest", "pinterest.com", "reddit", "reddit.com",
  "threads", "threads.net", "whatsapp", "whatsapp.com", "snapchat", "quora", "tumblr", "discord", "telegram",
]);

export const VIDEO = new Set([
  "youtube", "youtube.com", "m.youtube.com", "vimeo", "vimeo.com", "dailymotion", "twitch", "twitch.tv",
]);

export const SHOPPING = new Set([
  "amazon", "amazon.com", "amazon.es", "ebay", "ebay.com", "etsy", "walmart", "shopify",
  "google_shopping", "shopping.google.com", "aliexpress", "mercadolibre",
]);
