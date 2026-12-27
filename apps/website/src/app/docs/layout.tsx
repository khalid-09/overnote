import type { Metadata } from "next";
import DocsMenu from "@/components/docs/docs-menu";
import DocsNav from "@/components/docs/docs-nav";
import DocsSearch from "@/components/docs/docs-search";
import Footer from "@/components/home/footer";
import Header from "@/components/home/header";
import { source } from "@/lib/source";

export const metadata: Metadata = {
  title: { template: "%s | Overnote Docs", default: "Overnote Docs" },
};

type DocsLayoutProps = {
  children: React.ReactNode;
};

function DocsLayout({ children }: DocsLayoutProps) {
  const tree = source.getPageTree();

  return (
    <div className="overflow-x-clip">
      <Header
        className="max-[102rem]:border-x-transparent"
        sections={false}
        start={<DocsMenu tree={tree} />}
      >
        <DocsSearch tree={tree} />
      </Header>
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-[1fr_auto] xl:grid-cols-[minmax(15rem,1fr)_minmax(0,72rem)_minmax(15rem,1fr)]">
        <div className="max-lg:hidden">
          <div className="sticky top-14 ms-auto max-h-[calc(100dvh-3.5rem)] w-60 overflow-y-auto overscroll-contain py-14">
            <DocsNav tree={tree} />
          </div>
        </div>
        {children}
        <div className="border-x max-xl:pb-20 lg:col-start-2">
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default DocsLayout;
