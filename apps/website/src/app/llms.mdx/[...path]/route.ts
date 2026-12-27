import { env } from "@/env";
import { markdown } from "@/lib/source";

export const revalidate = false;
export const dynamicParams = false;

export const GET = async (
  _request: Request,
  { params }: RouteContext<"/llms.mdx/[...path]">,
) => {
  const { path } = await params;
  const url = `/${path.join("/")}`;
  const file = await markdown.serve(url);
  if (!file) return new Response(null, { status: 404 });

  // Search engines should list the page itself, not its Markdown copy.
  file.headers.set(
    "link",
    `<${env.NEXT_PUBLIC_SITE_URL}${url.replace(/\.md$/, "")}>; rel="canonical"`,
  );
  return file;
};

export const generateStaticParams = async () => {
  const files = await markdown.files();
  return files
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({ path: file.slice(1).split("/") }));
};
