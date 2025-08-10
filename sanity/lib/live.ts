import "server-only";

import { defineLive } from "next-sanity";
import { client } from "./client";

// Live content requires a read token
const liveToken =
  process.env.SANITY_LIVE_TOKEN || process.env.NEXT_PUBLIC_SANITY_LIVE_TOKEN;

// Only enable live content if we have a token
if (!liveToken) {
  console.warn("SANITY_LIVE_TOKEN not found. Live content updates disabled.");
}

export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: liveToken,
  browserToken: liveToken,
});
