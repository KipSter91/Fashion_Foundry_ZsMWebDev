import { NextRequest, NextResponse } from "next/server";
import { getSanityClient } from "@/lib/sanity/client";

type ReqItem = {
  sku?: string;
  productId?: string;
  qty?: number;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      items?: ReqItem[];
    } | null;
    if (!body || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ updates: [] });
    }

    const ids = Array.from(
      new Set(
        body.items
          .map((i) => (i.productId ? String(i.productId) : ""))
          .filter(Boolean)
      )
    );
    const skus = Array.from(
      new Set(
        body.items.map((i) => (i.sku ? String(i.sku) : "")).filter(Boolean)
      )
    );

    const sanity = getSanityClient();
    if (!sanity) return NextResponse.json({ updates: [] });

    const query = `*[_type == "product" && !(_id in path('drafts.**')) && (
      (count($ids) > 0 && _id in $ids) || (count($skus) > 0 && defined(sku) && sku in $skus)
    )]{
      _id,
      sku,
      title,
      price,
      inventory,
      active,
      slug,
      "imageUrl": coalesce(mainImage.asset->url, images[0].asset->url)
    }`;

    const params: Record<string, unknown> = { ids, skus };
    const docs = (await sanity.fetch(query, params)) as Array<{
      _id: string;
      sku?: string;
      title?: string;
      price?: number;
      inventory?: number;
      active?: boolean;
      slug?: { current: string } | string;
      imageUrl?: string;
    }>;

    const updates = (docs || []).map((d) => ({
      productId: d._id,
      sku: d.sku,
      title: d.title,
      price:
        typeof d.price === "number" ? Math.round(d.price * 100) : undefined,
      inventory: typeof d.inventory === "number" ? d.inventory : undefined,
      active: typeof d.active === "boolean" ? d.active : undefined,
      slug: typeof d.slug === "string" ? d.slug : d.slug?.current || undefined,
      imageUrl: d.imageUrl,
    }));

    return NextResponse.json({ updates });
  } catch (err) {
    console.error("/api/cart/validate error", err);
    return NextResponse.json({ updates: [] }, { status: 200 });
  }
}
