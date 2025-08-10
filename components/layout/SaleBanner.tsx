import { sanityFetch } from "@/sanity/lib/live";
import { Container } from "@/components/ui/Container";

type BannerDoc = {
  title?: string;
  message?: string;
  couponCode?: string;
  discountPercent?: number;
};

export default async function SaleBanner() {
  const query = `*[_type == "saleBanner" && active == true && (!defined(startsAt) || startsAt <= now()) && (!defined(endsAt) || endsAt >= now())] | order(_updatedAt desc)[0]{ title, message, couponCode, discountPercent }`;
  const res = await sanityFetch({ query, tags: ["saleBanner"] });
  const banner = (res?.data ?? null) as BannerDoc | null;
  if (!banner) return null;

  const { title, message, couponCode, discountPercent } = banner;

  return (
    <div
      className="w-full"
      style={{ background: "#111827", color: "#F9FAFB" }}>
      <Container>
        <div className="py-2 text-sm flex flex-col md:flex-row gap-1 md:gap-2 items-center justify-center text-center">
          <span className="font-medium">
            {title || "Sale"}
            {typeof discountPercent === "number"
              ? ` • ${discountPercent}% OFF`
              : ""}
          </span>
          {message ? <span className="opacity-90">{message}</span> : null}
          {couponCode ? (
            <span className="ml-2 inline-flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-white/10 border border-white/20 tracking-wider">
                CODE: {couponCode}
              </span>
            </span>
          ) : null}
        </div>
      </Container>
    </div>
  );
}
