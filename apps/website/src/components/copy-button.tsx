"use client";

import CopyIcon from "@/components/copy-icon";
import { useCopied } from "@/hooks/use-copied";

type CopyButtonProps = {
  getText: () => string;
};

function CopyButton({ getText }: CopyButtonProps) {
  const [copied, setCopied] = useCopied();

  const copy = async () => {
    await navigator.clipboard.writeText(getText());
    setCopied(true);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-white/62 transition-[scale] duration-150 hover:bg-white/10 hover:text-white active:scale-97"
    >
      <CopyIcon copied={copied} />
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

export default CopyButton;
