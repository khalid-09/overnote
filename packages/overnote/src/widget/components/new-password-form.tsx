import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import FailureMessage from "./failure-message";
import PasswordField from "./password-field";
import SubmitButton from "./submit-button";

type NewPasswordFormProps = {
  email: string;
  onSubmit: (password: string) => Promise<void>;
};

function NewPasswordForm(props: NewPasswordFormProps) {
  const { pending, failed, onSubmit } = createSubmit((data) =>
    props.onSubmit(formText(data, "password")),
  );

  return (
    <form class="flex flex-col gap-3.5" onSubmit={onSubmit}>
      {/* Tells password managers which login to update. */}
      <input
        type="email"
        autocomplete="username"
        value={props.email}
        readonly
        hidden
      />
      <PasswordField isNew label="New Password" />
      <FailureMessage visible={failed()}>
        Couldn't save the password. Try again.
      </FailureMessage>
      <SubmitButton pending={pending()}>Save and Log In</SubmitButton>
    </form>
  );
}

export default NewPasswordForm;
