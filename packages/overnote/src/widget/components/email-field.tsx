import type { InputController } from "@ui-sdk/solid/input";
import { Field, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";

type EmailFieldProps = {
  /** Why the server refused it. */
  error?: string | undefined;
  controller?: InputController;
  onValueChange?: () => void;
};

function EmailField(props: EmailFieldProps) {
  return (
    <Field name="email" {...(props.error ? { invalid: true } : {})}>
      <FieldLabel>Email</FieldLabel>
      <Input
        type="email"
        // "username" is what password managers look for beside a password.
        autocomplete="username"
        required
        maxlength={254}
        // Browsers accept an address with no dot, like "maya@studio".
        pattern="[^@]+@[^@]+\.[^@]+"
        {...(props.controller ? { controller: props.controller } : {})}
        onValueChange={() => props.onValueChange?.()}
      />
      <FieldError>
        {props.error ?? "Enter an email like maya@example.com."}
      </FieldError>
    </Field>
  );
}

export default EmailField;
