import { getCssSelector } from "css-selector-generator";
import { MAX_ANCHOR_TEXT } from "../../domain/limits";
import type { ServerAnchor } from "../types";
import type { Anchor } from "./comment";

const clamp = (fraction: number) => Math.min(1, Math.max(0, fraction));

const textOf = (element: Element) => {
  return (element.textContent ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_ANCHOR_TEXT);
};

// One side may have grown or shrunk since the comment was left, so either
// containing the other is close enough. Nothing stored can't be checked.
const sameText = (stored: string, current: string) => {
  return !stored || stored.includes(current) || current.includes(stored);
};

// The deepest elements showing exactly this text. An ancestor that only wraps
// one of them would match too, so it's dropped.
const findByText = (text: string) => {
  if (!text) return [];
  const matches = [...document.body.querySelectorAll("*")].filter(
    (element) => textOf(element) === text,
  );
  return matches.filter(
    (element) =>
      !matches.some((other) => other !== element && element.contains(other)),
  );
};

const querySelector = (selector: string) => {
  try {
    return document.querySelector(selector);
  } catch {
    return null;
  }
};

export const toServerAnchor = ({ element, x, y }: Anchor): ServerAnchor => {
  return {
    selector: getCssSelector(element, {
      // Stable hooks first; positions only when nothing else is unique.
      selectors: ["id", "attribute", "class", "tag", "nthoftype"],
      ignoreGeneratedClassNames: true,
    }),
    text: textOf(element),
    x: clamp(x),
    y: clamp(y),
  };
};

/** The element a stored anchor points at now, or undefined when it's gone. */
export const fromServerAnchor = ({
  selector,
  text,
  x,
  y,
}: ServerAnchor): Anchor | undefined => {
  const bySelector = querySelector(selector);
  if (bySelector && sameText(text, textOf(bySelector))) {
    return { element: bySelector, x, y };
  }

  // A text match only counts when exactly one element has it.
  const [onlyMatch, ...others] = findByText(text);
  if (onlyMatch && others.length === 0) return { element: onlyMatch, x, y };

  return undefined;
};
