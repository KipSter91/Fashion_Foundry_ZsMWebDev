import { createClient, type SanityClient } from "next-sanity";

let client: SanityClient | null = null;
let writeClient: SanityClient | null = null;

export function getSanityClient(): SanityClient | null {
  const projectId =
    process.env.SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset =
    process.env.SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET;

  if (!projectId || !dataset) return null;
  if (client) return client;

  client = createClient({
    projectId,
    dataset,
    apiVersion: "2025-01-01",
    useCdn: true,
    perspective: "published",
  });
  return client;
}

export function getSanityWriteClient(): SanityClient | null {
  const projectId =
    process.env.SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset =
    process.env.SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET;
  const token = process.env.SANITY_API_TOKEN;

  if (!projectId || !dataset || !token) {
    console.error("Missing Sanity credentials for write operations");
    return null;
  }

  if (writeClient) return writeClient;

  writeClient = createClient({
    projectId,
    dataset,
    apiVersion: "2025-01-01",
    useCdn: false, // Disable CDN for write operations
    token,
    perspective: "published",
  });

  return writeClient;
}
