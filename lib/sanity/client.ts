import { createClient, type SanityClient } from "next-sanity";

let client: SanityClient | null = null;

export function getSanityClient(): SanityClient | null {
  const projectId =
    process.env.SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset =
    process.env.SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET;
  const token = process.env.SANITY_API_TOKEN;
  if (!projectId || !dataset) return null;
  if (client) return client;
  client = createClient({
    projectId,
    dataset,
    apiVersion: "2025-01-01",
    useCdn: token ? false : true,
    token,
    perspective: "published",
  });
  return client;
}
