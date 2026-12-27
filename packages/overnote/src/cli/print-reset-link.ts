import { Cause } from "effect";
import { makeResetToken } from "../server/make-reset-token";

// The error says which query failed. Its cause says why.
const reason = (error: unknown): string => {
  if (Cause.isCause(error)) return reason(Cause.squash(error));
  if (!(error instanceof Error)) return String(error);
  return error.cause ? reason(error.cause) : error.message;
};

// Shown because .env.local often points at another database than the live site.
const nameOf = (url: string): string => {
  const parsed = URL.parse(url);
  return parsed ? parsed.host + parsed.pathname : "the database";
};

/** Prints a reset link, and answers whether it could. */
export const printResetLink = async (
  email: string,
  url: string,
): Promise<boolean> => {
  try {
    const token = await makeResetToken({ url }, email);
    if (!token) {
      console.error(`Nobody on the team in ${nameOf(url)} uses ${email}.`);
      return false;
    }

    console.log(`To choose a new password for ${email}, open your site with this at the end of the address:

  #overnote=reset-${token}

It works once, for 1 day, on the site that uses ${nameOf(url)}.`);
    return true;
  } catch (error) {
    console.error(`Couldn't make a reset link: ${reason(error)}`);
    return false;
  }
};
