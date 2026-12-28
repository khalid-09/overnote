import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { whenNeeded } from "../src/react/when-needed";
import {
  forgetReviewer,
  rememberLogin,
  rememberReviewer,
} from "../src/widget/lib/login-memory";

const load = vi.fn();
let stop = () => {};

const visit = (hash = "") => {
  history.replaceState(null, "", `/page${hash}`);
  stop = whenNeeded(load);
};

const openLink = (hash: string) => {
  history.replaceState(null, "", `/page${hash}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  stop();
  load.mockReset();
  history.replaceState(null, "", "/");
});

it("loads nothing for a stranger", () => {
  visit("#pricing");

  expect(load).not.toHaveBeenCalled();
});

it("loads for someone who has logged in here", () => {
  rememberLogin();
  visit();

  expect(load).toHaveBeenCalledOnce();
});

it("loads for a reviewer until their link stops working", () => {
  rememberReviewer();
  visit();
  expect(load).toHaveBeenCalledOnce();

  load.mockReset();
  forgetReviewer();
  visit();
  expect(load).not.toHaveBeenCalled();
});

it.each(["#overnote", "#overnote=setup-abc", "#overnote=review-abc"])(
  "loads for an address that ends in %s",
  (hash) => {
    visit(hash);

    expect(load).toHaveBeenCalledOnce();
  },
);

it("loads once when a link is opened on a page that's already there", () => {
  visit();
  openLink("#pricing");
  expect(load).not.toHaveBeenCalled();

  openLink("#overnote");
  openLink("#overnote=review-abc");
  expect(load).toHaveBeenCalledOnce();
});

it("stops waiting when the page is left", () => {
  visit();
  stop();
  openLink("#overnote");

  expect(load).not.toHaveBeenCalled();
});
