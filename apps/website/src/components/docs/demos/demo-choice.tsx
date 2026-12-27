"use client";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";

type DemoChoiceProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

function DemoChoice<T extends string>({
  label,
  options,
  value,
  onChange,
}: DemoChoiceProps<T>) {
  return (
    <div className="max-sm:w-full">
      <p className="mb-2 text-[13px]/5 font-medium">{label}</p>
      <SegmentedControl
        aria-label={label}
        value={value}
        onValueChange={(next) => {
          const option = options.find((name) => name === next);
          if (option) onChange(option);
        }}
        className="max-sm:flex"
      >
        {options.map((name) => (
          <SegmentedControlItem
            key={name}
            value={name}
            className="max-sm:px-1.5 max-sm:text-xs"
          >
            {name}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export default DemoChoice;
