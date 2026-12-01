import { cn } from "../lib/utils";

type CommentHintProps = {
  visible: boolean;
  // Shown from the keyboard: appear at once, no animation.
  instant: boolean;
};

function CommentHint(props: CommentHintProps) {
  return (
    <div
      class={cn(
        "fixed inset-x-0 bottom-21 z-2147483647 mx-auto flex w-fit items-center gap-2 rounded-full border border-white/10 bg-[#171717] py-1.75 ps-3 pe-2 font-sans text-[12px] leading-none font-medium whitespace-nowrap text-white/92 shadow-[0_8px_24px_rgb(0_0_0/0.16)] transition-[opacity,translate,visibility] ease-out",
        props.visible
          ? "visible translate-y-0 opacity-100"
          : "pointer-events-none invisible translate-y-1 opacity-0 motion-reduce:translate-y-0",
        props.instant ? "duration-0" : "duration-150",
      )}
    >
      Click anywhere to leave a comment
      <span
        class="inline-flex h-4.5 items-center justify-center rounded-[5px] border border-white/14 px-1.25 font-mono text-[10px] leading-none text-white/62"
        aria-hidden="true"
      >
        Esc
      </span>
    </div>
  );
}

export default CommentHint;
