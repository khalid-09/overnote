import { createSignal } from "solid-js";

export const createAttempt = () => {
  const [failed, setFailed] = createSignal(false);

  const attempt = (action: () => Promise<void>) => {
    setFailed(false);
    return action().catch((error: unknown) => {
      setFailed(true);
      // Rethrown, so the button still records it and it shows in the console.
      throw error;
    });
  };

  return { failed, attempt, reset: () => setFailed(false) };
};
