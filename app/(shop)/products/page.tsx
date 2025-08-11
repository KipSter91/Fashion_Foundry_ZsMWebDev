import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/shop/ProductCard";
import {
  fetchProductPreviews,
  fetchCategories,
  type ProductDoc,
  type CategoryDoc,
} from "@/lib/sanity/queries";
import { sanityFetch } from "@/sanity/lib/live";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

// No mock data; rely on Sanity content only

export default async function ProductsPage({ searchParams }: Props) {
  const { category, q } = await searchParams;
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
  const productsQuery = `*[${baseFilter}${categoryFilter}${searchFilter}] | order(_createdAt desc) {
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

  return (
    <Container>
      <div className="py-12">
        <h1 className="text-2xl font-semibold">Products</h1>

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/products"
              className={`px-4 py-2 rounded-full text-sm transition-colors ${
                !category ? "text-white" : "hover:opacity-80"
              }`}
              style={{
                background: !category ? "var(--accent)" : "var(--surface)",
                color: !category ? "white" : "var(--fg)",
              }}>
              All Products
            </Link>
            {categories.map((cat) => {
              const slug =
                typeof cat.slug === "string" ? cat.slug : cat.slug.current;
              const isActive = category === slug;
              return (
                <Link
                  key={cat._id}
                  href={`/products?category=${slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                  className={`px-4 py-2 rounded-full text-sm transition-colors ${
                    isActive ? "text-white" : "hover:opacity-80"
                  }`}
                  style={{
                    background: isActive ? "var(--accent)" : "var(--surface)",
                    color: isActive ? "white" : "var(--fg)",
                  }}>
                  {cat.title}
                </Link>
              );
            })}
          </div>
        )}

        {data.length === 0 ? (
          <div className="mt-12 text-center text-sm text-muted-foreground">
            No products found.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {data.map((p) => (
              <ProductCard
                key={p.slug}
                p={p}
              />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}
