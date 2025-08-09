import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { formatPrice } from "@/lib/utils/formatPrice";

export interface ProductPreview {
  slug: string;
  title: string;
  price: number; // in cents
  compareAtPrice?: number; // in cents
  imageUrl?: string;
  sku?: string;
  inventory?: number;
  active?: boolean;
  categories?: string[];
}

export function ProductCard({ p }: { p: ProductPreview }) {
  const hasDiscount = p.compareAtPrice && p.compareAtPrice > p.price;
  const percent = hasDiscount
    ? Math.round(((p.compareAtPrice! - p.price) / p.compareAtPrice!) * 100)
    : 0;
  return (
    <Card className="p-4">
      <div
        className="aspect-square w-full overflow-hidden rounded-md flex items-center justify-center"
        style={{ background: "var(--surface)" }}>
        {p.imageUrl ? (
          <Image
            src={p.imageUrl}
            alt={p.title}
            width={600}
            height={600}
            quality={95}
            priority={false}
            className="h-full w-full object-contain"
          />
        ) : null}
      </div>
      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <h3
            className="text-sm font-medium"
            style={{ color: "var(--fg)" }}>
            {p.title}
          </h3>
          {p.sku && (
            <div
              className="text-xs opacity-60"
              style={{ color: "var(--muted)" }}>
              SKU: {p.sku}
            </div>
          )}
          <div className="mt-1 flex items-center gap-2">
            <span className="font-semibold tabular-nums">
              {formatPrice(p.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs line-through opacity-60 tabular-nums">
                  {formatPrice(p.compareAtPrice!)}
                </span>
                <span
                  className="text-xs"
                  style={{ color: "var(--accent)" }}>
                  -{percent}%
                </span>
              </>
            )}
          </div>
          {p.categories && p.categories.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {p.categories.slice(0, 2).map((cat) => (
                <span
                  key={cat}
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: "var(--surface)",
                    color: "var(--muted)",
                  }}>
                  {cat}
                </span>
              ))}
            </div>
          )}
          {typeof p.inventory === "number" && p.inventory <= 5 && (
            <div
              className="mt-1 text-xs"
              style={{ color: "var(--accent)" }}>
              {p.inventory === 0 ? "Out of stock" : `Only ${p.inventory} left`}
            </div>
          )}
        </div>
      </div>
      <Link
        href={`/products/${p.slug}`}
        className="mt-4 inline-block text-sm hover:opacity-80"
        style={{ color: "var(--accent)" }}>
        View details
      </Link>
    </Card>
  );
}
