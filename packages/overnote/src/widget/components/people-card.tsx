import { createEffect, createSignal, Match, Switch } from "solid-js";
import type { CreatedInvite, InviteId } from "../../domain/invite";
import type { CreatedPasswordReset } from "../../domain/password-reset";
import type { UserId } from "../../domain/person";
import type { ReviewerId } from "../../domain/reviewer";
import { firstName } from "../lib/author";
import { createPeople } from "../lib/create-people";
import { inviteLink, resetLink, reviewLink } from "../lib/overnote-link";
import type { JoinsAs, PeopleView } from "../types";
import ConfirmView from "./confirm-view";
import FailureMessage from "./failure-message";
import SpinnerIcon from "./icons/spinner-icon";
import InviteForm from "./invite-form";
import LinkReady from "./link-ready";
import NameForm from "./name-form";
import PeopleHeader from "./people-header";
import PeopleList from "./people-list";
import { Button } from "./ui/button";
import { Dialog, DialogContent } from "./ui/dialog";

type PeopleCardProps = {
  youId: string;
  onClose: () => void;
};

function PeopleCard(props: PeopleCardProps) {
  const people = createPeople();
  const [view, setView] = createSignal<PeopleView>("list");
  const [pickedId, setPickedId] = createSignal<
    UserId | ReviewerId | InviteId
  >();
  // The only copies of their links: the server keeps hashes.
  const [created, setCreated] = createSignal<CreatedInvite>();
  const [reset, setReset] = createSignal<CreatedPasswordReset>();
  const [content, setContent] = createSignal<HTMLElement>();

  const showList = () => setView("list");

  const show = (id: UserId | ReviewerId | InviteId, next: PeopleView) => {
    setPickedId(id);
    setView(next);
  };

  /** The reviewer a view is about, while that view is showing. */
  const pickedFor = (name: PeopleView) =>
    view() === name && people.reviewers().find(({ id }) => id === pickedId());

  const pickedMember = (name: PeopleView) =>
    view() === name && people.team().find(({ id }) => id === pickedId());

  const pickedInvite = () =>
    view() === "cancel-invite" &&
    people.invites().find(({ id }) => id === pickedId());

  const createLink = async (name: string, joinsAs: JoinsAs) => {
    if (joinsAs === "reviewer") {
      show(await people.add(name), "link");
      return;
    }
    setCreated(await people.invite({ name, role: joinsAs }));
    setView("invite-link");
  };

  const createReset = async (id: UserId) => {
    const saved = await people.createReset(id);
    if (!saved) {
      showList();
      return;
    }
    setReset(saved);
    setView("reset-link");
  };

  const renewLink = async (id: ReviewerId) => {
    await people.renewLink(id);
    show(id, "link");
  };

  // The button that changed the view is gone, and focus with it.
  createEffect(view, () => {
    const input = content()?.querySelector("input");
    if (input) input.select();
    else content()?.focus();
  });

  return (
    <Dialog
      open
      modal={false}
      closeOnOutsidePress
      onOpenChange={(open, { reason }) => {
        if (open) return;
        if (reason === "escape-key" && view() !== "list") showList();
        else props.onClose();
      }}
    >
      <DialogContent
        ref={setContent}
        initialFocus="content"
        class="fixed inset-x-0 bottom-21.5 mx-auto flex max-h-[min(480px,calc(100dvh-114px))] w-85 max-w-[calc(100vw-32px)] flex-col overflow-hidden"
      >
        <Switch
          fallback={
            <>
              <PeopleHeader title="People">
                <Button onClick={() => setView("invite")}>Invite</Button>
              </PeopleHeader>
              <Switch>
                <Match when={people.status() === "loading"}>
                  <div role="status" class="flex justify-center py-8">
                    <SpinnerIcon />
                    <span class="sr-only">Loading</span>
                  </div>
                </Match>
                <Match when={people.status() === "failed"}>
                  <div class="flex items-center justify-between gap-2 px-4 py-3.5">
                    <FailureMessage visible>
                      Couldn't load people.
                    </FailureMessage>
                    <Button variant="outline" onClick={people.load}>
                      Try Again
                    </Button>
                  </div>
                </Match>
                <Match when={people.status() === "ready"}>
                  <PeopleList
                    youId={props.youId}
                    team={people.team()}
                    invites={people.invites()}
                    reviewers={people.reviewers()}
                    onPick={show}
                  />
                </Match>
              </Switch>
            </>
          }
        >
          <Match when={view() === "invite"}>
            <PeopleHeader title="Invite" onBack={showList} />
            <InviteForm onSubmit={createLink} />
          </Match>
          <Match when={view() === "invite-link" && created()}>
            {(invite) => (
              <LinkReady
                title={`${firstName(invite().name)}'s invite is ready`}
                description="It works once, for 7 days. Copy it now, because it won't be shown again."
                link={inviteLink(invite().token)}
              />
            )}
          </Match>
          <Match when={pickedMember("reset")}>
            {(user) => (
              <ConfirmView
                title={`Make a reset link for ${firstName(user().name)}?`}
                description={`${firstName(user().name)} can choose a new password with it. The current one works until then, and any earlier reset link stops working.`}
                action="Make Reset Link"
                onCancel={showList}
                onConfirm={() => createReset(user().id)}
              />
            )}
          </Match>
          <Match when={pickedMember("reset-link")}>
            {(user) => (
              <LinkReady
                title={`${firstName(user().name)}'s reset link is ready`}
                description={`Anyone who opens it can log in as ${firstName(user().name)}, so send it only to them. It works once, for 1 day, and won't be shown again.`}
                link={resetLink(reset()?.token ?? "")}
              />
            )}
          </Match>
          <Match when={pickedMember("remove")}>
            {(user) => (
              <ConfirmView
                title={`Remove ${firstName(user().name)}?`}
                description={
                  user().role === "admin"
                    ? `${firstName(user().name)} is logged out everywhere, and unused invites they sent stop working. They may have saved reviewers' links, so make new ones if you need to. What they wrote stays.`
                    : `${firstName(user().name)} can't comment or read comments anymore. What they wrote stays.`
                }
                action="Remove"
                isDestructive
                onCancel={showList}
                onConfirm={async () => {
                  await people.removeMember(user().id);
                  showList();
                }}
              />
            )}
          </Match>
          <Match when={pickedInvite()}>
            {(invite) => (
              <ConfirmView
                title={`Cancel ${firstName(invite().name)}'s invite?`}
                description="The link you sent stops working right away."
                action="Cancel Invite"
                cancel="Keep"
                isDestructive
                onCancel={showList}
                onConfirm={async () => {
                  await people.cancelInvite(invite().id);
                  showList();
                }}
              />
            )}
          </Match>
          <Match when={pickedFor("link")}>
            {(reviewer) => (
              <LinkReady
                title={`${firstName(reviewer().name)}'s link is ready`}
                description={`Anyone who opens it comments as ${firstName(reviewer().name)}, so send it only to them.`}
                link={reviewLink(reviewer().token ?? "")}
              />
            )}
          </Match>
          <Match when={pickedFor("rename")}>
            {(reviewer) => (
              <>
                <PeopleHeader title="Rename" onBack={showList} />
                <NameForm
                  value={reviewer().name}
                  action="Save"
                  failure="Couldn't save the name. Try again."
                  onSubmit={async (name) => {
                    await people.rename(reviewer().id, name);
                    showList();
                  }}
                />
              </>
            )}
          </Match>
          <Match when={pickedFor("new-link")}>
            {(reviewer) => (
              <ConfirmView
                title={`Make a new link for ${firstName(reviewer().name)}?`}
                description={
                  reviewer().token
                    ? "The old link stops working right away."
                    : `${firstName(reviewer().name)} can comment again with it.`
                }
                action="Make New Link"
                onCancel={showList}
                onConfirm={() => renewLink(reviewer().id)}
              />
            )}
          </Match>
          <Match when={pickedFor("turn-off")}>
            {(reviewer) => (
              <ConfirmView
                title={`Turn off ${firstName(reviewer().name)}'s link?`}
                description={`${firstName(reviewer().name)} can't comment or read comments anymore. What they wrote stays.`}
                action="Turn Off"
                isDestructive
                onCancel={showList}
                onConfirm={async () => {
                  await people.turnOffLink(reviewer().id);
                  showList();
                }}
              />
            )}
          </Match>
        </Switch>
      </DialogContent>
    </Dialog>
  );
}

export default PeopleCard;
