import { createSignal, onSettled } from "solid-js";
import type { Author } from "../../domain/author";
import type { InvitePreview } from "../../domain/invite";
import type { NewAccount } from "../../domain/person";
import type {
  AccountEntry,
  AccountResult,
  AccountScreen,
  Login,
} from "../types";
import { sessionApi } from "./api/session-api";
import { isReviewer } from "./author";
import {
  forgetReviewer,
  hasLoggedIn,
  rememberLogin,
  rememberReviewer,
} from "./login-memory";
import { onTabReturn } from "./on-tab-return";
import {
  clearOvernoteLink,
  inviteToken,
  isOvernoteLink,
  onOvernoteLink,
  resetToken,
  reviewToken,
  setupToken,
} from "./overnote-link";

export const createSession = () => {
  const [author, setAuthor] = createSignal<Author>();
  const [screen, setScreen] = createSignal<AccountScreen>();
  const [entry, setEntry] = createSignal<AccountEntry>();
  const [invite, setInvite] = createSignal<InvitePreview>();
  const [resetEmail, setResetEmail] = createSignal<string>();
  const [welcome, setWelcome] = createSignal(false);

  // Kept here because closing the card takes them out of the address.
  let token: string | undefined;
  let joinToken: string | undefined;
  let passwordToken: string | undefined;

  /** Shows who is logged in, and remembers whether to load Overnote for them. */
  const showAuthor = (current: Author | null) => {
    if (!current) forgetReviewer();
    else if (isReviewer(current)) rememberReviewer();
    else rememberLogin();
    setAuthor(current ?? undefined);
  };

  const loadAuthor = async () => {
    const current = await sessionApi.current();
    showAuthor(current);
    return current;
  };

  /** Lets a reviewer in with their link, and answers who is logged in then. */
  const openReviewLink = async (link: string, current: Author | null) => {
    // A team login comes first on the server too.
    const isTeam = current && !isReviewer(current);
    const reviewer = isTeam ? null : await sessionApi.openReviewLink(link);
    clearOvernoteLink();
    if (!reviewer) return current;

    showAuthor(reviewer);
    setScreen(undefined);
    setWelcome(reviewer.id !== current?.id);
    return reviewer;
  };

  const findEntry = async (): Promise<AccountEntry | undefined> => {
    // Asked even with a link: on a live site with no accounts yet, this is
    // what makes the server print the setup link.
    const { open, development } = await sessionApi.setupStatus();
    if (open || token) return "setup";

    // Strangers on a live site see nothing.
    const isKnown = development || hasLoggedIn() || isOvernoteLink();
    return isKnown ? "login" : undefined;
  };

  /** Shows who sent an invite, and answers whether it still works. */
  const openInvite = async (link: string) => {
    const preview = await sessionApi.previewInvite(link);
    if (!preview) return false;

    joinToken = link;
    setInvite(preview);
    setWelcome(false);
    setEntry("join");
    setScreen("join");
    return true;
  };

  /** Shows whose password a link changes, and answers whether it still works. */
  const openReset = async (link: string) => {
    const preview = await sessionApi.previewReset(link);
    if (!preview) return false;

    passwordToken = link;
    setResetEmail(preview.email);
    setWelcome(false);
    setScreen("reset");
    return true;
  };

  const start = async () => {
    try {
      const link = reviewToken();
      const invited = inviteToken();
      const reset = resetToken();
      let current = await loadAuthor();
      if (link) current = await openReviewLink(link, current);

      // A reviewer can be invited to the team. Someone on it already can't.
      if (invited && current && !isReviewer(current)) clearOvernoteLink();
      else if (invited) {
        if (await openInvite(invited)) return;
        setScreen("dead-link");
      }
      // Being logged in doesn't mean they know the password.
      if (reset && !(await openReset(reset))) setScreen("dead-link");
      if (current) return;

      token = setupToken() ?? token;
      const found = await findEntry();
      setEntry(found);
      if (reset) return;
      if (link || invited) setScreen("dead-link");
      else if (found === "setup" || isOvernoteLink()) setScreen(found);
    } catch (error) {
      console.warn("[Overnote] Failed to check who is logged in:", error);
    }
  };

  const showLogin = () => {
    token = undefined;
    setEntry("login");
    setScreen("login");
  };

  /** Offers a login to someone who was logged in and no longer is. */
  const recheck = async () => {
    const before = author();
    if (!before) return;

    const current = await sessionApi.current();
    if (!current) {
      setWelcome(false);
      // Reviewers have no password. They come back through their own link.
      if (isReviewer(before)) setEntry(await findEntry());
      else showLogin();
    }
    showAuthor(current);
  };

  const close = () => {
    clearOvernoteLink();
    setScreen(undefined);
  };

  const logIn = async (login: Login) => {
    const result = await sessionApi.logIn(login);
    if (result !== "done") return result;

    if (!(await loadAuthor())) throw new Error("The login wasn't kept.");
    close();
    return result;
  };

  /** Logs in with a new password, or shows a screen to do it by hand. */
  const enter = async (login: Login, fallback: AccountScreen) => {
    setEntry("login");
    // The card stays up until this ends.
    try {
      if ((await logIn(login)) === "done") return;
    } catch (error) {
      console.warn("[Overnote] Failed to log in with the new password:", error);
    }
    setScreen(fallback);
  };

  const setUp = async (account: NewAccount): Promise<AccountResult> => {
    const isCreated = await sessionApi.createFirstAdmin(
      token ? { ...account, token } : account,
    );
    // Either way there's an account now, so what's left is to log in.
    token = undefined;
    if (isCreated) {
      await enter(account, "created");
      return "done";
    }

    setEntry("login");
    setScreen("dead-link");
    return "closed";
  };

  const join = async (account: NewAccount): Promise<AccountResult> => {
    if (!joinToken) return "closed";
    const result = await sessionApi.acceptInvite({
      ...account,
      token: joinToken,
    });
    if (result === "email-taken") return result;

    joinToken = undefined;
    if (result === "done") await enter(account, "created");
    else {
      setEntry("login");
      setScreen("dead-link");
    }
    return result;
  };

  const resetPassword = async (password: string) => {
    const email = resetEmail();
    if (!email || !passwordToken) return;
    const isChanged = await sessionApi.resetPassword({
      token: passwordToken,
      password,
    });

    passwordToken = undefined;
    if (!isChanged) {
      setScreen("dead-link");
      return;
    }
    // The server ended every login they had, this browser's too.
    setAuthor(undefined);
    await enter({ email, password }, "password-changed");
  };

  const logOut = async () => {
    const current = author();
    if (!current) return;
    try {
      await sessionApi.logOut(current);
      await recheck();
    } catch (error) {
      console.warn("[Overnote] Failed to log out:", error);
    }
  };

  onSettled(() => void start());
  onSettled(() => onOvernoteLink(() => void start()));
  onSettled(() =>
    onTabReturn(() => {
      recheck().catch((error: unknown) => {
        console.warn("[Overnote] Failed to check who is logged in:", error);
      });
    }),
  );

  return {
    author,
    screen,
    entry,
    invite,
    resetEmail,
    welcome,
    endWelcome: () => setWelcome(false),
    open: () => setScreen(entry()),
    logIn,
    setUp,
    join,
    resetPassword,
    logOut,
    close,
    showLogin,
  };
};
