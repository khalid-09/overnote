"use client";

import { CircleCheckIcon } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useRef, useState } from "react";
import Composer from "@/components/docs/demos/composer";
import Demo from "@/components/docs/demos/demo";
import DemoCard, { type Spot } from "@/components/docs/demos/demo-card";
import DemoPin from "@/components/docs/demos/demo-pin";
import DemoToolbar from "@/components/docs/demos/demo-toolbar";

type Note = Spot & { id: number; body: string };

const place = ({ x, y }: Spot) => ({
  left: `${x * 100}%`,
  top: `${y * 100}%`,
});

function TryComment() {
  const panel = useRef<HTMLDivElement>(null);
  const [commenting, setCommenting] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState<Spot>();
  const [openId, setOpenId] = useState<number>();
  const [resolved, setResolved] = useState(0);

  const open = notes.find(({ id }) => id === openId);

  const closeCards = () => {
    setDraft(undefined);
    setOpenId(undefined);
    // The field is gone, and the shortcuts only work with focus in here.
    panel.current?.focus({ preventScroll: true });
  };

  const toggle = () => {
    closeCards();
    setCommenting(!commenting);
  };

  const placePin = (event: React.MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setOpenId(undefined);
    setDraft(
      // A click from the keyboard has no position.
      event.detail === 0
        ? { x: 0.5, y: 0.3 }
        : {
            x: (event.clientX - box.left) / box.width,
            y: (event.clientY - box.top) / box.height,
          },
    );
  };

  const send = (body: string) => {
    if (!draft) return;
    setNotes([...notes, { ...draft, body, id: Date.now() }]);
    closeCards();
  };

  const resolve = () => {
    setNotes(notes.filter(({ id }) => id !== openId));
    setResolved(resolved + 1);
    closeCards();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && commenting) {
      if (draft || open) closeCards();
      else setCommenting(false);
      return;
    }
    const isTyping = event.target instanceof HTMLTextAreaElement;
    if (event.key !== "c" || isTyping || event.ctrlKey || event.metaKey) return;
    toggle();
  };

  const nextStep = () => {
    if (draft) return "Write something and press Enter. Esc closes it.";
    if (open) return "Click the check mark when it’s done.";
    if (!commenting && notes.length > 0) {
      return "Pins only show while you’re commenting. Click Comment to see yours.";
    }
    if (!commenting) return "Click Comment to start.";
    if (notes.length > 0) return "Sent. Click your pin to open it.";
    if (resolved > 0) {
      return "Resolved. The pin leaves the page and the comment moves to the inbox.";
    }
    return "Now click anywhere in the box.";
  };

  return (
    <Demo
      label="Try leaving a comment"
      caption={nextStep()}
      className="h-105 overflow-clip"
    >
      <div
        ref={panel}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="absolute inset-0 outline-none"
      >
        <div className="mx-3 mt-14 rounded-2xl border bg-background px-6 py-12 text-center sm:mx-auto sm:w-4/5 sm:max-w-3xl">
          <p className="font-heading text-[32px]/9 font-medium tracking-[-0.03em] text-balance md:text-[44px]/12">
            Is this headline too long?
          </p>
          <p className="mt-3 text-muted-foreground">
            Leave a comment and say so.
          </p>
        </div>
        {commenting && (
          <button
            type="button"
            aria-label="Place a pin"
            onClick={placePin}
            className="absolute inset-0 cursor-crosshair! rounded-lg focus-visible:-outline-offset-2"
          />
        )}
        <AnimatePresence>
          {commenting &&
            notes.map((note, index) => (
              <button
                key={note.id}
                type="button"
                aria-label={`Comment ${index + 1}`}
                aria-expanded={note.id === openId}
                onClick={() => {
                  setDraft(undefined);
                  setOpenId(note.id === openId ? undefined : note.id);
                }}
                style={place(note)}
                className="absolute rounded-full before:absolute before:-inset-2"
              >
                <DemoPin active={note.id === openId} />
              </button>
            ))}
          {draft && (
            <DemoPin
              key="draft"
              active
              className="absolute"
              style={place(draft)}
            />
          )}
          {draft && (
            <DemoCard key="composer" label="New comment" spot={draft}>
              <Composer onSend={send} />
            </DemoCard>
          )}
          {open && (
            <DemoCard key={`note-${open.id}`} label="Comment" spot={open}>
              <div className="px-4 py-3.5">
                <div className="flex h-7 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex size-6 items-center justify-center rounded-full bg-teal-700 text-[10px] font-semibold"
                  >
                    Y
                  </span>
                  <span className="font-semibold">You</span>
                  <span className="text-xs text-white/62">Just now</span>
                  <button
                    type="button"
                    aria-label="Resolve thread"
                    onClick={resolve}
                    className="ms-auto -me-1.5 flex size-7 items-center justify-center rounded-full text-white/72 transition-[scale] duration-150 hover:bg-white/10 hover:text-white active:scale-97"
                  >
                    <CircleCheckIcon aria-hidden="true" className="size-4" />
                  </button>
                </div>
                <p className="mt-2 max-h-28 overflow-y-auto wrap-break-word whitespace-pre-wrap text-white/86">
                  {open.body}
                </p>
              </div>
            </DemoCard>
          )}
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-5 mx-auto w-fit">
          <DemoToolbar commenting={commenting} onToggle={toggle} />
        </div>
      </div>
    </Demo>
  );
}

export default TryComment;
