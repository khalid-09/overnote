import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Author } from "../src/domain/author";
import { UserId } from "../src/domain/person";
import { ReviewerId } from "../src/domain/reviewer";
import OvernoteWidget from "../src/widget/components/overnote-widget";
import { sessionApi } from "../src/widget/lib/api/session-api";
import { hasLoggedIn, isKnownBrowser } from "../src/widget/lib/login-memory";

vi.mock("../src/widget/lib/api/session-api", () => ({
  sessionApi: {
    current: vi.fn(),
    setupStatus: vi.fn(),
    createFirstAdmin: vi.fn(),
    openReviewLink: vi.fn(),
    previewInvite: vi.fn(),
    acceptInvite: vi.fn(),
    previewReset: vi.fn(),
    resetPassword: vi.fn(),
    logIn: vi.fn(),
    logOut: vi.fn(),
  },
}));

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: vi.fn(async () => []) },
}));

const api = vi.mocked(sessionApi);
const id = "0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b11";
const admin = Author.cases.User.make({
  id: UserId.make(id),
  name: "Khalid Ansari",
  role: "admin",
});
const reviewer = Author.cases.Reviewer.make({
  id: ReviewerId.make(id),
  name: "Maya Rao",
});
const password = "correct horse battery";

let dispose = () => {};

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 20));
  flush();
};

const open = async (hash = "") => {
  history.replaceState(null, "", `/page${hash}`);
  const root = document.body.appendChild(document.createElement("div"));
  dispose = render(() => <OvernoteWidget />, root);
  await settle();
};

const title = () => document.querySelector("h2")?.textContent;
const toolbar = () => document.querySelector('[role="toolbar"]');
const field = (name: string) =>
  document.querySelector<HTMLInputElement>(`input[name="${name}"]`);

// Past the setter UI SDK puts on the element, as a real key press goes.
const nativeValue = Object.getOwnPropertyDescriptor(
  HTMLInputElement.prototype,
  "value",
);

const fill = (name: string, value: string) => {
  const input = field(name);
  if (!input) throw new Error(`No field called ${name}`);
  nativeValue?.set?.call(input, value);
  input.dispatchEvent(
    new InputEvent("input", { bubbles: true, composed: true }),
  );
  flush();
};

const fillInJon = () => {
  fill("email", "jon@example.com");
  fill("password", password);
};

const submit = async () => {
  document
    .querySelector("form")
    ?.dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true }),
    );
  await settle();
};

const press = async (selector: string) => {
  document.querySelector<HTMLElement>(selector)?.click();
  await settle();
};

const entryButton = () => toolbar()?.querySelector("button");

const isCommenting = () =>
  document.documentElement.hasAttribute("data-overnote-commenting");

const logOut = async () => {
  await press('[aria-label^="Account:"]');
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    .find((item) => item.textContent?.trim() === "Log Out")
    ?.click();
  await settle();
};

beforeEach(() => {
  api.current.mockResolvedValue(null);
  api.setupStatus.mockResolvedValue({ open: false, development: false });
});

afterEach(() => {
  dispose();
  localStorage.clear();
  vi.resetAllMocks();
  document.body.innerHTML = "";
  history.replaceState(null, "", "/");
});

it("remembers a reviewer's browser until their link stops working", async () => {
  api.current.mockResolvedValue(reviewer);
  await open();
  expect(isKnownBrowser()).toBe(true);
  expect(hasLoggedIn()).toBe(false);

  dispose();
  api.current.mockResolvedValue(null);
  await open();
  expect(isKnownBrowser()).toBe(false);
});

it("shows strangers nothing", async () => {
  await open();

  expect(title()).toBeUndefined();
  expect(toolbar()).toBeNull();
});

it("shows the toolbar to someone who is logged in, whatever the link", async () => {
  api.current.mockResolvedValue(admin);

  await open("#overnote");

  expect(toolbar()).not.toBeNull();
  expect(title()).toBeUndefined();
});

it("logs in from the link, then takes it out of the address", async () => {
  await open("#overnote");
  expect(title()).toBe("Log in to Overnote");

  fill("email", "khalid@example.com");
  fill("password", password);
  api.logIn.mockResolvedValue("done");
  api.current.mockResolvedValue(admin);
  await submit();

  expect(api.logIn).toHaveBeenCalledWith({
    email: "khalid@example.com",
    password,
  });
  expect(toolbar()).not.toBeNull();
  expect(location.hash).toBe("");
});

it("clears a wrong password and says so, until it's typed again", async () => {
  await open("#overnote");
  fill("email", "khalid@example.com");
  fill("password", "not the password");
  api.logIn.mockResolvedValue("wrong");
  await submit();

  expect(document.body.textContent).toContain("don't match");
  expect(field("password")?.value).toBe("");
  expect(field("email")?.value).toBe("khalid@example.com");

  fill("password", "c");
  expect(document.body.textContent).not.toContain("don't match");
});

