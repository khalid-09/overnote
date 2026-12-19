import { PIN_SIZE, type Point } from "./comment";

const overlaps = (a: Point, b: Point): boolean =>
  Math.abs(a.x - b.x) < PIN_SIZE && Math.abs(a.y - b.y) < PIN_SIZE;

/**
 * Groups pins that would cover each other. A group sits at its first pin, so
 * pass them oldest first and it stays put as newer ones join.
 */
export const groupPins = <T extends { point: Point }>(
  pins: T[],
): [T, ...T[]][] =>
  pins.reduce<[T, ...T[]][]>((groups, pin) => {
    const group = groups.find(([first]) => overlaps(first.point, pin.point));
    if (group) group.push(pin);
    else groups.push([pin]);
    return groups;
  }, []);
