import type { Metadata } from "next";
import { Overnote } from "overnote/react";

export const metadata: Metadata = {
  title: "Overnote Demo",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        {children}
        <Overnote projectId="demo" />
      </body>
    </html>
  );
}

export default RootLayout;
