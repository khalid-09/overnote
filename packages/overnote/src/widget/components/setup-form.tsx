import type { NewAccount } from "../../domain/person";
import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import EmailField from "./email-field";
import FailureMessage from "./failure-message";
import NameField from "./name-field";
import PasswordField from "./password-field";
import SubmitButton from "./submit-button";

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
      <NameField isOwn />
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
