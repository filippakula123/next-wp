import type { ComponentProps } from 'react';
import { withPageSlash } from '@/lib/luzik-urls';

/** Standard navigation keeps marketing links out of the hydration/prefetch path. */
export default function SiteLink(props: ComponentProps<'a'> & { href: string; prefetch?: boolean }) {
  const attributes = { ...props };
  delete attributes.prefetch;
  return <a {...attributes} href={withPageSlash(props.href)} />;
}
