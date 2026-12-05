import type { Metadata } from "next";
import { OvernoteToolbar } from "overnote/next";
import { overnote } from "@/configs/overnote.config";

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
        <OvernoteToolbar overnote={overnote} />
      </body>
    </html>
  );
}

export default RootLayout;
