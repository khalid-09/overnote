import type { Metadata } from "next";
import Closing from "@/components/home/closing";
import Comparison from "@/components/home/comparison";
import Features from "@/components/home/features";
import Footer from "@/components/home/footer";
import Header from "@/components/home/header";
import Hero from "@/components/home/hero";
import Faqs from "@/components/home/faqs";
import Roles from "@/components/home/roles";
import Setup from "@/components/home/setup";
import { env } from "@/env";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Google reads the site's name in search results from this.
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Overnote",
  url: env.NEXT_PUBLIC_SITE_URL,
});

const band = (
  <div aria-hidden="true" className="line-bleed h-10 canvas-dots md:h-14" />
);

function HomePage() {
  return (
    <div className="overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <Header />
      <div className="mx-auto max-w-6xl border-x">
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          {band}
          <Comparison />
          {band}
          <Features />
          {band}
          <Roles />
          {band}
          <Setup />
          {band}
          <Faqs />
          {band}
          <Closing />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default HomePage;
