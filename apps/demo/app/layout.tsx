import type { Metadata } from "next";
import OvernoteToolbar from "@/app/overnote-toolbar";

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
        <OvernoteToolbar projectId="demo" />
      </body>
    </html>
  );
}

export default RootLayout;
