import { Container } from "@/components/ui/Container";
import { fetchProductBySlug, type ProductDetail } from "@/lib/sanity/queries";
import { sanityFetch } from "@/sanity/lib/live";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { ProductInfoClient } from "@/components/shop/ProductInfoClient";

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
            <ProductDetailClient 
              product={{
                title: product.title,
                imageUrl: product.imageUrl,
                allImageUrls: product.allImageUrls
              }} 
            />

            {/* Product Details */}
            <ProductInfoClient product={product} />
          </div>
        )}
      </div>
    </Container>
  );
}
