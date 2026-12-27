import { cn } from "@/lib/utils";

type DemoToolbarProps = {
  commenting?: boolean;
  onToggle?: () => void;
};

function DemoToolbar({ commenting = false, onToggle }: DemoToolbarProps) {
  const Tag = onToggle ? "button" : "span";

  return (
    <div className="w-fit rounded-full border border-white/10 bg-neutral-950/92 p-1 shadow-xl">
      <Tag
        {...(onToggle && {
          type: "button" as const,
          "aria-pressed": commenting,
          onClick: onToggle,
        })}
        className={cn(
          "flex h-9 items-center gap-2 rounded-full ps-3 pe-2 text-[13px] font-medium text-white/86 select-none focus-visible:outline-ring",
          commenting && "bg-brand text-white",
          onToggle &&
            "transition-[scale] duration-150 active:scale-97 motion-reduce:transition-none",
          onToggle && !commenting && "hover:bg-white/10 hover:text-white",
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          className={cn(
            "size-4 transition-[rotate] duration-150 ease-out-strong motion-reduce:transition-none",
            !commenting && "-rotate-90",
          )}
        >
          <path d="M3 3h9a9 9 0 1 1-9 9Z" />
        </svg>
        {commenting ? "Commenting" : "Comment"}
        <kbd
          aria-hidden="true"
          className={cn(
            "flex h-5 min-w-5 items-center justify-center rounded-sm border border-white/14 px-1.25 font-mono text-[11px] text-white/62",
            commenting && "border-white/32 text-white",
          )}
        >
          {commenting ? "Esc" : "C"}
        </kbd>
      </Tag>
    </div>
  );
}

export default DemoToolbar;
