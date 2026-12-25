import { Author } from "../../domain/author";

export const isReviewer = Author.guards.Reviewer;

export const roleLabel = (author: Author): string =>
  Author.match(author, {
    User: ({ role }) => (role === "admin" ? "Admin" : "Member"),
    Reviewer: () => "Reviewer",
  });

export const firstName = (name: string): string =>
  name.trim().split(/\s+/)[0] ?? "";

/** The first letters of a person's first and last names. */
export const initials = (name: string): string => {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words.at(-1)] : words;
  // The "u" flag keeps a letter made of two code units whole.
  return ends
    .map((word) => word?.match(/./u)?.[0] ?? "")
    .join("")
    .toUpperCase();
};
