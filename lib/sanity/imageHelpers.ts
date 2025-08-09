import { urlFor } from "@/lib/sanity/image";
import { getSanityClient } from "@/lib/sanity/client";

type SanityImageRef =
  | {
      asset: {
        _ref: string;
        _type: "reference";
      };
    }
  | null
  | undefined;

// Helper to get high quality Sanity image URLs
export function getOptimizedImageUrl(
  imageRef: SanityImageRef,
  width: number = 800,
  height: number = 800,
  quality: number = 95
): string | null {
  const client = getSanityClient();
  if (!client || !imageRef) return null;

  try {
    return urlFor(client, imageRef)
      .width(width)
      .height(height)
      .quality(quality)
      .format("webp")
      .fit("max")
      .auto("format")
      .url();
  } catch {
    return null;
  }
}

// For product cards - smaller, good quality
export function getCardImageUrl(imageRef: SanityImageRef): string | null {
  return getOptimizedImageUrl(imageRef, 400, 400, 90);
}

// For product detail main image - large, high quality
export function getDetailImageUrl(imageRef: SanityImageRef): string | null {
  return getOptimizedImageUrl(imageRef, 800, 800, 95);
}

// For thumbnail images
export function getThumbnailImageUrl(imageRef: SanityImageRef): string | null {
  return getOptimizedImageUrl(imageRef, 200, 200, 85);
}
