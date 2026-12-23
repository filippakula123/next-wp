export const GA4_ID = "G-8JQS28X4VG";
export const CONSENT_KEY = "luzik-cookie-consent-v1";
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000;
export const CONSENT_SETTINGS_EVENT = "luzik:cookie-settings";

export type CookieConsent = { analytics: boolean; marketing: boolean; maps: boolean };
export const NO_CONSENT: CookieConsent = { analytics: false, marketing: false, maps: false };
export const ALL_CONSENT: CookieConsent = { analytics: true, marketing: true, maps: true };

export function consentSignals(consent: CookieConsent) {
  return {
    analytics_storage: consent.analytics ? "granted" : "denied",
    ad_storage: consent.marketing ? "granted" : "denied",
    ad_user_data: consent.marketing ? "granted" : "denied",
    ad_personalization: consent.marketing ? "granted" : "denied",
  };
}

export function parseConsent(raw: string | null, now = Date.now()): CookieConsent | null {
  try {
    const saved = JSON.parse(raw ?? "null");
    if (!saved || saved.version !== 1 || typeof saved.savedAt !== "number" ||
      !Number.isFinite(saved.savedAt) || saved.savedAt > now || now - saved.savedAt >= CONSENT_MAX_AGE ||
      typeof saved.analytics !== "boolean" || typeof saved.marketing !== "boolean" || typeof saved.maps !== "boolean") return null;
    return { analytics: saved.analytics, marketing: saved.marketing, maps: saved.maps };
  } catch { return null; }
}

const publicPages: Record<string, string> = {
  "/": "Strona główna", "/kursy-prawa-jazdy": "Kursy prawa jazdy",
  "/kursy-prawa-jazdy-kategorii-b": "Kategoria B", "/kursy-prawa-jazdy-kategorii-b-automat": "Kategoria B automat",
  "/kursy-prawa-jazdy-kategorii-a": "Kategoria A", "/kursy-prawa-jazdy-kategorii-a1": "Kategoria A1",
  "/kursy-prawa-jazdy-kategorii-a2": "Kategoria A2", "/kursy-prawa-jazdy-kategorii-am": "Kategoria AM",
  "/jazdy-doszkalajace": "Jazdy doszkalające", "/ekspresowy-kurs-prawa-jazdy-kielce": "Kurs ekspresowy",
  "/badania-lekarskie-na-prawo-jazdy-kielce": "Badania lekarskie", "/cennik": "Cennik", "/kontakt": "Kontakt",
  "/o-nas": "O nas", "/szkola-jazdy-luzik-instruktorzy": "Instruktorzy", "/galeria": "Galeria", "/blog": "Blog",
  "/polityka-prywatnosci": "Polityka prywatności", "/dziekujemy-za-zgloszenie": "Potwierdzenie zgłoszenia",
  "/dziekujemy-za-kontakt": "Potwierdzenie kontaktu", "/posts": "Archiwum bloga",
};

export function safePage(pathname: string, origin: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const known = Object.hasOwn(publicPages, path);
  // Never send arbitrary slugs, instructor names, query strings, hashes or document.title.
  const safePath = known ? path : path.startsWith("/team/") ? "/team/profil" : "/artykul-lub-podstrona";
  return {
    page_location: new URL(safePath === "/" ? "/" : `${safePath}/`, origin).href,
    page_title: known ? publicPages[path] : safePath === "/team/profil" ? "Profil instruktora" : "Artykuł lub podstrona",
  };
}

export function classifyLink(href: string, registration: boolean): "click_registration" | "click_phone" | "click_email" | "click_maps" | "click_social" | null {
  if (/^tel:/i.test(href)) return "click_phone";
  if (/^mailto:/i.test(href)) return "click_email";
  if (registration || href === "#zapisy") return "click_registration";
  try {
    const url = new URL(href);
    if (!/^https?:$/.test(url.protocol)) return null;
    const host = url.hostname.toLowerCase();
    const on = (domain: string) => host === domain || host.endsWith(`.${domain}`);
    if (on("maps.app.goo.gl") || on("maps.google.com") || (on("google.com") && url.pathname.startsWith("/maps")) || (host === "goo.gl" && url.pathname.startsWith("/maps/"))) return "click_maps";
    if (["facebook.com", "instagram.com", "tiktok.com", "youtube.com", "youtu.be", "linkedin.com"].some(on)) return "click_social";
  } catch { /* Relative link, not an external destination. */ }
  return null;
}

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  "ga-disable-G-8JQS28X4VG"?: boolean;
};
type EventName = ReturnType<typeof classifyLink> | "page_view" | "view_pricing" | "generate_lead" | "luzik_popup_view" | "luzik_popup_form_start" | "luzik_popup_offer_select";
type LeadDetails = { form_id: "luzik_popup" | "luzik_contact"; lead_page_type: "page" | "blog_post"; lead_service: "none" | "category_b" | "category_b_automatic" | "refresher_lessons" };

