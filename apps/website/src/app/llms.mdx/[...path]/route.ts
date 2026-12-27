import { markdown } from "@/lib/source";

export const revalidate = false;
export const dynamicParams = false;

export const GET = async (
  _request: Request,
  { params }: RouteContext<"/llms.mdx/[...path]">,
) => {
  const { path } = await params;
  const file = await markdown.serve(`/${path.join("/")}`);
  return file ?? new Response(null, { status: 404 });
};

export const generateStaticParams = async () => {
  const files = await markdown.files();
  return files
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({ path: file.slice(1).split("/") }));
};
