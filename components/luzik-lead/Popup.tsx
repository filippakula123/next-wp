'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { formId, offers, privacyPath, thankYouPaths, type Offer } from './config';
import styles from './lead.module.css';
import LeadForm from './LeadForm';

type PageType = 'page' | 'blog_post';
type LeadEvent = 'luzik_popup_view' | 'luzik_popup_offer_select' | 'luzik_popup_form_start' | 'generate_lead';
type DataLayerWindow = Window & { dataLayer?: unknown[] };

const storagePrefix = 'luzik-lead:';
const recentKeys = new Set<string>();

function seen(key: string) {
  try {
    return recentKeys.has(key) || sessionStorage.getItem(storagePrefix + key) === '1';
  } catch {
    return recentKeys.has(key);
  }
}

function markSeen(key: string) {
  recentKeys.add(key);
  try {
    sessionStorage.setItem(storagePrefix + key, '1');
  } catch {
    // Keep the in-memory marker when browser storage is blocked.
  }
}

function track(event: LeadEvent, pageType: PageType, offer?: Offer, callback?: () => void) {
  const target = window as DataLayerWindow;
  target.dataLayer ??= [];
  target.dataLayer.push({
    event,
    form_id: formId,
    lead_page_type: pageType,
    lead_service: offer ?? 'none',
    ...(callback ? { eventCallback: callback, eventTimeout: 600 } : {}),
  });
}

function getPageType(path: string): PageType {
  if (path === '/blog' || path === privacyPath) return 'page';

  // LUZIK also publishes articles at /<slug>.
  const isArticle = path.startsWith('/blog/') || document.querySelector(
    '[data-luzik-blog-post], meta[property="og:type"][content="article"]',
  );
  return isArticle ? 'blog_post' : 'page';
}

export default function LuzikLeadPopup() {
  const pathname = usePathname();
  const path = pathname?.replace(/\/+$/, '') || '/';

  if (!pathname || thankYouPaths.has(path) || path === '/kontakt' || path === privacyPath) return null;

  // Route changes dispose of both the timer and the old form.
  return <PagePopup key={path} path={path} />;
}

function PagePopup({ path }: { path: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const completed = useRef(false);
  const [pageType, setPageType] = useState<PageType>('page');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (seen(path) || seen('submitted')) return;
    const modal = dialog.current;
    if (!modal) return;

    let elapsed = 0;
    let visibleSince: number | undefined;
    let timer: number | undefined;

    function pause() {
      window.clearTimeout(timer);
      if (visibleSince === undefined) return;
      elapsed += performance.now() - visibleSince;
      visibleSince = undefined;
    }

    function schedule(delay = 6000) {
      pause();
      if (document.visibilityState !== 'visible') return;
      visibleSince = performance.now();
      timer = window.setTimeout(() => {
        pause();
        if (document.visibilityState !== 'visible' || seen('submitted') || seen(path)) return;
        // Recheck metadata streamed during a client-side navigation.
        const type = getPageType(path);
        if (type === 'blog_post' && delay < 9000) {
          schedule(9000);
          return;
        }
        // Do not cover an active course form, mobile menu or gallery.
        if (!modal?.isConnected || document.querySelector('dialog[open], [role="dialog"], [aria-modal="true"]') ||
            document.activeElement?.matches('input, textarea, select, iframe, [contenteditable="true"]')) return;
        modal.showModal();
        setOpen(true);
        setPageType(type);
        markSeen(path);
        track('luzik_popup_view', type);
      }, Math.max(delay - elapsed, 0));
    }

    const onVisibilityChange = () => schedule();
    document.addEventListener('visibilitychange', onVisibilityChange);
    schedule();
    return () => {
      pause();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      modal.close();
    };
  }, [path]);

  function handleSuccess(submittedOffer: Offer) {
    if (completed.current) return;
    completed.current = true;
    markSeen('submitted');
    if (!dialog.current?.open) return;
    const destination = offers[submittedOffer].thanks;
    let redirected = false;
    const redirect = () => {
      if (redirected) return;
      redirected = true;
      window.location.assign(destination);
    };
    window.setTimeout(redirect, 650);
    track('generate_lead', pageType, submittedOffer, redirect);
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="luzik-lead-heading"
      onClose={() => setOpen(false)}>
      <div className={styles.content}>
        <button type="button" className={styles.close} aria-label="Zamknij formularz" autoFocus
          onClick={() => dialog.current?.close()}>×</button>
        <span className={styles.brand}>Szkoła Jazdy Luzik</span>
        <h2 id="luzik-lead-heading" className={styles.heading}>Chcesz się zapisać na najbliższy kurs?</h2>
        <p className={styles.intro}>Wybierz kurs lub jazdy doszkalające i zostaw dane. Skontaktujemy się z Tobą w sprawie terminu.</p>
        {open && <LeadForm kind="popup"
          onStart={offer => track('luzik_popup_form_start', pageType, offer)}
          onOffer={offer => track('luzik_popup_offer_select', pageType, offer)}
          onSuccess={handleSuccess} />}
      </div>
    </dialog>
  );
}
