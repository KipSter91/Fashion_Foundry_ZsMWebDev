export default function Footer() {
  return (
    <footer
      className="mt-auto border-t"
      style={{ background: "var(--card)", borderColor: "var(--border)" }}>
      <div
        className="mx-auto max-w-6xl px-4 py-6 text-sm flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{ color: "var(--muted)" }}>
        <p>© {new Date().getFullYear()} Fashion Foundry</p>
        <nav className="flex items-center gap-4">
          <a
            href="#"
            className="hover:opacity-80"
            style={{ color: "var(--fg)" }}>
            Privacy
          </a>
          <a
            href="#"
            className="hover:opacity-80"
            style={{ color: "var(--fg)" }}>
            Terms
          </a>
        </nav>
      </div>
    </footer>
  );
}
