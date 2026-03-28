import Link from "next/link";
import { IconAdd } from "@/components/icons/StitchIcons";
import { mediaUrl } from "@/lib/media";

export type ProductCardData = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  shortDescription?: string;
  images?: string[];
  category?: { name?: string; slug?: string };
};

/** Catalog grid card — matches Stitch `catalog-web.html` product cell */
export function ProductCard({
  product,
  locale = "en",
}: {
  product: ProductCardData;
  locale?: string;
}) {
  const src = mediaUrl(product.images?.[0]);
  const base = `/${locale}`;
  return (
    <div className="group">
      <Link href={`${base}/product/${product.slug}`} className="block">
        <div className="relative mb-6 aspect-[4/5] overflow-hidden rounded-lg bg-[color:var(--surface-container-low)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute right-6 bottom-6 flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--surface-lowest)] text-[color:var(--primary)] opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100">
            <IconAdd className="h-6 w-6" />
          </span>
        </div>
        <div className="space-y-1">
          {product.category?.name && (
            <p className="font-label text-xs tracking-widest text-[color:var(--secondary)] uppercase">
              {product.category.name}
            </p>
          )}
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-headline text-2xl text-[color:var(--primary)] italic">{product.name}</h2>
            <span className="shrink-0 font-sans text-[color:var(--tertiary)]">${product.price.toFixed(2)}</span>
          </div>
          {product.shortDescription ? (
            <p className="line-clamp-2 font-sans text-sm text-[color:var(--on-surface-muted)]">
              {product.shortDescription}
            </p>
          ) : null}
        </div>
      </Link>
    </div>
  );
}
