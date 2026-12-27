import { GITHUB_URL } from "@/lib/constants";

function Footer() {
  return (
    <footer className="line-bleed flex items-center justify-between gap-4 p-5 text-sm text-muted-foreground md:px-8">
      <small className="text-sm">Open source, MIT license</small>
      <a
        href={GITHUB_URL}
        className="rounded-sm py-1 transition-colors duration-150 hover:text-foreground"
      >
        GitHub
      </a>
    </footer>
  );
}

export default Footer;
