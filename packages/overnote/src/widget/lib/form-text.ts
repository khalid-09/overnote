/** A text field's value. Anything else, such as a file, reads as empty. */
export const formText = (data: FormData, name: string): string => {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
};
