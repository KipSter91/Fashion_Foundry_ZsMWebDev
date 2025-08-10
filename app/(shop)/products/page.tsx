import { Container } from "@/components/ui/Container";
import {
  ProductCard,
  type ProductPreview,
} from "@/components/shop/ProductCard";
import {
  fetchProductPreviews,
  fetchCategories,
  type ProductDoc,
  type CategoryDoc,
} from "@/lib/sanity/queries";
import { sanityFetch } from "@/sanity/lib/live";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ category?: string }>;
}

const mock: ProductPreview[] = [
  {
    slug: "tee-white",
    title: "Classic Tee - White",
    price: 2499,
    compareAtPrice: 2999,
  },
  { slug: "tee-black", title: "Classic Tee - Black", price: 2499 },
  {
    slug: "hoodie",
    title: "Lightweight Hoodie",
    price: 5499,
    compareAtPrice: 5999,
  },
  { slug: "cap", title: "Minimal Cap", price: 1999 },
];

export default async function ProductsPage({ searchParams }: Props) {
  const { category } = await searchParams;
  // Prefer Sanity Live for immediate updates; fallback to existing helpers on error
  let items: ProductPreview[] = [];
  let categories: CategoryDoc[] = [];

  // Build GROQ queries to use with sanityFetch
  const productsQuery = category
    ? `*[_type == "product" && defined(slug.current) && (active == true || !defined(active)) && !(_id in path('drafts.**')) && references(*[_type == "category" && slug.current == $categorySlug]._id)] | order(_createdAt desc) {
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
    }`
    : `*[_type == "product" && defined(slug.current) && (active == true || !defined(active)) && !(_id in path('drafts.**'))] | order(_createdAt desc) {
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
        params: category ? { categorySlug: category } : undefined,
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
      .filter((p: ProductPreview) => p.slug);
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
  // Only use mock data if no Sanity data AND no category filter is applied
  const data = items.length ? items : !category ? mock : [];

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
                  href={`/products?category=${slug}`}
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

        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data.map((p) => (
            <ProductCard
              key={p.slug}
              p={p}
            />
          ))}
        </div>
      </div>
    </Container>
  );
}
