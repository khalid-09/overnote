import type { PasswordInputController } from "@ui-sdk/solid/password-input";
import { Show } from "solid-js";
import { MAX_PASSWORD, MIN_PASSWORD } from "../../domain/limits";
import { Field, FieldDescription, FieldError, FieldLabel } from "./ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "./ui/password-input";

type PasswordFieldProps = {
  /** Whether it's being chosen, which shows the length it needs. */
  isNew?: boolean;
  /** Why the server refused it. */
  error?: string | undefined;
  controller?: PasswordInputController;
  onValueChange?: () => void;
};

function PasswordField(props: PasswordFieldProps) {
  const missing = () =>
    props.isNew
      ? `Use between ${MIN_PASSWORD} and ${MAX_PASSWORD} characters.`
      : "Enter your password.";

  return (
    <Field name="password" {...(props.error ? { invalid: true } : {})}>
      <FieldLabel>Password</FieldLabel>
      <PasswordInput
        required
        autoComplete={props.isNew ? "new-password" : "current-password"}
        {...(props.controller ? { controller: props.controller } : {})}
        onValueChange={() => props.onValueChange?.()}
      >
        {/* A pattern, because maxlength would silently cut a pasted password. */}
        <PasswordInputControl
          pattern={
            props.isNew ? `.{${MIN_PASSWORD},${MAX_PASSWORD}}` : undefined
          }
        />
        <PasswordInputToggle aria-label="Show password">
          Show
        </PasswordInputToggle>
      </PasswordInput>
      <FieldError>{props.error ?? missing()}</FieldError>
      <Show when={props.isNew}>
        <FieldDescription class="data-invalid:hidden">
          {`At least ${MIN_PASSWORD} characters.`}
        </FieldDescription>
      </Show>
    </Field>
  );
}

export default PasswordField;
