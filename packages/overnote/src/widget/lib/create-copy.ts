import { createSignal, onCleanup } from "solid-js";

const SHOWN_FOR = 2000;

/** Copies text, and says so for a moment. */
export const createCopy = () => {
  const [copied, setCopied] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Answers false when the browser refuses, as it does on plain http. */
  const copy = async (text: string): Promise<boolean> => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.warn("[Overnote] Failed to copy:", error);
      return false;
    }
    setCopied(true);
    timer = setTimeout(() => setCopied(false), SHOWN_FOR);
    return true;
  };

  onCleanup(() => clearTimeout(timer));

  return { copied, copy };
};
