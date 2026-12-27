import "@/app/globals.css";
import type { Metadata } from "next";
import Providers from "@/components/providers";
import { fontVariables } from "@/app/fonts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Overnote",
  description: "Figma-style comments on your live website.",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn("motion-safe:scroll-smooth", fontVariables)}
      suppressHydrationWarning
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

export default RootLayout;
