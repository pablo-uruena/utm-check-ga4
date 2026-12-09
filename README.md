# UTM Check · GA4

[![CI](https://github.com/pablo-uruena/utm-check-ga4/actions/workflows/ci.yml/badge.svg)](https://github.com/pablo-uruena/utm-check-ga4/actions/workflows/ci.yml)

**Stop finding out in GA4 that your campaign landed in _Unassigned_.**

**Live:** https://utm-check-ga4.vercel.app

![UTM Check: a medium GA4 doesn't recognize turns red, the fix turns it green](docs/demo.gif)

A UTM builder that tells you, before launch, which **GA4 default channel group** your campaign URL will be classified into — and fixes the formatting for you.

🇪🇸 [Versión en español más abajo](#español)

## What it does

- **Normalizes values as you type**: lowercase, no accents, spaces → `_`. `Newsletter Email` becomes `newsletter_email`.
- **Predicts the GA4 channel** using the rules of Google's default channel group, in the same order GA4 evaluates them.
- **Green / red verdict**: green when the URL lands in a real channel, red when it will show up as **Unassigned** or the URL is invalid.
- **Explains why** (which rule matched) and **suggests the fix** for common mistakes, e.g. `utm_medium=newsletter` → `email`.
- Keeps existing query strings and `#hash`, replaces old UTMs, adds `https://` when missing.
- English / Spanish UI. 100% client-side: no backend, nothing is stored or sent anywhere.

## A classic mistake it catches

| utm_source | utm_medium | GA4 channel |
|---|---|---|
| `newsletter_email` | `email` | ✅ Email |
| `mailchimp` | `newsletter_email` | ❌ Unassigned |

GA4 only assigns the Email channel when the source or medium is exactly `email`, `e-mail`, `e_mail` or `e mail`.

## Why lowercase if GA4 rules are case-insensitive?

Channel rules ignore case, but your **source / medium / campaign reports don't**: `Newsletter` and `newsletter` show up as two different rows. Normalizing keeps reports clean.

## Rules

Logic lives in [`lib/rules.ts`](lib/rules.ts) and follows Google's [[GA4] Default channel group](https://support.google.com/analytics/answer/9756891) for manually tagged traffic. Source categories in [`lib/sources.ts`](lib/sources.ts) are a curated subset of Google's official list — PRs adding sources are welcome.

Limitations: Google Ads auto-tagging (gclid) and platform-specific rules (DV360, SA360, Merchant Center) are out of scope; this checks manual UTMs. Custom/primary channel groups in your property may differ from the default.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # rule tests (Vitest)
```

Built with Next.js, deployed on Vercel.

## Roadmap

- Bulk validation: paste a CSV / list of URLs and get a green/red report
- Per-client naming conventions (allowed sources/mediums), shareable via URL
- `/api/check` endpoint for Google Sheets, n8n or other automations

---

## Español

**Deja de descubrir en GA4 que tu campaña estaba en _Unassigned_.**

Generador de UTMs que te dice, antes de lanzar la campaña, en qué canal de la **agrupación de canales predeterminada de GA4** va a caer tu URL, y corrige el formato automáticamente.

- Normaliza mientras escribes: minúsculas, sin acentos, espacios → `_`.
- Predice el canal de GA4 siguiendo las reglas oficiales de Google y en el mismo orden.
- Verde si la URL cae en un canal; rojo si saldrá como **Unassigned** o la URL no es válida.
- Explica qué regla se ha aplicado y sugiere la corrección (por ejemplo, `utm_medium=newsletter` → `email`).
- Interfaz en inglés y español. Todo se ejecuta en el navegador: no se guarda ni se envía nada.

## License

MIT — made by [analyticsmaniac](https://analyticsmaniac.com).
