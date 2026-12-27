import { Geist, Geist_Mono, Newsreader } from "next/font/google";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist" });

const serif = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  axes: ["opsz"],
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  preload: false,
});

export const fontVariables = [sans, serif, mono]
  .map((font) => font.variable)
  .join(" ");
