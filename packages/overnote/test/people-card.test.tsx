import { render } from "@solidjs/web";
import { DateTime } from "effect";
import { flush } from "solid-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Author } from "../src/domain/author";
import { InviteId, type Invite } from "../src/domain/invite";
import { LinkToken } from "../src/domain/link-token";
import { UserId, type User } from "../src/domain/person";
import { ReviewerId, type Reviewer } from "../src/domain/reviewer";
import AccountMenu from "../src/widget/components/account-menu";
import PeopleCard from "../src/widget/components/people-card";
import { Toolbar } from "../src/widget/components/ui/toolbar";
import { peopleApi } from "../src/widget/lib/api/people-api";

vi.mock("../src/widget/lib/api/people-api", () => ({
  peopleApi: {
    team: vi.fn(),
    removeMember: vi.fn(),
    createReset: vi.fn(),
    invites: vi.fn(),
    invite: vi.fn(),
    cancelInvite: vi.fn(),
    reviewers: vi.fn(),
    addReviewer: vi.fn(),
    renameReviewer: vi.fn(),
    renewLink: vi.fn(),
    turnOffLink: vi.fn(),
  },
}));

const api = vi.mocked(peopleApi);
const youId = UserId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b11");
const token = LinkToken.make("a".repeat(43));
const newToken = LinkToken.make("b".repeat(43));
const maya: Reviewer = {
  id: ReviewerId.make("1b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b12"),
  name: "Maya Rao",
  token,
  lastSeenAt: null,
};
const jon: Invite = {
  id: InviteId.make("2b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b13"),
  name: "Jon Lee",
  role: "member",
  // A minute short of 6 days, which still counts as the 6th.
  expiresAt: DateTime.add(DateTime.nowUnsafe(), { days: 6, minutes: -1 }),
};
const you: User = {
  id: youId,
  name: "Khalid Ansari",
  email: "admin@example.com",
  role: "admin",
};
const ada: User = {
  id: UserId.make("3b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b14"),
  name: "Ada King",
  email: "ada@example.com",
  role: "member",
};
const writeText = vi.fn(async (_text: string) => {});
const onClose = vi.fn();

let dispose = () => {};

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 40));
  flush();
};

const show = async (reviewers: Reviewer[] = [maya]) => {
  api.reviewers.mockResolvedValue(reviewers);
  const root = document.body.appendChild(document.createElement("div"));
  dispose = render(() => <PeopleCard youId={youId} onClose={onClose} />, root);
  await settle();
};

const card = () => document.querySelector('[data-slot="dialog-content"]');
const text = () => card()?.textContent ?? "";

const press = async (name: string) => {
  const target = [
    ...document.querySelectorAll<HTMLElement>('button, [role="menuitem"]'),
  ].find((item) =>
    [item.getAttribute("aria-label"), item.textContent?.trim()].includes(name),
  );
  if (!target) throw new Error(`Nothing called ${name}`);
  target.click();
  await settle();
};

const pick = async (option: string) => {
  await press("More options for Maya Rao");
  await press(option);
};

const submitName = async (name: string) => {
  const input = document.querySelector("input");
  if (!input) throw new Error("No name field");
  input.value = name;
  input.form?.dispatchEvent(
    new SubmitEvent("submit", { bubbles: true, cancelable: true }),
  );
  await settle();
};

const menuFor = async (role: "admin" | "member") => {
  const root = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Toolbar aria-label="Overnote">
        <AccountMenu
          author={Author.cases.User.make({ id: youId, name: "Jon Lee", role })}
          onOpen={() => {}}
          onPeople={() => {}}
          onLogOut={async () => {}}
        />
      </Toolbar>
    ),
    root,
  );
  await press("Account: Jon Lee");
  const items = [...document.querySelectorAll('[role="menuitem"]')].map(
    (item) => item.textContent?.trim(),
  );
  dispose();
  document.body.innerHTML = "";
  return items;
};

beforeEach(() => {
  vi.spyOn(navigator.clipboard, "writeText").mockImplementation(writeText);
  api.invites.mockResolvedValue([]);
  api.team.mockResolvedValue([you]);
});

