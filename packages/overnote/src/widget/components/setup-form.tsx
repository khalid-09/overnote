import { MAX_NAME } from "../../domain/limits";
import type { NewAccount } from "../../domain/person";
import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import EmailField from "./email-field";
import FailureMessage from "./failure-message";
import PasswordField from "./password-field";
import SubmitButton from "./submit-button";
import { Field, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";

type SetupFormProps = {
  onSubmit: (account: NewAccount) => Promise<void>;
};

function SetupForm(props: SetupFormProps) {
  const { pending, failed, onSubmit } = createSubmit((data) =>
    props.onSubmit({
      name: formText(data, "name").trim(),
      email: formText(data, "email"),
      password: formText(data, "password"),
    }),
  );

  return (
    <form class="flex flex-col gap-3.5" onSubmit={onSubmit}>
      <Field name="name">
        <FieldLabel>Name</FieldLabel>
        <Input
          autocomplete="name"
          required
          maxlength={MAX_NAME}
          // Not only spaces.
          pattern=".*\S.*"
        />
        <FieldError>Enter your name.</FieldError>
      </Field>
      <EmailField />
      <PasswordField isNew />
      <FailureMessage visible={failed()}>
        Couldn't create the account. Try again.
      </FailureMessage>
      <SubmitButton pending={pending()}>Create Account</SubmitButton>
    </form>
  );
}

export default SetupForm;
