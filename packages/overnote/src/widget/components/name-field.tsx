import { MAX_NAME } from "../../domain/limits";
import { Field, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";

type NameFieldProps = {
  /** Whether people type their own name, which the browser can fill in. */
  isOwn?: boolean;
  value?: string | undefined;
};

function NameField(props: NameFieldProps) {
  return (
    <Field name="name">
      <FieldLabel>Name</FieldLabel>
      <Input
        autocomplete={props.isOwn ? "name" : "off"}
        defaultValue={props.value ?? ""}
        required
        maxlength={MAX_NAME}
        // Not only spaces.
        pattern=".*\S.*"
      />
      <FieldError>
        {props.isOwn ? "Enter your name." : "Enter a name."}
      </FieldError>
    </Field>
  );
}

export default NameField;
