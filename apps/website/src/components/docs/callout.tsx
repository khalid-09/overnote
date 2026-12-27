type CalloutProps = {
  children: React.ReactNode;
};

function Callout({ children }: CalloutProps) {
  return (
    <aside className="flex gap-3.5 rounded-xl border bg-secondary/60 p-4 dark:bg-card/60">
      <span
        aria-hidden="true"
        className="mt-1 size-4 shrink-0 rounded-full rounded-tl-xs bg-brand"
      />
      <div className="min-w-0 space-y-3 [&_code]:bg-foreground/6">
        {children}
      </div>
    </aside>
  );
}

export default Callout;