it("says so when the login can't be sent, and allows another try", async () => {
  const logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  await open("#overnote");
  api.logIn.mockRejectedValueOnce(new Error("offline"));
  await submit();

  expect(document.body.textContent).toContain("Couldn't log in. Try again.");

  api.logIn.mockResolvedValue("done");
  api.current.mockResolvedValue(admin);
  await submit();
  expect(toolbar()).not.toBeNull();
  logged.mockRestore();
});

it("creates the first account with the link's token and logs in", async () => {
  await open("#overnote=setup-secret");
  expect(title()).toBe("Set up Overnote");

  fill("name", " Khalid Ansari ");
  fill("email", "khalid@example.com");
  fill("password", password);
  api.createFirstAdmin.mockResolvedValue(true);
  api.logIn.mockResolvedValue("done");
  api.current.mockResolvedValue(admin);
  await submit();

  expect(api.createFirstAdmin).toHaveBeenCalledWith({
    name: "Khalid Ansari",
    email: "khalid@example.com",
    password,
    token: "secret",
  });
  expect(toolbar()).not.toBeNull();
  expect(location.hash).toBe("");
});

it("keeps the setup card up until the new account is logged in", async () => {
  await open("#overnote=setup-secret");
  const answers = new EventTarget();
  api.createFirstAdmin.mockResolvedValue(true);
  api.logIn.mockReturnValue(
    new Promise((resolve) => {
      answers.addEventListener("done", () => resolve("done"));
    }),
  );
  await submit();
  expect(title()).toBe("Set up Overnote");

  api.current.mockResolvedValue(admin);
  answers.dispatchEvent(new Event("done"));
  await settle();
  expect(toolbar()).not.toBeNull();
});

it.each([
  ["is refused", () => api.logIn.mockResolvedValue("too-many")],
  ["can't be sent", () => api.logIn.mockRejectedValue(new Error("offline"))],
])("says the account is ready when its first login %s", async (_name, fail) => {
  const logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  await open("#overnote=setup-secret");
  api.createFirstAdmin.mockResolvedValue(true);
  fail();
  await submit();

  expect(title()).toBe("Your account is ready");
  logged.mockRestore();
});

it("offers a login when the setup link was used already", async () => {
  await open("#overnote=setup-secret");
  api.createFirstAdmin.mockResolvedValue(false);
  await submit();
  expect(title()).toBe("This link doesn't work anymore");

  await press('[data-variant="outline"]');

  expect(title()).toBe("Log in to Overnote");
});

it("opens a link followed on a page that's already loaded", async () => {
  await open();

  location.hash = "#overnote";
  window.dispatchEvent(new Event("hashchange"));
  await settle();

  expect(title()).toBe("Log in to Overnote");
});

it("offers a login after logging out", async () => {
  api.current.mockResolvedValue(admin);
  await open();

  api.current.mockResolvedValue(null);
  await logOut();

  expect(api.logOut).toHaveBeenCalledWith(admin);
  expect(title()).toBe("Log in to Overnote");
  expect(toolbar()).toBeNull();
});

it("shows a reviewer nothing after logging out: they have no password", async () => {
  api.current.mockResolvedValue(reviewer);
  await open();

  api.current.mockResolvedValue(null);
  await logOut();

  expect(api.logOut).toHaveBeenCalledWith(reviewer);
  expect(title()).toBeUndefined();
  expect(toolbar()).toBeNull();
});

it("offers a login on coming back to the tab once the login has ended", async () => {
  api.current.mockResolvedValue(admin);
  await open();

  api.current.mockResolvedValue(null);
  document.dispatchEvent(new Event("visibilitychange"));
  await settle();

  expect(title()).toBe("Log in to Overnote");
});

it("leaves a button behind a closed setup card, which keeps the link's token", async () => {
  await open("#overnote=setup-secret");
  await press('[aria-label="Close"]');
  expect(title()).toBeUndefined();
  expect(entryButton()?.textContent).toBe("Set Up");
  expect(location.hash).toBe("");

  await press('[role="toolbar"] button');
  expect(title()).toBe("Set up Overnote");
  fill("name", "Khalid Ansari");
  api.createFirstAdmin.mockResolvedValue(false);
  await submit();

  expect(api.createFirstAdmin).toHaveBeenCalledWith(
    expect.objectContaining({ token: "secret" }),
  );
});

it("shows a login button in development", async () => {
  api.setupStatus.mockResolvedValue({ open: false, development: true });

  await open();
  expect(entryButton()?.textContent).toBe("Log In");

  await press('[role="toolbar"] button');
  expect(title()).toBe("Log in to Overnote");
});

