import { finder } from "@medv/finder";
import { MAX_ANCHOR_SELECTOR, MAX_ANCHOR_TEXT } from "../../domain/limits";
import type { ServerAnchor } from "../types";
import type { Anchor } from "./comment";

// Budget for finding a selector. Past it, finder falls back to a plain
// nth-of-type path from the body.
const SELECTOR_TIMEOUT_MS = 100;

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

const selectorFor = (element: Element) => {
  try {
    // An unbounded search froze a page for seconds on deeply nested markup.
    return finder(element, { timeoutMs: SELECTOR_TIMEOUT_MS });
  } catch {
    return undefined;
  }
};

/**
 * The anchor to save for a click, or undefined when no selector short enough
 * for the server exists.
 */
export const toServerAnchor = ({
  element,
  x,
  y,
}: Anchor): ServerAnchor | undefined => {
  const selector = selectorFor(element);
  if (selector === undefined || selector.length > MAX_ANCHOR_SELECTOR) {
    return undefined;
  }

  return { selector, text: textOf(element), x: clamp(x), y: clamp(y) };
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