let current: CookieConsent | null = null;
let initialized = false;
let tagStarted = false;
let lastPath: string | null = null;
let previousLocation: string | undefined;
const listeners = new Set<() => void>();
const target = () => window as AnalyticsWindow;
const gtag = (...args: unknown[]) => {
  try { target().gtag?.(...args); } catch { /* Analytics must never interrupt a form or navigation. */ }
};

export const getCookieConsent = () => current;
export const getServerCookieConsent = () => null;
export function subscribeCookieConsent(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function notify() { for (const listener of listeners) listener(); }

function readConsent() {
  try { return parseConsent(localStorage.getItem(CONSENT_KEY)); } catch { return null; }
}

function clearGoogleCookies(analytics: boolean, marketing: boolean) {
  try {
    const names = document.cookie.split(";").map(part => part.trim().split("=")[0]);
    for (const name of names) {
      if ((!analytics && /^_(ga(?:_|$)|gid$|gat(?:_|$))/.test(name)) || (!marketing && /^_gcl(?:_|$)/.test(name))) {
        const domains = ["", `; Domain=${location.hostname}`, `; Domain=.${location.hostname}`, "; Domain=.luzikkielce.pl"];
        for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
  } catch { /* Browsers may disable cookie access altogether. */ }
}

function enabledHost() {
  return /^(www\.)?luzikkielce\.pl$/.test(location.hostname) || process.env.NEXT_PUBLIC_GA4_TEST_MODE === "true";
}

function initialReferrer() {
  try {
    const url = new URL(document.referrer);
    return url.origin === location.origin ? safePage(url.pathname, url.origin).page_location : `${url.origin}/`;
  } catch { return ""; }
}

function applyConsent(value: CookieConsent | null) {
  const next = value ?? NO_CONSENT;
  const was = current;
  const hadTag = tagStarted;
  current = value;
  target()[`ga-disable-${GA4_ID}`] = !next.analytics || !enabledHost();
  gtag("consent", "update", consentSignals(next));
  clearGoogleCookies(next.analytics, next.marketing);

  // Basic mode: do not download any tag until analytics consent exists.
  if (next.analytics && enabledHost() && !tagStarted) {
    tagStarted = true;
    previousLocation = initialReferrer();
    gtag("js", new Date());
    gtag("config", GA4_ID, {
      send_page_view: false,
      allow_google_signals: next.marketing,
      allow_ad_personalization_signals: next.marketing,
      ...safePage(location.pathname, location.origin), page_referrer: previousLocation,
    });
    const script = document.createElement("script");
    script.id = "luzik-ga4";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    document.head.appendChild(script);
  }
  if (!next.analytics) lastPath = null;
  notify();
  // Unloading a running tag cannot reliably remove its listeners. Reload with the saved
  // denied state to guarantee no tag is installed in the new document.
  if (hadTag && (was?.analytics && !next.analytics || was?.marketing && !next.marketing)) location.reload();
  else if (hadTag && next.analytics && was?.marketing !== next.marketing) {
    gtag("set", { allow_google_signals: next.marketing, allow_ad_personalization_signals: next.marketing });
  }
}

export function initializeAnalytics() {
  if (initialized) return;
  initialized = true;
  const w = target();
  w.dataLayer ??= [];
  // Google tag expects the standard arguments-object dataLayer command format.
  // eslint-disable-next-line prefer-rest-params
  w.gtag = function () { w.dataLayer?.push(arguments); };
  gtag("consent", "default", consentSignals(NO_CONSENT));
  applyConsent(readConsent());
  window.addEventListener("storage", event => {
    if (event.key === CONSENT_KEY || event.key === null) applyConsent(readConsent());
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    // History restore can reopen a full document from the back/forward cache.
    applyConsent(readConsent());
    lastPath = null;
    trackPageView(location.pathname);
  });
}

export function saveCookieConsent(value: CookieConsent) {
  initializeAnalytics();
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), ...value })); } catch { /* In-memory fallback. */ }
  applyConsent(value);
}

export function openCookieSettings() { window.dispatchEvent(new Event(CONSENT_SETTINGS_EVENT)); }

function sendEvent(name: NonNullable<EventName>, parameters?: LeadDetails) {
  if (!current?.analytics || !tagStarted) return;
  const page = safePage(location.pathname, location.origin);
  gtag("event", name, { ...page, page_referrer: previousLocation ?? "", ...parameters, send_to: GA4_ID, transport_type: "beacon" });
}

export function trackPageView(pathname: string) {
  if (!current?.analytics || !tagStarted) return;
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === lastPath) return;
  if (lastPath !== null) previousLocation = safePage(lastPath, location.origin).page_location;
  lastPath = path;
  const page = safePage(path, location.origin);
  gtag("set", { ...page, page_referrer: previousLocation ?? "" });
  sendEvent("page_view");
  if (path === "/cennik") sendEvent("view_pricing");
}

export function trackLink(href: string, registration: boolean) {
  const event = classifyLink(href, registration);
  if (event) sendEvent(event);
}

export function trackLead(event: "generate_lead" | "luzik_popup_view" | "luzik_popup_form_start" | "luzik_popup_offer_select", details: LeadDetails) {
  sendEvent(event, details);
}
