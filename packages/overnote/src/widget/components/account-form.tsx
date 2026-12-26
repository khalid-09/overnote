import { createInputController } from "@ui-sdk/solid/input";
import { createSignal } from "solid-js";
import type { NewAccount } from "../../domain/person";
import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import type { AccountResult } from "../types";
import EmailField from "./email-field";
import FailureMessage from "./failure-message";
import NameField from "./name-field";
import PasswordField from "./password-field";
import SubmitButton from "./submit-button";

type AccountFormProps = {
  name?: string | undefined;
  action: string;
  onSubmit: (account: NewAccount) => Promise<AccountResult>;
};

function AccountForm(props: AccountFormProps) {
  const [isTaken, setIsTaken] = createSignal(false);
  const email = createInputController();

  const { pending, failed, onSubmit } = createSubmit(async (data) => {
    setIsTaken(false);
    const result = await props.onSubmit({
      name: formText(data, "name").trim(),
      email: formText(data, "email"),
      password: formText(data, "password"),
    });
    if (result !== "email-taken") return;

    setIsTaken(true);
    email.focus();
  });

  return (
    <form class="flex flex-col gap-3.5" onSubmit={onSubmit}>
      <NameField isOwn value={props.name} />
      <EmailField
        error={isTaken() ? "Someone already uses this email." : undefined}
        controller={email}
        onValueChange={() => setIsTaken(false)}
      />
      <PasswordField isNew />
      <FailureMessage visible={failed()}>
        Couldn't create the account. Try again.
      </FailureMessage>
      <SubmitButton pending={pending()}>{props.action}</SubmitButton>
    </form>
  );
}

export default AccountForm;
