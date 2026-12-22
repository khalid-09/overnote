import { autoUpdate } from "@floating-ui/dom";
import { createEffect, createMemo, createSignal } from "solid-js";
import type { CommentId } from "../../domain/comment";
import type { PinnedComment } from "../types";
import { anchorPoint, type Point } from "./comment";
import { groupPins } from "./group-pins";

/** The comments grouped by where their pins are on screen right now. */
export const createPinGroups = (comments: () => readonly PinnedComment[]) => {
  const [points, setPoints] = createSignal<ReadonlyMap<CommentId, Point>>(
    new Map(),
  );

  createEffect(
    () => comments().map(({ id, anchor }) => ({ id, anchor })),
    (pins) => {
      const measure = () => {
        setPoints(
          new Map(
            pins.flatMap(({ id, anchor }) => {
              const point = anchorPoint(anchor);
              return point ? [[id, point] as const] : [];
            }),
          ),
        );
      };
      const stops = pins.map(({ anchor }) =>
        autoUpdate(anchor.element, null, measure),
      );
      return () => stops.forEach((stop) => stop());
    },
  );

  return createMemo(() => {
    const oldestFirst = [...comments()];
    oldestFirst.sort(
      (a, b) => a.createdAt.epochMilliseconds - b.createdAt.epochMilliseconds,
    );
    return groupPins(
      oldestFirst.flatMap((comment) => {
        const point = points().get(comment.id);
        return point ? [{ comment, point }] : [];
      }),
    );
  });
};
