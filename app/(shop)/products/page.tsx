export const revalidate = 60; // ISR: refresh products listing at most once per minute

import { Container } from "@/components/ui/Container";
import { ProductsPageClient } from "@/components/shop/ProductsPageClient";
import {
  fetchProductPreviews,
  fetchCategories,
  type ProductDoc,
  type CategoryDoc,
} from "@/lib/sanity/queries";
import { sanityFetch } from "@/sanity/lib/live";
import { notFound } from "next/navigation";
// Icons now handled inside EmptyProductsState
import { EmptyProductsState } from "@/components/shop/EmptyProductsState";

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

// No mock data; rely on Sanity content only

export default async function ProductsPage({ searchParams }: Props) {
  const { category, q } = await searchParams; // Await to avoid Next.js sync dynamic API warning
  // Prefer Sanity Live for immediate updates; fallback to existing helpers on error
  let items: Array<{
    slug: string;
    title: string;
    price: number;
    compareAtPrice?: number;
    imageUrl?: string;
    sku?: string;
    inventory?: number;
    active?: boolean;
    categories?: string[];
  }> = [];
  let categories: CategoryDoc[] = [];

  // Build GROQ queries to use with sanityFetch
  const baseFilter = `(_type == "product" && defined(slug.current) && (active == true || !defined(active)) && !(_id in path('drafts.**'))) && !(_id in path('drafts.**'))`;
  const searchFilter = q ? ` && (title match $q || sku match $q)` : "";
  const categoryFilter = category
    ? ` && references(*[_type == "category" && slug.current == $categorySlug]._id)`
    : "";
  const productsQuery = `*[${baseFilter}${categoryFilter}${searchFilter}] | order(title asc) {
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

  const categoriesQuery = `*[_type == "category" && defined(slug.current) && !(_id in path('drafts.**'))] | order(title asc) {
    _id,
    title,
    slug
  }`;

  try {
    const [productsRes, categoriesRes] = await Promise.all([
      sanityFetch({
        query: productsQuery,
        params: {
          ...(category ? { categorySlug: category } : {}),
          ...(q ? { q: `${q}*` } : {}),
        },
        tags: ["product"],
      }),
      sanityFetch({ query: categoriesQuery, tags: ["category"] }),
    ]);

    type ProductDocWithDerived = ProductDoc & {
      imageUrl?: string;
      categories?: string[];
    };

    const productDocs = (productsRes?.data ?? []) as ProductDocWithDerived[];
    const categoryDocs = (categoriesRes?.data ?? []) as CategoryDoc[];

    items = productDocs
      .map((d: ProductDocWithDerived) => ({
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
    categories = categoryDocs.map((d: CategoryDoc) => ({
      ...d,
      slug: typeof d.slug === "string" ? { current: d.slug } : d.slug,
    }));
  } catch {
    // Fallback to non-live helpers if live fetching isn't available
    const [fallbackItems, fallbackCategories] = await Promise.all([
      fetchProductPreviews(category),
      fetchCategories(),
    ]);
    items = fallbackItems;
    categories = fallbackCategories;
  }
  const data = items;

  // If a category slug is provided but does not exist at all, show 404 instead of generic empty state.
  if (category) {
    const hasCategory = categories.some(
      (c) =>
        (typeof c.slug === "string" ? c.slug : c.slug?.current) === category
    );
    if (!hasCategory) {
      notFound();
    }
  }

  return (
    <Container>
      <div className="py-12">
        {data.length === 0 ? (
          <EmptyProductsState
            q={q}
            category={category}
          />
        ) : (
          <ProductsPageClient
            products={data}
            categories={categories}
            currentCategory={category}
          />
        )}
      </div>
    </Container>
  );
}
