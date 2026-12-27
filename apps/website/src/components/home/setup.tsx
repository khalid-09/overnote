import { codeToHtml } from "shiki";
import SetupTabs from "@/components/home/setup-tabs";
import { GITHUB_URL } from "@/lib/constants";

const STEPS = [
  {
    title: "Configure",
    text: "Give it your database and a secret of your own.",
    path: "configs/overnote.config.ts",
    code: `import { createOvernote, postgresAdapter } from "overnote";

export const overnote = createOvernote({
  db: postgresAdapter({ url: process.env.DATABASE_URL! }),
  secret: process.env.OVERNOTE_SECRET!,
});`,
  },
  {
    title: "Add the route",
    text: "One file serves everything the toolbar needs.",
    path: "app/api/overnote/[[...path]]/route.ts",
    code: `import { toNextJsHandler } from "overnote/next";
import { overnote } from "@/configs/overnote.config";

export const { GET, POST, PATCH, DELETE } =
  toNextJsHandler(overnote);`,
  },
  {
    title: "Show the toolbar",
    text: "Put it in your layout, and it’s on every page.",
    path: "app/layout.tsx",
    code: `import { OvernoteToolbar } from "overnote/next";
import { overnote } from "@/configs/overnote.config";

<body>
  {children}
  <OvernoteToolbar overnote={overnote} />
</body>`,
  },
];

const highlight = (code: string) =>
  codeToHtml(code, {
    lang: "tsx",
    theme: "github-dark-default",
    colorReplacements: { "#0d1117": "transparent" },
    transformers: [
      {
        line: (node, line) => {
          node.properties.style = `animation-delay:${line * 45}ms`;
        },
      },
    ],
  });

const FACTS = [
  {
    title: "Your database.",
    text: "Comments and people live in your Postgres, in their own schema.",
  },
  {
    title: "Off in production.",
    text: "Visitors download none of it until you turn it on.",
  },
  {
    title: "Your styles, untouched.",
    text: "The toolbar runs in a shadow root, so no CSS leaks either way.",
  },
];

async function Setup() {
  const html = await Promise.all(STEPS.map(({ code }) => highlight(code)));

  return (
    <section
      id="setup"
      aria-labelledby="setup-title"
      className="line-bleed scroll-mt-14"
    >
      <div className="px-5 py-16 md:px-8 md:py-24">
        <h2
          id="setup-title"
          className="max-w-3xl text-[28px]/8.5 font-medium tracking-[-0.03em] md:text-5xl/13"
        >
          Three files.{" "}
          <span className="text-muted-foreground">
            Give it a Postgres database and it makes its own tables on the first
            request.
          </span>
        </h2>
        <p className="mt-6 text-[15px]/6 text-muted-foreground">
          Not on npm yet.{" "}
          <a
            href={GITHUB_URL}
            className="rounded-sm text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
          >
            Follow the first release on GitHub
          </a>
        </p>
      </div>
      <SetupTabs steps={STEPS} html={html} />
      <dl className="grid md:grid-cols-3">
        {FACTS.map(({ title, text }) => (
          <div
            key={title}
            className="border-t px-5 py-8 text-[15px]/6 text-pretty text-muted-foreground *:inline md:px-8 md:py-12 md:not-first:border-l"
          >
            <dt className="font-medium text-foreground">{title}</dt>{" "}
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default Setup;
