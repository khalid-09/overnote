import { createSignal, onSettled } from "solid-js";
import type { Author } from "../../domain/author";
import type { NewAccount } from "../../domain/person";
import type { AccountEntry, AccountScreen, Login } from "../types";
import { sessionApi } from "./api/session-api";
import { isReviewer } from "./author";
import { hasLoggedIn, rememberLogin } from "./login-memory";
import { onTabReturn } from "./on-tab-return";
import {
  clearOvernoteLink,
  isOvernoteLink,
  onOvernoteLink,
  reviewToken,
  setupToken,
} from "./overnote-link";

/** Who is logged in, and how to get in while nobody is. */
export const createSession = () => {
  const [author, setAuthor] = createSignal<Author>();
  const [screen, setScreen] = createSignal<AccountScreen>();
  const [entry, setEntry] = createSignal<AccountEntry>();
  const [welcome, setWelcome] = createSignal(false);

  // Kept here because closing the card takes it out of the address.
  let token: string | undefined;

  const loadAuthor = async () => {
    const current = await sessionApi.current();
    if (current && !isReviewer(current)) rememberLogin();
    setAuthor(current ?? undefined);
    return current;
  };

  /** Lets a reviewer in with their link, and answers who is logged in then. */
  const openReviewLink = async (link: string, current: Author | null) => {
    // A team login comes first on the server too.
    const isTeam = current && !isReviewer(current);
    const reviewer = isTeam ? null : await sessionApi.openReviewLink(link);
    clearOvernoteLink();
    if (!reviewer) return current;

    setAuthor(reviewer);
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

  const start = async () => {
    try {
      const link = reviewToken();
      let current = await loadAuthor();
      if (link) current = await openReviewLink(link, current);
      if (current) return;

      token = setupToken() ?? token;
      const found = await findEntry();
      setEntry(found);
      if (link) setScreen("dead-link");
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
    setAuthor(current ?? undefined);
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

  const setUp = async (account: NewAccount) => {
    const isCreated = await sessionApi.createFirstAdmin(
      token ? { ...account, token } : account,
    );
    // Either way there's an account now, so what's left is to log in.
    token = undefined;
    setEntry("login");
    if (!isCreated) {
      setScreen("dead-link");
      return;
    }

    // The setup card stays up until this ends.
    try {
      if ((await logIn(account)) === "done") return;
    } catch (error) {
      console.warn("[Overnote] Failed to log in to the new account:", error);
    }
    setScreen("created");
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
    welcome,
    endWelcome: () => setWelcome(false),
    open: () => setScreen(entry()),
    logIn,
    setUp,
    logOut,
    close,
    showLogin,
  };
};
