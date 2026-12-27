"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import LogoMark from "@/components/home/logo-mark";
import { Button } from "@/components/ui/button";
import { GITHUB_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const links = [
  { label: "Features", href: "/#features", section: true },
  { label: "Setup", href: "/#setup", section: true },
  { label: "Docs", href: "/docs", section: false },
] as const;

type HeaderProps = {
  className?: string;
  sections?: boolean;
  start?: React.ReactNode;
  children?: React.ReactNode;
};

function Header({ className, sections = true, start, children }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();

  const shown = sections ? links : links.filter(({ section }) => !section);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
      <a
        href="#main"
        className="absolute top-2 left-2 z-10 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground not-focus:sr-only"
      >
        Skip to content
      </a>
      <div
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center border-x px-5 text-sm md:px-8",
          className,
        )}
      >
        {start}
        <Link
          href="/"
          className="mr-auto flex items-center gap-2 rounded-md text-[17px] font-semibold tracking-[-0.03em]"
        >
          <LogoMark className="size-5" />
          Overnote
        </Link>
        {children}
        <nav aria-label="Main">
          <ul className="flex items-center gap-1">
            {shown.map(({ label, href, section }) => (
              <li
                key={label}
                className={cn(
                  section && "max-sm:hidden",
                  // The docs menu is already there on these screens.
                  !sections && "max-lg:hidden",
                )}
              >
                <Link
                  href={href}
                  className="block rounded-full px-3 py-1.5 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={GITHUB_URL}
                className="flex items-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground max-sm:size-9 max-sm:justify-center sm:px-3 sm:py-1.5"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="size-3.75 sm:hidden"
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
                <span className="max-sm:sr-only">GitHub</span>
              </a>
            </li>
          </ul>
        </nav>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground max-md:-me-2.5 max-md:size-9"
          aria-label="Change theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4.5"
          >
            <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
            <path d="M12 3l0 18" />
            <path d="M12 9l4.65 -4.65" />
            <path d="M12 14.3l7.37 -7.37" />
            <path d="M12 19.6l8.85 -8.85" />
          </svg>
        </Button>
      </div>
    </header>
  );
}

export default Header;
