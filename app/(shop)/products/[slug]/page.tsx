export const revalidate = 120; // ISR: product detail revalidates every 2 minutes

import { Container } from "@/components/ui/Container";
import { fetchProductBySlug, type ProductDetail } from "@/lib/sanity/queries";
import { sanityFetch } from "@/sanity/lib/live";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { ProductInfoClient } from "@/components/shop/ProductInfoClient";
import { BackButton } from "@/components/ui/BackButton";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>; // Next.js supplies params as a Promise in this setup
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params; // Await to satisfy Next.js dynamic route requirement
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
  // If product missing (or inactive) show 404 page
  if (!product || product.active === false) {
    notFound();
  }

  return (
    <Container>
      <div className="py-12">
        <BackButton className="mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ProductDetailClient
            product={{
              title: product.title,
              imageUrl: product.imageUrl,
              allImageUrls: product.allImageUrls,
            }}
          />
          <ProductInfoClient product={product} />
        </div>
      </div>
    </Container>
  );
}
