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
      className="w-full relative py-0.5 md:py-1 banner-gradient"
      style={{
        color: "var(--banner-fg)",
        borderBottom: "1px solid var(--banner-border)",
        ...({
          ["--banner-fg"]: "#ffffff",
          ["--banner-border"]: "rgba(255,255,255,0.25)",
          ["--banner-gradient-duration"]: "18s",
        } as unknown as Record<string, string>),
      }}>
      <Container>
        <div
          className="marquee py-1 md:py-1.5"
          aria-label="Sale banner">
          <div
            className="marquee__inner"
            style={{
              ...({ ["--marquee-duration"]: "22s" } as unknown as Record<
                string,
                string
              >),
            }}>
            {[0, 1].map((idx) => (
              <div
                className="marquee__segment"
                key={idx}
                style={{ gap: "0.5rem", paddingInline: "0.75rem" }}>
                {/* Promo badge */}
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 md:py-0.5 rounded-full text-[11px] md:text-xs font-semibold tracking-wide"
                  style={{ background: "var(--accent)", color: "#fff" }}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-3 h-3">
                    <path d="M21.8 13.4L12.6 4.2a1.5 1.5 0 00-1.06-.44H4.5A1.5 1.5 0 003 5.25v7.04c0 .4.16.78.44 1.06l9.2 9.2a1.5 1.5 0 002.12 0l6.04-6.04a1.5 1.5 0 000-2.12zM7.25 8.5a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" />
                  </svg>
                  {typeof discountPercent === "number"
                    ? `${discountPercent}% OFF`
                    : title || "SALE"}
                </span>

                {/* Separator */}
                <span
                  aria-hidden
                  className="opacity-40 text-sm md:text-base">
                  •
                </span>

                {/* Title/message */}
                <span className="font-semibold tracking-wide text-[13px] md:text-sm">
                  {title || "Limited-time offer"}
                </span>
                {message ? (
                  <span className="opacity-90 text-[12px] md:text-sm">
                    {message}
                  </span>
                ) : null}

                {/* Coupon chip */}
                {couponCode ? (
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="px-2 py-0.5 md:py-0.5 rounded-full text-[11px] md:text-xs tracking-wider"
                      style={{
                        background:
                          "color-mix(in oklab, var(--banner-fg) 8%, transparent)",
                        border:
                          "1px dashed color-mix(in oklab, var(--banner-fg) 35%, var(--banner-border))",
                      }}>
                      USE CODE: {couponCode}
                    </span>
                  </span>
                ) : null}

                {/* Separator */}
                <span
                  aria-hidden
                  className="opacity-40 text-sm md:text-base">
                  •
                </span>
              </div>
            ))}
          </div>
        </div>
      </Container>
      {/* Edge fade for modern look */}
      <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]"></div>
    </div>
  );
}
