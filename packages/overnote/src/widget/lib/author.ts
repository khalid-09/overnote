import { Author } from "../../domain/author";
import type { Role } from "../../domain/person";

export const isReviewer = Author.guards.Reviewer;

export const roleName = (role: Role): string =>
  role === "admin" ? "Admin" : "Member";

export const roleLabel = (author: Author): string =>
  Author.match(author, {
    User: ({ role }) => roleName(role),
    Reviewer: () => "Reviewer",
  });

// Easy to tell apart, and dark enough for white initials. None is the blue of
// the pins or the red of a delete button.
const AVATAR_COLORS = [
  "bg-teal-700",
  "bg-violet-700",
  "bg-orange-700",
  "bg-pink-700",
  "bg-lime-700",
  "bg-sky-800",
  "bg-yellow-800",
];

/** A person's colour, the same everywhere they appear. */
export const avatarColor = (id: string | undefined): string | undefined =>
  // The end of these ids is random, so it spreads people over the colours.
  id && AVATAR_COLORS[parseInt(id.slice(-6), 16) % AVATAR_COLORS.length];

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