it("shows a login button on a live site to a browser that has logged in", async () => {
  api.current.mockResolvedValue(admin);
  await open();
  dispose();
  document.body.innerHTML = "";

  api.current.mockResolvedValue(null);
  await open();

  expect(title()).toBeUndefined();
  expect(entryButton()?.textContent).toBe("Log In");
});

describe("a reviewer's link", () => {
  const link = "#overnote=review-secret";
  const welcome = "Hi Maya, tell us what you think";

  it("lets them in, greets them and hides the secret", async () => {
    api.openReviewLink.mockResolvedValue(reviewer);

    await open(link);

    expect(api.openReviewLink).toHaveBeenCalledWith("secret");
    expect(title()).toBe(welcome);
    expect(document.body.textContent).toContain("show as Maya Rao.");
    expect(toolbar()).not.toBeNull();
    expect(location.hash).toBe("");
  });

  it.each([
    ["Start Commenting", '[role="dialog"] button'],
    ["Comment", '[aria-keyshortcuts="C"]'],
  ])("ends the greeting and starts commenting from %s", async (_name, at) => {
    api.openReviewLink.mockResolvedValue(reviewer);
    await open(link);

    await press(at);

    expect(title()).toBeUndefined();
    expect(isCommenting()).toBe(true);
  });

  it("ends the greeting when the account menu opens in its place", async () => {
    api.openReviewLink.mockResolvedValue(reviewer);
    await open(link);

    await press('[aria-label^="Account:"]');

    expect(title()).toBeUndefined();
    expect(isCommenting()).toBe(false);
  });

  it("doesn't greet the same reviewer again", async () => {
    api.current.mockResolvedValue(reviewer);
    api.openReviewLink.mockResolvedValue(reviewer);

    await open(link);

    expect(toolbar()).not.toBeNull();
    expect(title()).toBeUndefined();
    expect(location.hash).toBe("");
  });

  it("says when it's dead, and shows a stranger nothing after that", async () => {
    api.openReviewLink.mockResolvedValue(null);
    await open(link);
    expect(title()).toBe("This link doesn't work anymore");

    await press('[aria-label="Close"]');

    expect(title()).toBeUndefined();
    expect(toolbar()).toBeNull();
  });

  it("leaves a team login alone", async () => {
    api.current.mockResolvedValue(admin);

    await open(link);

    expect(api.openReviewLink).not.toHaveBeenCalled();
    expect(toolbar()).not.toBeNull();
    expect(title()).toBeUndefined();
    expect(location.hash).toBe("");
  });

  it("keeps the greeting for the reviewer, not whoever logs in next", async () => {
    api.openReviewLink.mockResolvedValue(reviewer);
    api.setupStatus.mockResolvedValue({ open: false, development: true });
    await open(link);
    await logOut();
    await press('[role="toolbar"] button');

    api.logIn.mockResolvedValue("done");
    api.current.mockResolvedValue(admin);
    await submit();

    expect(toolbar()).not.toBeNull();
    expect(title()).toBeUndefined();
  });
});

describe("a teammate's invite", () => {
  const link = "#overnote=invite-secret";
  const member = Author.cases.User.make({
    id: UserId.make(id),
    name: "Jon Lee",
    role: "member",
  });

  beforeEach(() => {
    api.previewInvite.mockResolvedValue({
      name: "Jon Lee",
      role: "member",
      invitedBy: "Khalid Ansari",
    });
  });

  it("creates their account and logs them in", async () => {
    await open(link);
    expect(api.previewInvite).toHaveBeenCalledWith("secret");
    expect(title()).toBe("Join Overnote");
    expect(document.body.textContent).toContain(
      "Khalid Ansari invited you as a member.",
    );
    expect(field("name")?.value).toBe("Jon Lee");

    fillInJon();
    api.acceptInvite.mockResolvedValue("done");
    api.logIn.mockResolvedValue("done");
    api.current.mockResolvedValue(member);
    await submit();

    expect(api.acceptInvite).toHaveBeenCalledWith({
      name: "Jon Lee",
      email: "jon@example.com",
      password,
      token: "secret",
    });
    expect(toolbar()).not.toBeNull();
    expect(title()).toBeUndefined();
    expect(location.hash).toBe("");
  });

  it("says when the email is taken, until it's changed", async () => {
    await open(link);
    fillInJon();
    api.acceptInvite.mockResolvedValue("email-taken");
    await submit();

    expect(title()).toBe("Join Overnote");
    expect(document.body.textContent).toContain("Someone already uses this");
    expect(field("password")?.value).toBe(password);

    fill("email", "jon.lee@example.com");
    expect(document.body.textContent).not.toContain("Someone already uses");
  });

  it.each([
    ["when it's opened", () => api.previewInvite.mockResolvedValue(null)],
    ["by the time they join", () => {}],
  ])("offers a login when it's dead %s", async (_name, kill) => {
    api.acceptInvite.mockResolvedValue("closed");
    kill();
    await open(link);
    if (title() === "Join Overnote") await submit();
    expect(title()).toBe("This link doesn't work anymore");

    await press('[data-variant="outline"]');
    expect(title()).toBe("Log in to Overnote");
  });

  it("leaves a button behind a closed card, which keeps the link's token", async () => {
    await open(link);
    await press('[aria-label="Close"]');
    expect(entryButton()?.textContent).toBe("Join");
    expect(location.hash).toBe("");

    await press('[role="toolbar"] button');
    api.acceptInvite.mockResolvedValue("closed");
    await submit();

    expect(api.acceptInvite).toHaveBeenCalledWith(
      expect.objectContaining({ token: "secret" }),
    );
  });

  it("lets a reviewer join, or go back to commenting", async () => {
    api.current.mockResolvedValue(reviewer);
    await open(link);
    expect(title()).toBe("Join Overnote");

    await press('[aria-label="Close"]');

    expect(title()).toBeUndefined();
    expect(
      document.querySelector('[aria-label="Account: Maya Rao"]'),
    ).not.toBeNull();
  });

  it("leaves someone already on the team alone", async () => {
    api.current.mockResolvedValue(admin);

    await open(link);

    expect(api.previewInvite).not.toHaveBeenCalled();
    expect(title()).toBeUndefined();
    expect(location.hash).toBe("");
  });
});

