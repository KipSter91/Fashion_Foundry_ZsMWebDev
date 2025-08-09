import { PortableText, type PortableTextBlock } from "@portabletext/react";

export function RichText({
  value,
}: {
  value: PortableTextBlock[] | null | undefined;
}) {
  if (!value) return null;

  return (
    <div
      className="prose prose-sm max-w-none"
      style={{ color: "var(--fg)" }}>
      <PortableText
        value={value}
        components={{
          block: {
            normal: ({ children }) => (
              <p
                className="mb-4 leading-relaxed"
                style={{ color: "var(--fg)" }}>
                {children}
              </p>
            ),
            h1: ({ children }) => (
              <h1
                className="text-2xl font-bold mb-4"
                style={{ color: "var(--fg)" }}>
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2
                className="text-xl font-semibold mb-3"
                style={{ color: "var(--fg)" }}>
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3
                className="text-lg font-medium mb-2"
                style={{ color: "var(--fg)" }}>
                {children}
              </h3>
            ),
          },
          marks: {
            strong: ({ children }) => (
              <strong
                className="font-semibold"
                style={{ color: "var(--fg)" }}>
                {children}
              </strong>
            ),
            em: ({ children }) => (
              <em
                className="italic"
                style={{ color: "var(--fg)" }}>
                {children}
              </em>
            ),
          },
          list: {
            bullet: ({ children }) => (
              <ul
                className="list-disc list-inside mb-4 space-y-1"
                style={{ color: "var(--fg)" }}>
                {children}
              </ul>
            ),
            number: ({ children }) => (
              <ol
                className="list-decimal list-inside mb-4 space-y-1"
                style={{ color: "var(--fg)" }}>
                {children}
              </ol>
            ),
          },
          listItem: {
            bullet: ({ children }) => (
              <li style={{ color: "var(--fg)" }}>{children}</li>
            ),
            number: ({ children }) => (
              <li style={{ color: "var(--fg)" }}>{children}</li>
            ),
          },
        }}
      />
    </div>
  );
}
