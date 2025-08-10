import { Container } from "@/components/ui/Container";
import { fetchProductBySlug, type ProductDetail } from "@/lib/sanity/queries";
import { sanityFetch } from "@/sanity/lib/live";
import { formatPrice } from "@/lib/utils/formatPrice";
import { RichText } from "@/components/ui/RichText";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import Image from "next/image";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  // Prefer live-enabled fetch; fallback to helper on error
  let product: ProductDetail | null = null;
  const productQuery = `*[_type == "product" && slug.current == $slug && !(_id in path('drafts.**'))][0]{
    _id,
    title,
    slug,
    price,
    compareAtPrice,
    sku,
    inventory,
    active,
    mainImage,
    images,
    description,
    categories[]->{_id, title, slug},
    "priceCents": round(price * 100),
    "compareAtCents": coalesce(round(compareAtPrice * 100), null),
    "imageUrl": coalesce(mainImage.asset->url, images[0].asset->url),
    "allImageUrls": [mainImage.asset->url] + images[].asset->url
  }`;
  try {
    const { data } = await sanityFetch({
      query: productQuery,
      params: { slug },
      tags: ["product"],
    });
    product = (data ?? null) as ProductDetail | null;
  } catch {
    product = await fetchProductBySlug(slug);
  }
  return (
    <Container>
      <div className="py-12">
        {!product ? (
          <>
            <h1 className="text-2xl font-semibold">Product: {slug}</h1>
            <p
              className="mt-2"
              style={{ color: "var(--muted)" }}>
              Product details will load from Sanity once configured.
            </p>
          </>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Images Section */}
            <div className="space-y-4">
              <div
                className="aspect-square overflow-hidden rounded-md flex items-center justify-center"
                style={{ background: "var(--surface)" }}>
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    width={800}
                    height={800}
                    quality={95}
                    priority={true}
                    className="h-full w-full object-contain"
                  />
                ) : null}
              </div>

              {/* Additional Images */}
              {product.allImageUrls && product.allImageUrls.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.allImageUrls.slice(1, 5).map((url, index) => (
                    <div
                      key={index}
                      className="aspect-square overflow-hidden rounded flex items-center justify-center"
                      style={{ background: "var(--surface)" }}>
                      <Image
                        src={url}
                        alt={`${product.title} ${index + 2}`}
                        width={200}
                        height={200}
                        quality={90}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              <div>
                <h1
                  className="text-2xl font-semibold"
                  style={{ color: "var(--fg)" }}>
                  {product.title}
                </h1>

                {product.sku && (
                  <div
                    className="mt-1 text-sm"
                    style={{ color: "var(--muted)" }}>
                    SKU: {product.sku}
                  </div>
                )}

                <div className="mt-3 flex items-center gap-3">
                  <span className="text-2xl font-bold tabular-nums">
                    {formatPrice(
                      product.priceCents ??
                        Math.round((product.price ?? 0) * 100)
                    )}
                  </span>
                  {product.compareAtCents &&
                    product.compareAtCents > (product.priceCents ?? 0) && (
                      <>
                        <span className="text-lg line-through opacity-60 tabular-nums">
                          {formatPrice(product.compareAtCents)}
                        </span>
                        <span
                          className="text-sm px-2 py-1 rounded"
                          style={{
                            background: "var(--accent)",
                            color: "white",
                          }}>
                          -
                          {Math.round(
                            ((product.compareAtCents -
                              (product.priceCents ?? 0)) /
                              product.compareAtCents) *
                              100
                          )}
                          %
                        </span>
                      </>
                    )}
                </div>
              </div>

              {/* Categories */}
              {product.categories && product.categories.length > 0 && (
                <div>
                  <h3
                    className="text-sm font-medium mb-2"
                    style={{ color: "var(--fg)" }}>
                    Categories
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(
                      product.categories as Array<{
                        _id: string;
                        title: string;
                      }>
                    ).map((cat) => (
                      <span
                        key={cat._id}
                        className="px-3 py-1 rounded-full text-sm"
                        style={{
                          background: "var(--surface)",
                          color: "var(--fg)",
                        }}>
                        {cat.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Inventory Status */}
              {typeof product.inventory === "number" && (
                <div>
                  {product.inventory === 0 ? (
                    <div
                      className="text-sm"
                      style={{ color: "var(--accent)" }}>
                      ❌ Out of stock
                    </div>
                  ) : product.inventory <= 5 ? (
                    <div
                      className="text-sm"
                      style={{ color: "var(--accent)" }}>
                      ⚠️ Only {product.inventory as number} left in stock
                    </div>
                  ) : (
                    <div
                      className="text-sm"
                      style={{ color: "var(--muted)" }}>
                      ✅ In stock
                    </div>
                  )}
                </div>
              )}

              {/* Add to Cart */}
              <AddToCartButton
                product={{
                  sku: product.sku || `product-${product._id}`,
                  productId: product._id,
                  displaySku: product.sku || undefined,
                  title: product.title,
                  price: product.priceCents,
                  inventory: product.inventory,
                  imageUrl: product.imageUrl,
                  slug:
                    typeof product.slug === "string"
                      ? product.slug
                      : product.slug?.current || "",
                }}
              />

              {/* Description */}
              {product.description && (
                <div>
                  <h3
                    className="text-lg font-medium mb-3"
                    style={{ color: "var(--fg)" }}>
                    Description
                  </h3>
                  <RichText value={product.description} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
}
