import { markdown } from "@/lib/source";

export const revalidate = false;

export const GET = async () =>
  (await markdown.serve("/llms-full.txt")) ??
  new Response(null, { status: 404 });
