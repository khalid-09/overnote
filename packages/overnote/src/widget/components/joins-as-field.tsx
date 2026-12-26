import { For } from "solid-js";
import type { JoinsAs } from "../types";
import { Field, FieldLabel } from "./ui/field";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

const OPTIONS = [
  {
    value: "reviewer",
    label: "Reviewer",
    description: "Comments from their own link. No password.",
  },
  {
    value: "member",
    label: "Member",
    description: "Comments with their own login.",
  },
  {
    value: "admin",
    label: "Admin",
    description: "Can also invite and remove people.",
  },
] satisfies { value: JoinsAs; label: string; description: string }[];

type JoinsAsFieldProps = {
  value: JoinsAs;
  onValueChange: (value: JoinsAs) => void;
};

function JoinsAsField(props: JoinsAsFieldProps) {
  return (
    <Field>
      <FieldLabel>Joins As</FieldLabel>
      <RadioGroup<JoinsAs>
        value={props.value}
        onValueChange={(value) => {
          if (value) props.onValueChange(value);
        }}
      >
        <For each={OPTIONS}>
          {(option) => (
            <label class="flex cursor-pointer gap-2.5 rounded-lg border border-input px-2.5 py-2.25 transition-[background-color,border-color] duration-150 ease-out hover:bg-field has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-data-checked:border-white/32 has-data-checked:bg-white/8">
              <RadioGroupItem value={option.value} class="mbs-px" />
              <span class="flex flex-col">
                <span class="text-[13px]/4.5 font-medium text-white">
                  {option.label}
                </span>
                <span class="text-xs/4 text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>
          )}
        </For>
      </RadioGroup>
    </Field>
  );
}

export default JoinsAsField;
