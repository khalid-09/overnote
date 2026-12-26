import CheckIcon from "./icons/check-icon";

function ResolvedLabel() {
  return (
    <span class="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-accent ps-1.5 pe-2 text-[11px] font-medium text-subtle-foreground">
      <CheckIcon class="size-3" stroke-width="2.25" />
      Resolved
    </span>
  );
}

export default ResolvedLabel;
