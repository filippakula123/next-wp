import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ALL_CONSENT, CONSENT_MAX_AGE, NO_CONSENT, classifyLink, consentSignals, parseConsent, safePage } from "@/lib/luzik-analytics";

describe("Luzik consent and privacy helpers", () => {
  it("denies all four Google signals by default; scopes analytics and marketing independently", () => {
    expect(consentSignals(NO_CONSENT)).toEqual({ analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    expect(consentSignals({ ...NO_CONSENT, analytics: true })).toEqual({ analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    expect(Object.values(consentSignals(ALL_CONSENT))).toEqual(Array(4).fill("granted"));
    expect(consentSignals({ ...NO_CONSENT, maps: true })).toEqual(consentSignals(NO_CONSENT));
  });
  it("rejects malformed, future, stale and unversioned choices", () => {
    const now = 1_800_000_000_000;
    const saved = { version: 1, savedAt: now, ...ALL_CONSENT };
    expect(parseConsent(JSON.stringify(saved), now)).toEqual(ALL_CONSENT);
    for (const raw of [null, "invalid", "{}", JSON.stringify({ ...saved, version: 2 }), JSON.stringify({ ...saved, savedAt: now + 1 }), JSON.stringify({ ...saved, savedAt: now - CONSENT_MAX_AGE }), JSON.stringify({ ...saved, marketing: "true" })]) expect(parseConsent(raw, now)).toBeNull();
  });
  it("avoids personal names and dynamic URL slugs", () => {
    const origin = "https://luzikkielce.pl";
    expect(safePage("/cennik/", origin)).toEqual({ page_location: `${origin}/cennik/`, page_title: "Cennik" });
    expect(safePage("/team/anna-kowalska/", origin).page_location).toBe(`${origin}/team/profil/`);
    expect(safePage("/jan@example.com/", origin).page_location).not.toContain("example.com");
    expect(safePage("/anna-123456789/", origin).page_title).toBe("Artykuł lub podstrona");
  });
  it("classifies links without returning their actual href or contact details", () => {
    expect(classifyLink("tel:+48123456789", false)).toBe("click_phone");
    expect(classifyLink("mailto:biuro@example.com", false)).toBe("click_email");
    expect(classifyLink("/kontakt/", true)).toBe("click_registration");
    expect(classifyLink("#zapisy", false)).toBe("click_registration");
    expect(classifyLink("https://maps.app.goo.gl/abc", false)).toBe("click_maps");
    expect(classifyLink("https://www.google.com/maps/d/viewer?mid=abc", false)).toBe("click_maps");
    expect(classifyLink("https://www.instagram.com/luzik/", false)).toBe("click_social");
    expect(classifyLink("https://facebook.com.attacker.test/", false)).toBeNull();
    expect(classifyLink("/kontakt/", false)).toBeNull();
  });
});

describe("GA4 basic mode lifecycle", () => {
  const origin = "https://luzikkielce.pl";
  const append = vi.fn();
  const reload = vi.fn();
  const storage = new Map<string, string>();
  const location = { hostname: "luzikkielce.pl", origin, pathname: "/", search: "?email=private@example.com", reload };
  let mockWindow: { dataLayer?: ArrayLike<unknown>[]; [key: string]: unknown };

  beforeEach(() => {
    vi.resetModules();
    storage.clear(); append.mockReset(); reload.mockReset(); location.pathname = "/";
    mockWindow = { addEventListener: vi.fn() };
    vi.stubGlobal("window", mockWindow);
    vi.stubGlobal("location", location);
    vi.stubGlobal("document", { cookie: "", referrer: "https://example.com/?email=private@example.com", createElement: () => ({}), head: { appendChild: append } });
    vi.stubGlobal("localStorage", { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) });
  });
  afterEach(() => vi.unstubAllGlobals());

  const commands = () => mockWindow.dataLayer?.map(args => Array.from(args)) ?? [];
  const events = () => commands().filter(args => args[0] === "event");

  it("never loads or queues measurement before a choice or after reject/marketing-only consent", async () => {
    const a = await import("@/lib/luzik-analytics");
    a.initializeAnalytics(); a.trackPageView("/"); a.trackLink("tel:123456789", false);
    expect(commands()[0]).toEqual(["consent", "default", consentSignals(NO_CONSENT)]);
    a.saveCookieConsent(NO_CONSENT); a.trackPageView("/");
    a.saveCookieConsent({ ...NO_CONSENT, marketing: true }); a.trackLink("mailto:private@example.com", false);
    expect(append).not.toHaveBeenCalled(); expect(events()).toEqual([]);
    a.saveCookieConsent({ ...NO_CONSENT, analytics: true });
    expect(append).toHaveBeenCalledTimes(1); expect(reload).not.toHaveBeenCalled();
  });

  it("restores analytics-only choice before loading one correct tag and measures each navigation once", async () => {
    const a = await import("@/lib/luzik-analytics");
    storage.set(a.CONSENT_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), ...NO_CONSENT, analytics: true }));
    a.initializeAnalytics(); a.initializeAnalytics();
    expect(commands().slice(0, 3).map(command => command.slice(0, 2))).toEqual([["consent", "default"], ["consent", "update"], ["js", expect.any(Date)]]);
    expect(commands()[1][2]).toEqual(consentSignals({ ...NO_CONSENT, analytics: true }));
    expect(append).toHaveBeenCalledTimes(1);
    expect(append.mock.calls[0][0].src).toBe("https://www.googletagmanager.com/gtag/js?id=G-8JQS28X4VG");
    expect(commands().find(command => command[0] === "config")?.[2]).toMatchObject({ send_page_view: false, allow_google_signals: false });
    a.trackPageView("/"); a.trackPageView("/");
    location.pathname = "/cennik/"; a.trackPageView("/cennik/"); a.trackPageView("/cennik");
    location.pathname = "/"; a.trackPageView("/");
    a.trackLink("mailto:private@example.com", false);
    a.trackLead("generate_lead", { form_id: "luzik_contact", lead_page_type: "page", lead_service: "none" });
    expect(events().map(command => command[1])).toEqual(["page_view", "page_view", "view_pricing", "page_view", "click_email", "generate_lead"]);
    expect(JSON.stringify(commands())).not.toContain("private@example.com");
  });

  it("stops measurement immediately on withdrawal and reloads without a tag", async () => {
    const a = await import("@/lib/luzik-analytics");
    a.initializeAnalytics(); a.saveCookieConsent(ALL_CONSENT); a.trackPageView("/");
    a.saveCookieConsent(NO_CONSENT); location.pathname = "/cennik/"; a.trackPageView("/cennik/"); a.trackLink("tel:123456789", false);
    expect(mockWindow["ga-disable-G-8JQS28X4VG"]).toBe(true);
    expect(events()).toHaveLength(1);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(parseConsent(storage.get(a.CONSENT_KEY) ?? null)).toEqual(NO_CONSENT);
    vi.resetModules();
    append.mockClear();
    const restarted = await import("@/lib/luzik-analytics");
    restarted.initializeAnalytics(); restarted.trackPageView("/cennik/");
    expect(append).not.toHaveBeenCalled();
  });
});
