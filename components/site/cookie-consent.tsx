"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Cookie, MapPin, X } from "lucide-react";
import Link from "@/components/site/site-link";
import {
  ALL_CONSENT, CONSENT_SETTINGS_EVENT, NO_CONSENT, getCookieConsent, getServerCookieConsent,
  initializeAnalytics, openCookieSettings, saveCookieConsent, subscribeCookieConsent, trackLink, trackPageView,
  type CookieConsent,
} from "@/lib/luzik-analytics";

function useCookieConsent() {
  return useSyncExternalStore(subscribeCookieConsent, getCookieConsent, getServerCookieConsent);
}

export function CookieSettingsButton() {
  return <button type="button" className="luzik-cookie-footer-link" onClick={openCookieSettings}>Ustawienia cookies</button>;
}

export function ConsentMap({ src, title }: { src: string; title: string }) {
  const consent = useCookieConsent();
  if (consent?.maps) return <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer" allowFullScreen />;
  return <div className="luzik-cookie-map-placeholder">
    <MapPin size={30} aria-hidden="true" />
    <strong>Mapa Google</strong>
    <p>Aby wyświetlić mapę, zezwól na zewnętrzne mapy w ustawieniach cookies.</p>
    <button type="button" className="luzik-cookie-action" onClick={openCookieSettings}>Ustawienia cookies</button>
  </div>;
}

export function CookieConsentRuntime() {
  const consent = useCookieConsent();
  const pathname = usePathname();
  const [customize, setCustomize] = useState(false);
  const [draft, setDraft] = useState<CookieConsent>(NO_CONSENT);
  const settingsHeading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    initializeAnalytics();
    function showSettings() {
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setDraft(getCookieConsent() ?? NO_CONSENT);
      setCustomize(true);
    }
    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element) || event.button !== 0) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link) trackLink(link.getAttribute("href") ?? "", link.hasAttribute("data-ga-registration"));
    }
    window.addEventListener(CONSENT_SETTINGS_EVENT, showSettings);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener(CONSENT_SETTINGS_EVENT, showSettings);
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  useEffect(() => {
    if (consent?.analytics && pathname) trackPageView(pathname);
  }, [consent, pathname]);

  useEffect(() => { if (customize) settingsHeading.current?.focus(); }, [customize]);

  function closeSettings() {
    setCustomize(false);
    trigger.current?.focus();
  }

  function choose(value: CookieConsent) {
    saveCookieConsent(value);
    closeSettings();
  }

  if (consent && !customize) return null;

  return <section className="luzik-cookie-banner" data-cookie-banner aria-labelledby="luzik-cookie-heading">
    <div className="luzik-cookie-content">
      <div className="luzik-cookie-heading-row">
        <Cookie size={26} aria-hidden="true" />
        <h2 id="luzik-cookie-heading" ref={settingsHeading} tabIndex={-1}>{customize ? "Ustawienia cookies" : "Twoja prywatność ma znaczenie"}</h2>
        {customize && <button className="luzik-cookie-close" type="button" aria-label="Zamknij ustawienia" onClick={closeSettings}><X size={21} /></button>}
      </div>
      <p>Używamy niezbędnych cookies, aby strona działała prawidłowo. Za Twoją zgodą możemy mierzyć ruch, korzystać z funkcji reklamowych i wyświetlać mapy Google. <Link href="/polityka-prywatnosci/">Polityka prywatności</Link>.</p>
      {customize && <div className="luzik-cookie-options">
        <div className="luzik-cookie-option"><div><strong>Niezbędne</strong><small>Bezpieczeństwo, działanie strony i zapamiętanie wyboru.</small></div><span className="luzik-cookie-required">Zawsze aktywne</span></div>
        <label className="luzik-cookie-option"><div><strong>Analityka</strong><small>Google Analytics 4 — statystyki odwiedzin i działań.</small></div><input type="checkbox" checked={draft.analytics} onChange={event => setDraft(value => ({ ...value, analytics: event.target.checked }))} /></label>
        <label className="luzik-cookie-option"><div><strong>Marketing</strong><small>Zgoda na pomiar i personalizację reklam Google, jeśli te funkcje są używane.</small></div><input type="checkbox" checked={draft.marketing} onChange={event => setDraft(value => ({ ...value, marketing: event.target.checked }))} /></label>
        <label className="luzik-cookie-option"><div><strong>Mapy zewnętrzne</strong><small>Wyświetlanie osadzonych map Google; dostawca może zapisywać cookies.</small></div><input type="checkbox" checked={draft.maps} onChange={event => setDraft(value => ({ ...value, maps: event.target.checked }))} /></label>
      </div>}
    </div>
    <div className="luzik-cookie-actions">
      <button className="luzik-cookie-action" type="button" onClick={() => choose(ALL_CONSENT)}>Akceptuję wszystkie</button>
      <button className="luzik-cookie-action" type="button" onClick={() => choose(NO_CONSENT)}>Odrzucam opcjonalne</button>
      {customize ? <button className="luzik-cookie-secondary" type="button" onClick={() => choose(draft)}>Zapisz ustawienia</button> : <button className="luzik-cookie-secondary" type="button" onClick={openCookieSettings}>Dostosuj ustawienia</button>}
    </div>
  </section>;
}
