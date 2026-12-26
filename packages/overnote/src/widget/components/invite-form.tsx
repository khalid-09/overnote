import { createSignal } from "solid-js";
import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import type { JoinsAs } from "../types";
import FailureMessage from "./failure-message";
import JoinsAsField from "./joins-as-field";
import NameField from "./name-field";
import SubmitButton from "./submit-button";

type InviteFormProps = {
  onSubmit: (name: string, joinsAs: JoinsAs) => Promise<void>;
};

function InviteForm(props: InviteFormProps) {
  const [joinsAs, setJoinsAs] = createSignal<JoinsAs>("reviewer");
  const { pending, failed, onSubmit } = createSubmit((data) =>
    props.onSubmit(formText(data, "name").trim(), joinsAs()),
  );

  return (
    <form
      class="flex scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent flex-col gap-3.5 overflow-y-auto px-4 pbs-3.5 pbe-4"
      onSubmit={onSubmit}
    >
      <NameField />
      <JoinsAsField value={joinsAs()} onValueChange={setJoinsAs} />
      <FailureMessage visible={failed()}>
        Couldn't create the link. Try again.
      </FailureMessage>
      <SubmitButton pending={pending()}>Create Link</SubmitButton>
    </form>
  );
}

export default InviteForm;
