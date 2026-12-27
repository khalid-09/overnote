import Closing from "@/components/home/closing";
import Comparison from "@/components/home/comparison";
import Features from "@/components/home/features";
import Footer from "@/components/home/footer";
import Header from "@/components/home/header";
import Hero from "@/components/home/hero";
import Faqs from "@/components/home/faqs";
import Roles from "@/components/home/roles";
import Setup from "@/components/home/setup";

const band = (
  <div aria-hidden="true" className="line-bleed h-10 canvas-dots md:h-14" />
);

function HomePage() {
  return (
    <div className="overflow-x-clip">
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
