import { validityChanged } from "@ui-sdk/core/renderer";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/solid/field";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function Field(
  props: Omit<ComponentProps<typeof FieldPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <FieldPrimitive
      class={cn("flex flex-col gap-1.5", props.class)}
      // UI SDK listens for typing on the document, where an event from a shadow
      // root no longer names its field, so errors would stay once fixed.
      onInput={({ target }) => {
        if (target instanceof HTMLElement) validityChanged(target);
      }}
      {...omit(props, "class")}
    />
  );
}

function FieldLabel(
  props: Omit<ComponentProps<typeof FieldLabelPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <FieldLabelPrimitive
      class={cn("text-xs/4 font-medium text-foreground", props.class)}
      {...omit(props, "class")}
    />
  );
}

function FieldDescription(
  props: Omit<ComponentProps<typeof FieldDescriptionPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <FieldDescriptionPrimitive
      class={cn("text-xs/4.5 text-muted-foreground", props.class)}
      {...omit(props, "class")}
    />
  );
}

function FieldError(
  props: Omit<
    ComponentProps<typeof FieldErrorPrimitive>,
    "class" | "children"
  > & { class?: string; children: string },
) {
  return (
    <FieldErrorPrimitive
      class={cn("text-xs/4.5 text-destructive-soft", props.class)}
      {...omit(props, "class", "children")}
    >
      <span class="sr-only">Error: </span>
      {props.children}
    </FieldErrorPrimitive>
  );
}

export { Field, FieldDescription, FieldError, FieldLabel };
