export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** @deprecated use mediaUrl from @/lib/media for product images */
export function assetUrl(path: string | undefined | null): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  if (path.startsWith("/stitch/")) return path;
  return `${API_URL}${path}`;
}
