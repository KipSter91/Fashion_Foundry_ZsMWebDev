import { Container } from "@/components/ui/Container";
import {
  ProductCard,
  type ProductPreview,
} from "@/components/shop/ProductCard";
import { fetchProductPreviews, fetchCategories } from "@/lib/sanity/queries";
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
  const [items, categories] = await Promise.all([
    fetchProductPreviews(category),
    fetchCategories(),
  ]);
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
