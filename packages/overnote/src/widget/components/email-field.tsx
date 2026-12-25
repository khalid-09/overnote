import { Field, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";

function EmailField() {
  return (
    <Field name="email">
      <FieldLabel>Email</FieldLabel>
      <Input
        type="email"
        // "username" is what password managers look for beside a password.
        autocomplete="username"
        required
        maxlength={254}
        // Browsers accept an address with no dot, like "maya@studio".
        pattern="[^@]+@[^@]+\.[^@]+"
      />
      <FieldError>Enter an email like maya@example.com.</FieldError>
    </Field>
  );
}

export default EmailField;
