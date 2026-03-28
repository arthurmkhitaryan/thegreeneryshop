import { API_URL } from "./config";
import { STITCH_PHOTO } from "./stitch-photos";

/** Layout / marketing imagery from Stitch exports (real photos in `public/stitch/photos`). */
export const STITCH = {
  heroEditorial: STITCH_PHOTO.homeHero,
  heroStore: STITCH_PHOTO.homeMobileMood,
  catalogBanner: STITCH_PHOTO.catalogBanner,
  productDetail: STITCH_PHOTO.editorialFeature,
  productFallback: STITCH_PHOTO.fallback,
} as const;

/** Product/cart image: API uploads or Next static paths under `/stitch/`. */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return STITCH.productFallback;
  if (path.startsWith("http")) return path;
  if (path.startsWith("/stitch/")) return path;
  return `${API_URL}${path}`;
}
