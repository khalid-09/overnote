import { expect, it } from "vitest";
import { groupPins } from "../src/widget/lib/group-pins";

const pin = (name: string, x: number, y = 0) => ({ name, point: { x, y } });

const names = (groups: { name: string }[][]) =>
  groups.map((group) => group.map(({ name }) => name));

it("groups pins that would cover each other", () => {
  const groups = groupPins([pin("a", 0), pin("b", 100), pin("c", 27, 27)]);
  expect(names(groups)).toEqual([["a", "c"], ["b"]]);
});

it("keeps pins that only touch apart", () => {
  const groups = groupPins([pin("a", 0), pin("b", 28), pin("c", 0, 28)]);
  expect(names(groups)).toEqual([["a"], ["b"], ["c"]]);
});

it("measures from a group's first pin, so a row of pins can't chain", () => {
  const groups = groupPins([pin("a", 0), pin("b", 20), pin("c", 40)]);
  expect(names(groups)).toEqual([["a", "b"], ["c"]]);
});
