import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const data = [
  {
    question: "Will my visitors see the toolbar?",
    answer:
      "Not by default. It’s on while you develop and on Vercel previews, and off everywhere else. While it’s off, visitors download none of it. One option turns it on for your live site.",
  },
  {
    question: "What if the element I commented on is removed?",
    answer:
      "The comment stays in the inbox. If it was left on some text, it shows that text, so you still know what it was about.",
  },
  {
    question: "Can I take back a client’s link?",
    answer:
      "Yes. An admin can turn it off, or swap it for a new one, from the toolbar.",
  },
  {
    question: "Does it work without Next.js?",
    answer:
      "Not yet. It needs Next.js 15 or newer, React 18.2 or newer and a Postgres database.",
  },
  {
    question: "What does it cost?",
    answer:
      "Nothing. It’s open source under the MIT license, and it runs on your own site and database.",
  },
] as const;

function FAQs() {
  return (
    <section
      aria-labelledby="questions-title"
      className="line-bleed grid grid-cols-1 lg:grid-cols-[1fr_2fr]"
    >
      <h2
        id="questions-title"
        className="px-5 py-12 text-[28px]/8.5 font-medium tracking-[-0.03em] md:px-8 md:py-10 md:text-[32px]/9.5"
      >
        Questions.{" "}
        <span className="text-muted-foreground">
          The ones to ask before you install anything.
        </span>
      </h2>
      <Accordion className="max-lg:border-t lg:border-l">
        {data.map(({ question, answer }) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger className="items-center gap-4 rounded-none p-5 text-base/6 hover:no-underline focus-visible:ring-inset md:px-8">
              {question}
            </AccordionTrigger>
            <AccordionContent
              hiddenUntilFound
              className="max-w-2xl px-5 pb-6 text-[15px]/6 text-muted-foreground md:px-8"
            >
              <p>{answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export default FAQs;
