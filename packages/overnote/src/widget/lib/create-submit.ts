import { createSignal } from "solid-js";

/** Runs a form's action, and tracks whether it's running or has failed. */
export const createSubmit = (action: (data: FormData) => Promise<void>) => {
  const [pending, setPending] = createSignal(false);
  const [failed, setFailed] = createSignal(false);

  const onSubmit = async (
    event: SubmitEvent & { currentTarget: HTMLFormElement },
  ) => {
    event.preventDefault();
    if (pending()) return;

    setFailed(false);
    setPending(true);
    try {
      await action(new FormData(event.currentTarget));
    } catch (error) {
      console.warn("[Overnote] Failed to submit the form:", error);
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return { pending, failed, onSubmit };
};
