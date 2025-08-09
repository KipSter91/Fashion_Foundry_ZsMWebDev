import imageUrlBuilder from "@sanity/image-url";
import type { SanityClient } from "next-sanity";

type ImageSource = Parameters<ReturnType<typeof imageUrlBuilder>["image"]>[0];

export function urlFor(client: SanityClient, source: ImageSource) {
  return imageUrlBuilder(client).image(source);
}