afterEach(() => {
  dispose();
  vi.restoreAllMocks();
  vi.resetAllMocks();
  document.body.innerHTML = "";
});

it("lists the team and the reviewers", async () => {
  await show([
    maya,
    { ...maya, name: "Priya Shah", lastSeenAt: DateTime.nowUnsafe() },
    { ...maya, name: "Sam Cole", token: null },
  ]);

  expect(text()).toContain("Khalid Ansari (you)admin@example.comAdmin");
  expect(text()).toContain("Maya RaoHasn't opened the link");
  expect(text()).toContain("Priya ShahHere just now");
  expect(text()).toContain("Sam ColeLink turned off");
  expect(
    document.querySelector('[aria-label="Copy Sam Cole\'s link"]'),
  ).toBeNull();
});

it("offers another try when people can't be loaded", async () => {
  const logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  api.team.mockRejectedValueOnce(new Error("offline"));
  await show();
  expect(text()).toContain("Couldn't load people");

  await press("Try Again");
  expect(text()).toContain("Maya Rao");
  logged.mockRestore();
});

it("creates a reviewer and copies their link", async () => {
  await show([]);
  expect(text()).toContain("Nobody yet");

  api.addReviewer.mockResolvedValue(maya);
  await press("Invite");
  await submitName("  Maya Rao ");
  expect(api.addReviewer).toHaveBeenCalledWith("Maya Rao");
  expect(text()).toContain("Maya's link is ready");

  await press("Copy Link");
  expect(writeText).toHaveBeenCalledWith(
    `${location.origin}${location.pathname}#overnote=review-${token}`,
  );
  expect(text()).toContain("Copied");
});

it("shows the link when the browser won't copy it", async () => {
  const logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  writeText.mockRejectedValue(new Error("not allowed"));
  await show();

  await press("Copy Maya Rao's link");
  expect(text()).toContain(`#overnote=review-${token}`);

  await press("Copy Link");
  expect(text()).toContain("Couldn't copy");
  logged.mockRestore();
});

it("renames a reviewer", async () => {
  await show();
  api.renameReviewer.mockResolvedValue({ ...maya, name: "Maya Singh" });

  await pick("Rename");
  expect(document.querySelector("input")?.value).toBe("Maya Rao");
  await submitName("Maya Singh");

  expect(api.renameReviewer).toHaveBeenCalledWith(maya.id, "Maya Singh");
  expect(text()).toContain("Maya Singh");
});

it("replaces a link only after asking", async () => {
  await show();
  api.renewLink.mockResolvedValue({ ...maya, token: newToken });

  await pick("New Link");
  expect(api.renewLink).not.toHaveBeenCalled();
  await press("Make New Link");

  expect(text()).toContain(`#overnote=review-${newToken}`);
});

it("turns a link off only after asking", async () => {
  await show();
  api.turnOffLink.mockResolvedValue({ ...maya, token: null });

  await pick("Turn Off Link");
  await press("Cancel");
  expect(api.turnOffLink).not.toHaveBeenCalled();

  await pick("Turn Off Link");
  await press("Turn Off");
  expect(text()).toContain("Link turned off");

  await pick("New Link");
  expect(text()).toContain("Maya can comment again with it.");
});

it("shows People in the account menu to admins only", async () => {
  expect(await menuFor("admin")).toEqual(["People", "Log Out"]);
  expect(await menuFor("member")).toEqual(["Log Out"]);
});

it("invites a teammate, and shows their link once", async () => {
  await show();
  api.invite.mockResolvedValue({ ...jon, token });

  await press("Invite");
  [...document.querySelectorAll("label")]
    .find((label) => label.textContent?.startsWith("Member"))
    ?.querySelector<HTMLElement>('[role="radio"]')
    ?.click();
  await settle();
  await submitName("Jon Lee");

  expect(api.invite).toHaveBeenCalledWith({ name: "Jon Lee", role: "member" });
  expect(api.addReviewer).not.toHaveBeenCalled();
  expect(text()).toContain("Jon's invite is ready");

  await press("Copy Link");
  expect(writeText).toHaveBeenCalledWith(
    `${location.origin}${location.pathname}#overnote=invite-${token}`,
  );
});

