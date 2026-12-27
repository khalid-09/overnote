import LogoMark from "@/components/home/logo-mark";
import { buttonVariants } from "@/components/ui/button";

function Closing() {
  return (
    <section
      aria-labelledby="closing-title"
      className="line-bleed flex flex-col items-start px-5 py-24 md:px-8 md:py-32"
    >
      <LogoMark className="size-12" />
      <h2
        id="closing-title"
        className="mt-8 text-5xl/12 font-medium tracking-[-0.04em] md:text-8xl/23"
      >
        Never ask “which button?” again
      </h2>
      <a
        href="#setup"
        className={buttonVariants({ size: "lg", className: "mt-8" })}
      >
        Get Started
      </a>
    </section>
  );
}

export default Closing;
