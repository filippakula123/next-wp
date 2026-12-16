import type { Post } from "./wordpress.d";

// The imported attachment returns HTTP 422 from the new CMS. Keep the
// original JPEG from the old site until the editor replaces this attachment.
const brokenCover = "/wp-content/uploads/2026/02/Wada-wzroku-a-prawo-jazdy-–-najwazniejsze-informacje-dla-przyszlych-kierowcow-1024x684-1.jpg";
export function postCover(post: Post) {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media?.source_url) return media;
  try {
    if (decodeURI(new URL(media.source_url).pathname) === brokenCover) {
      return { ...media, source_url: "/luzik/wada-wzroku-a-prawo-jazdy.jpg" };
    }
  } catch { /* Leave other media unchanged. */ }
  return media;
}

// Local uploads bypass the optimizer; public uploads use responsive optimization.
export function wordpressImageUnoptimized(src: string) {
  try {
    const hostname = new URL(src).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname.endsWith(".local");
  } catch { return false; }
}
