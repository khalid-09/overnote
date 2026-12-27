import { CheckIcon, CopyIcon as SheetsIcon } from "lucide-react";
import IconSwap from "@/components/icon-swap";

type CopyIconProps = {
  copied: boolean;
};

function CopyIcon({ copied }: CopyIconProps) {
  const Icon = copied ? CheckIcon : SheetsIcon;

  return (
    <IconSwap name={copied ? "copied" : "copy"}>
      <Icon className="size-3.5" />
    </IconSwap>
  );
}

export default CopyIcon;
