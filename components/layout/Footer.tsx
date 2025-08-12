import Image from "next/image";

export default function Footer() {
  return (
    <footer
      className="mt-auto border-t"
      style={{ background: "var(--card)", borderColor: "var(--border)" }}>
      <div
        className="mx-auto max-w-6xl px-4 py-2 text-sm flex items-center justify-center gap-3"
        style={{ color: "var(--muted)" }}>
        <p>© 2025 Fashion Foundry</p>
        <span>|</span>
        <span>Developed by</span>
        <a
          href="https://zsoltmarku.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:opacity-80 transition-opacity"
          style={{ color: "var(--fg)" }}>
          <Image
            src="/zsmwebdev-logo.webp"
            alt="ZsMWebDev"
            width={48}
            height={48}
            className="rounded-xl"
          />
        </a>
      </div>
    </footer>
  );
}
