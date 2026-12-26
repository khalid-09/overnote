import { createSubmit } from "../lib/create-submit";
import { formText } from "../lib/form-text";
import FailureMessage from "./failure-message";
import NameField from "./name-field";
import SubmitButton from "./submit-button";

type NameFormProps = {
  value?: string;
  action: string;
  failure: string;
  onSubmit: (name: string) => Promise<void>;
};

function NameForm(props: NameFormProps) {
  const { pending, failed, onSubmit } = createSubmit((data) =>
    props.onSubmit(formText(data, "name").trim()),
  );

  return (
    <form class="flex flex-col gap-3.5 px-4 pbs-3.5 pbe-4" onSubmit={onSubmit}>
      <NameField value={props.value} />
      <FailureMessage visible={failed()}>{props.failure}</FailureMessage>
      <SubmitButton pending={pending()}>{props.action}</SubmitButton>
    </form>
  );
}

export default NameForm;
