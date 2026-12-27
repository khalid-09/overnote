import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import Callout from "@/components/docs/callout";
import CodeBlock from "@/components/docs/code-block";
import CodeTabs from "@/components/docs/code-tabs";
import InitDemo from "@/components/docs/demos/init-demo";
import PathDemo from "@/components/docs/demos/path-demo";
import PinDemo from "@/components/docs/demos/pin-demo";
import RightsDemo from "@/components/docs/demos/rights-demo";
import SwitchDemo from "@/components/docs/demos/switch-demo";
import TryComment from "@/components/docs/demos/try-comment";
import DocsHeading from "@/components/docs/docs-heading";
import Paths from "@/components/docs/paths";
import Steps from "@/components/docs/steps";
import { TabsContent } from "@/components/ui/tabs";

export const mdxComponents: MDXComponents = {
  h2: (props) => <DocsHeading as="h2" {...props} />,
  h3: (props) => <DocsHeading as="h3" {...props} />,
  a: ({ href = "", ...props }) => (
    <Link
      href={href}
      className="rounded-sm underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
      {...props}
    />
  ),
  pre: ({ title, children }) => <CodeBlock title={title}>{children}</CodeBlock>,
  table: (props) => (
    <div className="scrollbar-thin overflow-x-auto">
      <table
        className="w-full text-left text-sm/6 md:text-[15px]/6"
        {...props}
      />
    </div>
  ),
  // remarkNpm's names. CodeTabs draws its own tab list.
  CodeBlockTabs: CodeTabs,
  CodeBlockTabsList: () => null,
  CodeBlockTabsTrigger: () => null,
  CodeBlockTab: (props: { value: string; children: React.ReactNode }) => (
    <TabsContent
      className="[&_figcaption]:hidden [&>figure]:rounded-none [&>figure]:inset-ring-0"
      {...props}
    />
  ),
  Callout,
  InitDemo,
  Paths,
  PathDemo,
  PinDemo,
  RightsDemo,
  Steps,
  SwitchDemo,
  TryComment,
};
