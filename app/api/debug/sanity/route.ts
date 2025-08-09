import { getSanityClient } from "@/lib/sanity/client";

export async function GET() {
  const projectId =
    process.env.SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset =
    process.env.SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET;
  const tokenSet = Boolean(process.env.SANITY_API_TOKEN);

  const sanity = getSanityClient();
  if (!sanity) {
    return Response.json({
      ok: false,
      configured: false,
      projectId: !!projectId,
      dataset: !!dataset,
      tokenSet,
      note: "Sanity client not configured. Check env vars and restart the dev server.",
    });
  }

  try {
    const query = `count(*[_type=="product" && defined(slug.current) && !(_id in path('drafts.**'))])`;
    const count = await sanity.fetch<number>(query);
    const one = await sanity.fetch<{ slug: string } | null>(
      `*[_type=="product" && defined(slug.current) && !(_id in path('drafts.**'))][0]{"slug": slug.current}`
    );
    return Response.json({
      ok: true,
      configured: true,
      count,
      sampleSlug: one?.slug ?? null,
    });
  } catch (e: unknown) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
