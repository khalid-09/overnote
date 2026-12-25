import { createPasswordInputController } from "@ui-sdk/solid/password-input";
import { createSignal } from "solid-js";
import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import type { Login, LoginResult } from "../types";
import EmailField from "./email-field";
import FailureMessage from "./failure-message";
import PasswordField from "./password-field";
import SubmitButton from "./submit-button";

const REFUSED = {
  done: undefined,
  wrong: "That email and password don't match.",
  "too-many": "Too many tries. Wait a moment, then try again.",
} satisfies Record<LoginResult, string | undefined>;

type LoginFormProps = {
  onSubmit: (login: Login) => Promise<LoginResult>;
};

function LoginForm(props: LoginFormProps) {
  const [refused, setRefused] = createSignal<string>();
  const password = createPasswordInputController();

  const { pending, failed, onSubmit } = createSubmit(async (data) => {
    setRefused(undefined);
    const result = await props.onSubmit({
      email: formText(data, "email"),
      password: formText(data, "password"),
    });
    if (result === "done") return;

    // Cleared first: a change to the password takes the message away.
    if (result === "wrong") password.clear();
    setRefused(REFUSED[result]);
    password.focus();
  });

  return (
    <form class="flex flex-col gap-3.5" onSubmit={onSubmit}>
      <EmailField />
      <PasswordField
        error={refused()}
        controller={password}
        onValueChange={() => setRefused(undefined)}
      />
      <FailureMessage visible={failed()}>
        Couldn't log in. Try again.
      </FailureMessage>
      <SubmitButton pending={pending()}>Log In</SubmitButton>
      <p class="text-center text-xs/4.5 text-pretty text-muted-foreground">
        Forgot your password? Ask an admin for a reset link.
      </p>
    </form>
  );
}

export default LoginForm;