it("lists invites nobody has used", async () => {
  api.invites.mockResolvedValue([
    jon,
    {
      ...jon,
      name: "Ada King",
      role: "admin",
      expiresAt: DateTime.nowUnsafe(),
    },
  ]);
  await show();

  expect(text()).toContain("Jon LeeInvite sent, 6 days leftMember");
  expect(text()).toContain("Ada KingInvite expiredAdmin");
});

it("cancels an invite only after asking", async () => {
  api.invites.mockResolvedValue([jon]);
  api.cancelInvite.mockResolvedValue(true);
  await show();

  await press("More options for Jon Lee");
  await press("Cancel Invite");
  await press("Keep");
  expect(api.cancelInvite).not.toHaveBeenCalled();

  await press("More options for Jon Lee");
  await press("Cancel Invite");
  await press("Cancel Invite");
  expect(api.cancelInvite).toHaveBeenCalledWith(jon.id);
  expect(text()).not.toContain("Jon Lee");
});

it("shows someone on the team when they joined before the cancel", async () => {
  api.invites.mockResolvedValueOnce([jon]);
  api.cancelInvite.mockResolvedValue(false);
  await show();

  await press("More options for Jon Lee");
  await press("Cancel Invite");
  api.team.mockResolvedValue([
    { id: youId, name: "Jon Lee", email: "jon@example.com", role: "member" },
  ]);
  await press("Cancel Invite");

  expect(text()).toContain("jon@example.com");
});

it("offers a menu for everyone on the team but you", async () => {
  api.team.mockResolvedValue([you, ada]);
  await show();

  const labels = [...document.querySelectorAll("button")].map((button) =>
    button.getAttribute("aria-label"),
  );
  expect(labels).toContain("More options for Ada King");
  expect(labels).not.toContain("More options for Khalid Ansari");
});

it("removes someone only after asking, along with their invites", async () => {
  api.team.mockResolvedValue([you, ada]);
  api.invites.mockResolvedValue([jon]);
  await show();

  await press("More options for Ada King");
  await press("Remove");
  expect(text()).toContain("Remove Ada?");
  await press("Cancel");
  expect(api.removeMember).not.toHaveBeenCalled();

  await press("More options for Ada King");
  await press("Remove");
  api.team.mockResolvedValue([you]);
  api.invites.mockResolvedValue([]);
  await press("Remove");

  expect(api.removeMember).toHaveBeenCalledWith(ada.id);
  expect(text()).toContain("People");
  expect(text()).not.toContain("Ada King");
  expect(text()).not.toContain("Jon Lee");
});

it("says so when someone can't be removed, and keeps them", async () => {
  api.team.mockResolvedValue([you, { ...ada, role: "admin" }]);
  api.removeMember.mockRejectedValue(new Error("offline"));
  await show();

  await press("More options for Ada King");
  await press("Remove");
  expect(text()).toContain("unused invites they sent stop working");
  await press("Remove");
  expect(text()).toContain("That didn't work. Try again.");

  await press("Cancel");
  expect(text()).toContain("Ada King");
});

it("makes a reset link only after asking, and shows it once", async () => {
  api.team.mockResolvedValue([you, ada]);
  api.createReset.mockResolvedValue({
    token,
    expiresAt: DateTime.nowUnsafe(),
  });
  await show();

  await press("More options for Ada King");
  await press("Reset Link");
  expect(text()).toContain("Make a reset link for Ada?");
  expect(api.createReset).not.toHaveBeenCalled();
  await press("Make Reset Link");

  expect(api.createReset).toHaveBeenCalledWith(ada.id);
  expect(text()).toContain("Ada's reset link is ready");
  await press("Copy Link");
  expect(writeText).toHaveBeenCalledWith(
    `${location.origin}${location.pathname}#overnote=reset-${token}`,
  );
});

it("goes back to the list when they were removed before the reset", async () => {
  api.team.mockResolvedValueOnce([you, ada]);
  api.createReset.mockResolvedValue(null);
  await show();

  await press("More options for Ada King");
  await press("Reset Link");
  await press("Make Reset Link");

  expect(text()).toContain("Khalid Ansari (you)");
  expect(text()).not.toContain("Ada King");
});
