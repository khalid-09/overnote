import "@/app/globals.css";
import type { Metadata } from "next";
import Providers from "@/components/providers";
import { fontVariables } from "@/app/fonts";
import { env } from "@/env";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: env.NEXT_PUBLIC_SITE_URL,
  title: "Overnote: Figma-style comments for Next.js",
  description:
    "Overnote adds Figma-style comments to your Next.js site. Clients click what they mean and say it there. You host it, so every word stays in your own database.",
  openGraph: { siteName: "Overnote", type: "website", url: "./" },
  twitter: { card: "summary_large_image" },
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
