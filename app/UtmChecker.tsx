"use client";

import { useEffect, useMemo, useState } from "react";
import { check, UTM_FIELDS, type UtmField, type UtmValues } from "@/lib/rules";
import { CHEATSHEET, dict, type Lang } from "@/lib/i18n";

const EMPTY: UtmValues = { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", utm_term: "" };

const PLACEHOLDERS: Record<UtmField, string> = {
  utm_source: "google, facebook, newsletter",
  utm_medium: "cpc, email, social",
  utm_campaign: "black_friday_2026",
  utm_content: "banner_header",
  utm_term: "running_shoes",
};

export default function UtmChecker() {
  const [lang, setLang] = useState<Lang>("en");
  const [url, setUrl] = useState("");
  const [values, setValues] = useState<UtmValues>(EMPTY);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = (() => {
      try {
        return localStorage.getItem("utm-check-lang");
      } catch {
        return null;
      }
    })();
    if (saved === "en" || saved === "es") setLang(saved);
    else if (navigator.language?.toLowerCase().startsWith("es")) setLang("es");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("utm-check-lang", lang);
    } catch {}
  }, [lang]);

  const t = dict[lang];
  const r = useMemo(() => check(url, values), [url, values]);

  const setField = (f: UtmField, v: string) => {
    setValues((prev) => ({ ...prev, [f]: v }));
    setCopied(false);
  };
  const example = (u: string, v: Partial<UtmValues>) => {
    setUrl(u);
    setValues({ ...EMPTY, ...v });
    setCopied(false);
  };

  const s = r.normalized.utm_source;
  const m = r.normalized.utm_medium;
  let why = t.emptyWhy;
  if (r.status === "bad" && !r.urlValid && url.trim()) why = t.invalidUrl;
  else if (r.classification) why = t.rules[r.classification.rule](s, m);

  const statusTitle = r.status === "ok" ? t.statusOk : r.status === "bad" ? t.statusBad : t.statusEmpty;
  const showUnassignedHelp = r.classification?.channel === "Unassigned";

  const copy = async () => {
    if (!r.finalUrl) return;
    try {
      await navigator.clipboard.writeText(r.finalUrl);
      setCopied(true);
    } catch {}
  };

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
              <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
            </svg>
          </span>
          <span className="brand-name">UTM Check</span>
          <span className="pill">GA4</span>
        </div>
        <nav className="nav">
          <div className="lang" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
            <button type="button" aria-pressed={lang === "es"} onClick={() => setLang("es")}>ES</button>
          </div>
          <a href="https://github.com/pablo-uruena/utm-check-ga4" target="_blank" rel="noreferrer">{t.github}</a>
        </nav>
      </header>

      <main className="main">
        <h1>{t.title}</h1>
        <p className="subtitle">{t.subtitle}</p>

        <div className="examples">
          <span>{t.tryExample}</span>
          <button type="button" onClick={() => example("https://www.example.com/sale", { utm_source: "Newsletter Email", utm_medium: "Email", utm_campaign: "Winter Sale 2026" })}>{t.exOk}</button>
          <button type="button" onClick={() => example("https://www.example.com/sale", { utm_source: "Mailchimp", utm_medium: "Newsletter Email", utm_campaign: "Winter Sale 2026" })}>{t.exBad}</button>
          <button type="button" onClick={() => example("www.example.com/shoes", { utm_source: "Facebook", utm_medium: "Paid Social", utm_campaign: "Prospecting Q1", utm_content: "Video 15s" })}>{t.exMeta}</button>
        </div>

        <div className="columns">
          <section className="card form" aria-label="UTM parameters">
            <div className="field">
              <label htmlFor="f-url">{t.destUrl}</label>
              <input id="f-url" value={url} placeholder={t.urlPlaceholder} onChange={(e) => { setUrl(e.target.value); setCopied(false); }} inputMode="url" autoComplete="off" spellCheck={false} />
            </div>
            <div className="grid2">
              {UTM_FIELDS.slice(0, 2).map((f) => (
                <Field key={f} f={f} value={values[f]} onChange={setField} required />
              ))}
            </div>
            <Field f="utm_campaign" value={values.utm_campaign} onChange={setField} />
            <div className="grid2">
              {UTM_FIELDS.slice(3).map((f) => (
                <Field key={f} f={f} value={values[f]} onChange={setField} />
              ))}
            </div>
            <p className="hint">{t.normalizeHint} <code>newsletter_email</code>.</p>
          </section>

          <section className="results" aria-label="Result" aria-live="polite">
            <div className={`status status-${r.status}`}>
              <div className="status-head">
                <span className="status-icon" aria-hidden="true">
                  {r.status === "ok" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                  {r.status === "bad" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M7 7l10 10M17 7L7 17" /></svg>}
                  {r.status === "empty" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M7 12h10" /></svg>}
                </span>
                <div>
                  <div className="status-title">{statusTitle}</div>
                  <div className="status-channel">{t.predicted} <strong>{r.classification?.channel ?? "—"}</strong></div>
                </div>
              </div>
              <p className="why">{why}</p>
              {showUnassignedHelp && (
                <div className="fix">
                  {r.suggestion ? (
                    <>
                      {t.tryMedium} <code>utm_medium={r.suggestion}</code>.{" "}
                      {r.suggestion === "email" && t.keepAsSource(m)}
                    </>
                  ) : (
                    t.noFix
                  )}
                </div>
              )}
            </div>

            <div className="card">
              <div className="url-head">
                <span className="label">{t.finalUrl}</span>
                <button type="button" className="copy" onClick={copy} disabled={!r.finalUrl}>{copied ? t.copied : t.copy}</button>
              </div>
              <div className="final-url">{r.finalUrl ?? "—"}</div>
              {r.corrections.length > 0 && (
                <div className="corrections">
                  <span className="label">{t.correctionsTitle}</span>
                  <ul>
                    {r.corrections.map((c) => (
                      <li key={c.field}>
                        <span className="c-field">{c.field}</span>
                        <code className="c-from">{c.from}</code>
                        <span aria-hidden="true">→</span>
                        <code className="c-to">{c.to || "(empty)"}</code>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {r.missingCampaign && <p className="warn"><strong>{t.warning}</strong> {t.missingCampaign}</p>}
            </div>
          </section>
        </div>

        <section className="cheatsheet" aria-label={t.rulesTitle}>
          <h2>{t.rulesTitle}</h2>
          <div className="cheat-grid">
            {CHEATSHEET[lang].map((c) => (
              <div key={c.channel} className="cheat">
                <div className="cheat-name">{c.channel}</div>
                <div className="cheat-values">{c.values}</div>
              </div>
            ))}
          </div>
          <p className="foot">
            {t.rulesFootnote}{" "}
            <a href="https://support.google.com/analytics/answer/9756891" target="_blank" rel="noreferrer">{t.rulesLink}</a>
          </p>
        </section>
      </main>

      <footer className="footer">
        {t.madeBy} <a href="https://analyticsmaniac.com" target="_blank" rel="noreferrer">analyticsmaniac</a>
      </footer>
    </div>
  );
}

function Field({ f, value, onChange, required }: { f: UtmField; value: string; onChange: (f: UtmField, v: string) => void; required?: boolean }) {
  return (
    <div className="field">
      <label htmlFor={`f-${f}`}>
        {f} {required && <span className="req" aria-hidden="true">*</span>}
      </label>
      <input id={`f-${f}`} value={value} placeholder={PLACEHOLDERS[f]} onChange={(e) => onChange(f, e.target.value)} autoComplete="off" spellCheck={false} />
    </div>
  );
}
