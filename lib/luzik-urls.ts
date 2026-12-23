/** Keep route keys independent of the public URL spelling. */
export function pagePathKey(href: string) {
  return href.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
}

/** Match public page URLs without changing files, backend endpoints or external links. */
export function withPageSlash(href: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [pathname] = href.split(/[?#]/, 1);
  if (pathname.endsWith("/") || /^\/(?:api|_next|\.well-known|wp-content|wp-json)(?:\/|$)/.test(pathname) || /\.[^/]+$/.test(pathname)) return href;
  return pathname + "/" + href.slice(pathname.length);
}
