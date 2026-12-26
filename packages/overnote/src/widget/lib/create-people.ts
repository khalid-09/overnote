import { createSignal, onSettled } from "solid-js";
import type { User } from "../../domain/person";
import type { Reviewer, ReviewerId } from "../../domain/reviewer";
import { peopleApi } from "./api/people-api";

/** Everyone who can comment, kept in step with the server. */
export const createPeople = () => {
  const [status, setStatus] = createSignal<"loading" | "ready" | "failed">(
    "loading",
  );
  const [team, setTeam] = createSignal<readonly User[]>([]);
  const [reviewers, setReviewers] = createSignal<readonly Reviewer[]>([]);

  const load = async () => {
    setStatus("loading");
    try {
      const [users, links] = await Promise.all([
        peopleApi.team(),
        peopleApi.reviewers(),
      ]);
      setTeam(users);
      setReviewers(links);
      setStatus("ready");
    } catch (error) {
      console.warn("[Overnote] Failed to load people:", error);
      setStatus("failed");
    }
  };

  const replace = (saved: Reviewer) => {
    setReviewers((list) =>
      list.map((reviewer) => (reviewer.id === saved.id ? saved : reviewer)),
    );
  };

  const add = async (name: string) => {
    const saved = await peopleApi.addReviewer(name);
    setReviewers((list) => [...list, saved]);
    return saved.id;
  };

  onSettled(() => void load());

  return {
    status,
    team,
    reviewers,
    load,
    add,
    rename: async (id: ReviewerId, name: string) =>
      replace(await peopleApi.renameReviewer(id, name)),
    renewLink: async (id: ReviewerId) => replace(await peopleApi.renewLink(id)),
    turnOffLink: async (id: ReviewerId) =>
      replace(await peopleApi.turnOffLink(id)),
  };
};
