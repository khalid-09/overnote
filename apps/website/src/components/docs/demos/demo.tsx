import { cn } from "@/lib/utils";

type DemoProps = {
  label: string;
  controls?: React.ReactNode;
  caption: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

function Demo({ label, controls, caption, className, children }: DemoProps) {
  return (
    <section aria-label={label} className="-mx-(--docs-gutter) my-10 border-y">
      {controls && (
        <div className="flex flex-wrap gap-x-8 gap-y-4 border-b px-(--docs-gutter) py-4">
          {controls}
        </div>
      )}
      <div className="p-2">
        <div
          className={cn(
            "relative rounded-lg bg-secondary/60 canvas-dots dark:bg-card/60",
            className,
          )}
        >
          {children}
        </div>
      </div>
      <div
        role="status"
        className="flex min-h-14 items-center border-t px-(--docs-gutter) py-3 text-[15px]/6 text-pretty text-muted-foreground"
      >
        {caption}
      </div>
    </section>
  );
}

export default Demo;
