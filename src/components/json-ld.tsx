type JsonLdProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
};

export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      // Safe serialization: '<' is escaped to prevent premature script tag closure
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
