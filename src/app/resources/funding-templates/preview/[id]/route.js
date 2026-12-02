import schema from "@/lib/funding/template-schema.json";
import { renderPreview } from "@/lib/funding/render-preview";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return schema.templates.map(({ id }) => ({ id }));
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const template = schema.templates.find((item) => item.id === id);
  if (!template) return new Response(null, { status: 404 });

  return new Response(renderPreview(template, schema), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; font-src 'self'; connect-src 'none'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
