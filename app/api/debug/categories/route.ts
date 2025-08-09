import { getSanityClient } from "@/lib/sanity/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category");

  const sanity = getSanityClient();
  if (!sanity) {
    return Response.json({ error: "Sanity not configured" }, { status: 500 });
  }

  try {
    // Test basic product query
    const allProductsQuery = `*[_type == "product" && defined(slug.current) && !(_id in path('drafts.**'))] {
      _id,
      title,
      slug,
      categories[]->{ _id, title, slug }
    }`;

    const allProducts = await sanity.fetch(allProductsQuery);

    // Test categories query
    const categoriesQuery = `*[_type == "category" && defined(slug.current) && !(_id in path('drafts.**'))] {
      _id,
      title,
      slug
    }`;

    const categories = await sanity.fetch(categoriesQuery);

    // Test filtered query if category provided
    let filteredProducts = null;
    let actualQuery = null;
    if (categorySlug) {
      // Try a different approach
      actualQuery = `*[_type == "product" && defined(slug.current) && !(_id in path('drafts.**'))] {
        _id,
        title,
        slug,
        "matchesCategory": count(categories[]->slug.current[@ == $categorySlug]) > 0,
        categories[]->{ _id, title, slug }
      } [matchesCategory == true]`;

      filteredProducts = await sanity.fetch(actualQuery, { categorySlug });
    }

    return Response.json({
      categorySlug,
      allProducts: allProducts.length,
      categories: categories.length,
      filteredProducts: filteredProducts?.length || null,
      allProductsDetailed: allProducts,
      categoriesDetailed: categories,
    });
  } catch (e: unknown) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}
