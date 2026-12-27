import { Familjen_Grotesk, Inter, JetBrains_Mono } from "next/font/google";

const familjenGrotesk = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  preload: false,
});

export const fontVariables = [familjenGrotesk, inter, jetbrainsMono]
  .map((font) => font.variable)
  .join(" ");
