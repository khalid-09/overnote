import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl as PasswordInputControlPrimitive,
  PasswordInputToggle as PasswordInputTogglePrimitive,
} from "@ui-sdk/solid/password-input";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";
import { buttonVariants } from "./button";
import { inputVariants } from "./input";

function PasswordInput(
  props: Omit<ComponentProps<typeof PasswordInputPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <PasswordInputPrimitive
      class={cn("relative", props.class)}
      {...omit(props, "class")}
    />
  );
}

function PasswordInputControl(
  props: Omit<ComponentProps<typeof PasswordInputControlPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <PasswordInputControlPrimitive
      class={cn(inputVariants(), "pe-14.5", props.class)}
      {...omit(props, "class")}
    />
  );
}

function PasswordInputToggle(
  props: Omit<ComponentProps<typeof PasswordInputTogglePrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <PasswordInputTogglePrimitive
      class={cn(
        buttonVariants({ variant: "ghost" }),
        "absolute inset-e-1 top-1 px-2.5 aria-pressed:bg-accent aria-pressed:text-white",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

export { PasswordInput, PasswordInputControl, PasswordInputToggle };
