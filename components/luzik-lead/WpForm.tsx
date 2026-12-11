'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  origin: string;
  kind: 'contact' | 'popup';
  topic?: string;
  onEvent?: (event: string, offer: unknown) => void;
};

export default function WpForm({ origin, kind, topic, onEvent }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(kind === 'popup' ? 510 : 620);
  const url = new URL('/', origin);
  url.searchParams.set('luzik_form', kind);
  if (topic) url.searchParams.set('topic', topic);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow) return;
      const data = event.data;
      if (data?.source !== 'luzik-wpforms') return;
      if (data.event === 'resize' && Number.isFinite(data.height)) {
        setHeight(Math.ceil(Math.min(1800, Math.max(100, data.height))));
      } else {
        onEvent?.(data.event, data.offer);
      }
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [origin, onEvent]);

  return <iframe ref={frame} src={url.href} title={kind === 'popup' ? 'Zgłoszenie na kurs' : 'Formularz kontaktowy'}
    loading="lazy" referrerPolicy="origin" style={{ width: '100%', height, border: 0, display: 'block' }} />;
}
