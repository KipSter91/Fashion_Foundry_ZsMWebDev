import { NextResponse } from "next/server";
import { getSanityClient } from "@/lib/sanity/client";

export async function GET() {
  try {
    const sanity = getSanityClient();
    if (!sanity) return NextResponse.json({ active: false });
    const now = new Date().toISOString();
    const doc = await sanity.fetch(
      `*[_type == "saleBanner" && active == true && (!defined(startsAt) || startsAt <= $now) && (!defined(endsAt) || endsAt >= $now)] | order(_updatedAt desc)[0]{
        active, title, message, couponCode, discountPercent, startsAt, endsAt
      }`,
      { now }
    );
    if (!doc) return NextResponse.json({ active: false });
    return NextResponse.json({ ...doc, active: true });
  } catch {
    return NextResponse.json({ active: false });
  }
}
