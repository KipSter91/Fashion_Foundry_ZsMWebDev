import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function MarketingHome() {
  return (
    <section
      className="w-full"
      style={{ background: "var(--surface)" }}>
      <Container>
        <div className="py-16">
          <h1 className="text-3xl font-semibold tracking-tight">
            Modern fashion storefront demo
          </h1>
          <p
            className="mt-3"
            style={{ color: "var(--muted)" }}>
            Browse featured products and try the full shopping flow.
          </p>
          <div className="mt-6 flex gap-3">
            <Button>Shop now</Button>
            <Button variant="secondary">Learn more</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
