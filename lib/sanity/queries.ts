import { getSanityClient } from "./client";
import type { PortableTextBlock } from "@portabletext/react";

export type ProductDoc = {
  _id: string;
  title: string;
  slug: { current: string } | string;
  price: number;
  compareAtPrice?: number;
  mainImage?: unknown;
  description?: PortableTextBlock[];
  sku?: string;
  inventory?: number;
  active?: boolean;
  categories?: unknown[];
  images?: unknown[];
};

export type CategoryDoc = {
  _id: string;
  title: string;
  slug: { current: string } | string;
};

export type OrderItem = {
  sku: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl?: string;
};

export type OrderDoc = {
  _id: string;
  userId: string;
  stripeSessionId: string;
  paymentIntentId?: string;
  status: string;
  total: number;
  currency: string;
  customerEmail?: string;
  customerName?: string;
  couponCode?: string;
  couponValid?: boolean;
  discountPercent?: number;
  items: OrderItem[];
  createdAt: string;
};

export type ProductPreview = {
  slug: string;
  title: string;
  price: number; // cents
  compareAtPrice?: number;
  imageUrl?: string;
  sku?: string;
  inventory?: number;
  active?: boolean;
  categories?: string[]; // category titles
};

const hasEnv = Boolean(
  (process.env.SANITY_PROJECT_ID ||
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) &&
    (process.env.SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET)
);

export async function fetchProductPreviews(
  categorySlug?: string
): Promise<ProductPreview[]> {
  if (!hasEnv) return [];
  const sanity = getSanityClient();
  if (!sanity) return [];

  let query: string;

  if (categorySlug) {
    // Robust category filtering using references() by category slug
    query = `*[_type == "product" && defined(slug.current) && (active == true || !defined(active)) && !(_id in path('drafts.**')) && references(*[_type == "category" && slug.current == $categorySlug]._id)] | order(_createdAt desc) {
      _id,
      title,
      slug,
      price,
      compareAtPrice,
      sku,
      inventory,
      active,
      "categories": categories[]->title,
      "imageUrl": coalesce(mainImage.asset->url, images[0].asset->url)
    }`;
  } else {
    query = `*[_type == "product" && defined(slug.current) && (active == true || !defined(active)) && !(_id in path('drafts.**'))] | order(_createdAt desc) {
      _id,
      title,
      slug,
      price,
      compareAtPrice,
      sku,
      inventory,
      active,
      "categories": categories[]->title,
      "imageUrl": coalesce(mainImage.asset->url, images[0].asset->url)
    }`;
  }

  try {
    const docs =
      (await sanity.fetch<
        (ProductDoc & { imageUrl?: string; categories?: string[] })[]
      >(query, categorySlug ? { categorySlug } : {})) ?? [];
    return docs
      .map((d) => ({
        slug: typeof d.slug === "string" ? d.slug : (d.slug?.current ?? ""),
        title: d.title,
        price: Math.round((d.price ?? 0) * 100),
        compareAtPrice: d.compareAtPrice
          ? Math.round(d.compareAtPrice * 100)
          : undefined,
        imageUrl: d.imageUrl,
        sku: d.sku,
        inventory: d.inventory,
        active: d.active,
        categories: d.categories || [],
      }))
      .filter((p) => p.slug);
  } catch (e) {
    console.error("Sanity fetchProductPreviews failed", e);
    return [];
  }
}

export type ProductDetail = {
  _id: string;
  title: string;
  slug: { current: string } | string;
  price?: number;
  compareAtPrice?: number;
  mainImage?: unknown;
  description?: PortableTextBlock[];
  sku?: string;
  inventory?: number;
  active?: boolean;
  categories?: CategoryDoc[];
  images?: unknown[];
  priceCents: number;
  compareAtCents?: number;
  imageUrl?: string;
  allImageUrls?: string[];
};

export async function fetchProductBySlug(
  slug: string
): Promise<ProductDetail | null> {
  if (!hasEnv) return null;
  const sanity = getSanityClient();
  if (!sanity) return null;
  const query = `*[_type == "product" && slug.current == $slug && !(_id in path('drafts.**'))][0]{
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
    const doc = await sanity.fetch<ProductDetail | null>(query, { slug });
    return doc ?? null;
  } catch (e) {
    console.error("Sanity fetchProductBySlug failed", e);
    return null;
  }
}

export async function fetchCategories(): Promise<CategoryDoc[]> {
  if (!hasEnv) return [];
  const sanity = getSanityClient();
  if (!sanity) return [];
  const query = `*[_type == "category" && defined(slug.current) && !(_id in path('drafts.**'))] | order(title asc) {
    _id,
    title,
    slug
  }`;
  try {
    const docs = (await sanity.fetch<CategoryDoc[]>(query)) ?? [];
    return docs.map((d) => ({
      ...d,
      slug: typeof d.slug === "string" ? { current: d.slug } : d.slug,
    }));
  } catch (e) {
    console.error("Sanity fetchCategories failed", e);
    return [];
  }
}

export async function fetchUserOrders(userId: string): Promise<OrderDoc[]> {
  if (!hasEnv) return [];
  const sanity = getSanityClient();
  if (!sanity) return [];

  try {
    const query = `*[_type == "order" && userId == $userId] | order(createdAt desc) {
      _id,
      userId,
      stripeSessionId,
      paymentIntentId,
      status,
      total,
      currency,
      customerEmail,
      customerName,
      couponCode,
      couponValid,
      discountPercent,
      items,
      createdAt
    }`;

    const docs: OrderDoc[] = await sanity.fetch(query, { userId });
    return docs;
  } catch (e) {
    console.error("Sanity fetchUserOrders failed", e);
    return [];
  }
}
