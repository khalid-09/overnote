"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import LogoMark from "@/components/home/logo-mark";
import { Button } from "@/components/ui/button";
import { GITHUB_URL } from "@/lib/constants";

const links = [
  { label: "Features", href: "#features" },
  { label: "Setup", href: "#setup" },
  { label: "GitHub", href: GITHUB_URL },
] as const;

function Header() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
      <a
        href="#main"
        className="absolute top-2 left-2 z-10 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground not-focus:sr-only"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center border-x px-5 text-sm md:px-8">
        <Link
          href="/"
          className="mr-auto flex items-center gap-2 rounded-md text-[17px] font-semibold tracking-[-0.03em]"
        >
          <LogoMark className="size-5" />
          Overnote
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-1">
            {links.map(({ label, href }) => (
              <li key={label} className="max-sm:first:hidden">
                <a
                  href={href}
                  className="block rounded-full px-3 py-1.5 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Button
          variant="ghost"
          size="icon"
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
