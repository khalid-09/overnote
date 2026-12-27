import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Overnote",
  description: "Figma-style comments on your live website.",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

export default RootLayout;
