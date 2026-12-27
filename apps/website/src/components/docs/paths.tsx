import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

type PathsProps = {
  items: { title: string; text: string; href: string }[];
};

function Paths({ items }: PathsProps) {
  return (
    <ul className="-mx-(--docs-gutter) list-none! space-y-0! divide-y border-y ps-0!">
      {items.map(({ title, text, href }) => (
        <li key={href}>
          <Link
            href={href}
            className="group/path flex items-center gap-4 px-(--docs-gutter) py-4.5 hover:bg-secondary/60 focus-visible:-outline-offset-2 dark:hover:bg-card/60"
          >
            <span className="min-w-0 flex-1 sm:grid sm:grid-cols-[2fr_3fr] sm:items-baseline sm:gap-6">
              <span className="block font-heading text-[17px]/6 font-medium text-foreground md:text-lg/6">
                {title}
              </span>
              <span className="block text-sm/6 text-muted-foreground md:text-[15px]/6">
                {text}
              </span>
            </span>
            <ArrowRightIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-out-strong group-hover/path:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default Paths;
