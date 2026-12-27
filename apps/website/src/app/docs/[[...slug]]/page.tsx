import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DocsPager from "@/components/docs/docs-pager";
import DocsToc from "@/components/docs/docs-toc";
import DocsTocPill from "@/components/docs/docs-toc-pill";
import { mdxComponents } from "@/components/docs/mdx-components";
import PageActions from "@/components/docs/page-actions";
import { source } from "@/lib/source";

type DocsPageProps = {
  params: Promise<{ slug?: string[] }>;
};

export const dynamicParams = false;

export const generateStaticParams = () => source.generateParams();

export const generateMetadata = async ({
  params,
}: DocsPageProps): Promise<Metadata> => {
  const page = source.getPage((await params).slug);
  if (!page) notFound();

  const { title, description } = page.data;
  return {
    title,
    description,
    alternates: {
      canonical: page.url,
      types: { "text/markdown": `${page.url}.md` },
    },
  };
};

async function DocsPage({ params }: DocsPageProps) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();

  const { title, description } = page.data;
  const { body: Content, toc } = await page.data.load();

  return (
    <>
      <main
        id="main"
        tabIndex={-1}
        className="@container min-w-0 border-x outline-none [--docs-gutter:max(1.25rem,(100cqw-42rem)/2)]"
      >
        <header className="border-b px-(--docs-gutter) pt-10 pb-8 lg:pt-16 lg:pb-10">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h1 className="text-[32px]/9 font-medium tracking-[-0.03em] md:text-[44px]/12 md:tracking-[-0.035em]">
              {title}
            </h1>
            <PageActions url={page.url} className="max-md:hidden" />
          </div>
          <p className="mt-3 max-w-xl text-base/6.5 text-muted-foreground md:text-lg/7">
            {description}
          </p>
          <PageActions url={page.url} className="mt-5 md:hidden" />
        </header>
        <div className="docs-text px-(--docs-gutter) pt-10 pb-20 lg:pt-12">
          <Content components={mdxComponents} />
        </div>
        <DocsPager url={page.url} />
      </main>
      <DocsTocPill key={`${page.url}-pill`} toc={toc} />
      <div className="max-xl:hidden xl:col-start-3 xl:row-span-2 xl:row-start-1">
        <DocsToc key={page.url} toc={toc} />
      </div>
    </>
  );
}

export default DocsPage;
