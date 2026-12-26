import { createSignal, onSettled } from "solid-js";
import type { CreateInvite, Invite, InviteId } from "../../domain/invite";
import type { User, UserId } from "../../domain/person";
import type { Reviewer, ReviewerId } from "../../domain/reviewer";
import { peopleApi } from "./api/people-api";

export const createPeople = () => {
  const [status, setStatus] = createSignal<"loading" | "ready" | "failed">(
    "loading",
  );
  const [team, setTeam] = createSignal<readonly User[]>([]);
  const [invites, setInvites] = createSignal<readonly Invite[]>([]);
  const [reviewers, setReviewers] = createSignal<readonly Reviewer[]>([]);

  const load = async () => {
    setStatus("loading");
    try {
      const [users, pending, links] = await Promise.all([
        peopleApi.team(),
        peopleApi.invites(),
        peopleApi.reviewers(),
      ]);
      setTeam(users);
      setInvites(pending);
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

  const invite = async (input: CreateInvite) => {
    const saved = await peopleApi.invite(input);
    setInvites((list) => [...list, saved]);
    return saved;
  };

  const cancelInvite = async (id: InviteId) => {
    const isCancelled = await peopleApi.cancelInvite(id);
    setInvites((list) => list.filter((pending) => pending.id !== id));
    // They joined in the meantime, so they belong on the team's list now.
    if (!isCancelled) await load();
  };

  const removeMember = async (id: UserId) => {
    await peopleApi.removeMember(id);
    // Unused invites they sent are gone too.
    await load();
  };

  const createReset = async (id: UserId) => {
    const reset = await peopleApi.createReset(id);
    if (!reset) await load();
    return reset;
  };

  onSettled(() => void load());

  return {
    status,
    team,
    invites,
    reviewers,
    load,
    invite,
    cancelInvite,
    removeMember,
    createReset,
    add,
    rename: async (id: ReviewerId, name: string) =>
      replace(await peopleApi.renameReviewer(id, name)),
    renewLink: async (id: ReviewerId) => replace(await peopleApi.renewLink(id)),
    turnOffLink: async (id: ReviewerId) =>
      replace(await peopleApi.turnOffLink(id)),
  };
};