describe("a reset link", () => {
  const link = "#overnote=reset-secret";

  beforeEach(() => {
    api.previewReset.mockResolvedValue({ email: "jon@example.com" });
  });

  it("changes the password and logs them in", async () => {
    await open(link);
    expect(api.previewReset).toHaveBeenCalledWith("secret");
    expect(title()).toBe("Choose a new password");
    expect(document.body.textContent).toContain("For jon@example.com.");
    expect(document.activeElement).toBe(field("password"));

    fill("password", password);
    api.resetPassword.mockResolvedValue(true);
    api.logIn.mockResolvedValue("done");
    api.current.mockResolvedValue(admin);
    await submit();

    expect(api.resetPassword).toHaveBeenCalledWith({
      token: "secret",
      password,
    });
    expect(api.logIn).toHaveBeenCalledWith({
      email: "jon@example.com",
      password,
    });
    expect(toolbar()).not.toBeNull();
    expect(title()).toBeUndefined();
    expect(location.hash).toBe("");
  });

  it.each([
    ["when it's opened", () => api.previewReset.mockResolvedValue(null)],
    ["by the time they save", () => {}],
  ])("offers a login when it's dead %s", async (_name, kill) => {
    api.resetPassword.mockResolvedValue(false);
    kill();
    await open(link);
    if (title() === "Choose a new password") {
      fill("password", password);
      await submit();
    }
    expect(title()).toBe("This link doesn't work anymore");

    await press('[data-variant="outline"]');
    expect(title()).toBe("Log in to Overnote");
  });

  it("keeps the card when saving fails, so they can try again", async () => {
    const logged = vi.spyOn(console, "warn").mockImplementation(() => {});
    api.resetPassword.mockRejectedValueOnce(new Error("offline"));
    await open(link);
    fill("password", password);
    await submit();
    expect(document.body.textContent).toContain(
      "Couldn't save the password. Try again.",
    );

    api.resetPassword.mockResolvedValue(true);
    api.logIn.mockResolvedValue("done");
    api.current.mockResolvedValue(admin);
    await submit();
    expect(title()).toBeUndefined();
    logged.mockRestore();
  });

  it("asks them to log in when that fails after the change", async () => {
    api.current.mockResolvedValue(admin);
    api.resetPassword.mockResolvedValue(true);
    api.logIn.mockResolvedValue("too-many");
    await open(link);
    fill("password", password);
    await submit();
    expect(title()).toBe("Your password is changed");

    await press('[aria-label="Close"]');
    expect(entryButton()?.textContent).toBe("Log In");
  });

  it("goes back to the toolbar when someone logged in closes it", async () => {
    api.current.mockResolvedValue(admin);
    await open(link);
    expect(title()).toBe("Choose a new password");

    await press('[aria-label="Close"]');
    expect(toolbar()).not.toBeNull();
    expect(location.hash).toBe("");
  });

  it("doesn't offer a login to someone who has one when it's dead", async () => {
    api.current.mockResolvedValue(admin);
    api.previewReset.mockResolvedValue(null);
    await open(link);

    expect(title()).toBe("This link doesn't work anymore");
    expect(document.querySelector('[data-variant="outline"]')).toBeNull();
  });
});
