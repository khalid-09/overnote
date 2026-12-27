"use client";

import { CheckIcon, MinusIcon } from "lucide-react";
import { useState } from "react";
import Demo from "@/components/docs/demos/demo";
import DemoChoice from "@/components/docs/demos/demo-choice";
import IconSwap from "@/components/icon-swap";
import { cn } from "@/lib/utils";

const PEOPLE = ["Admin", "Member", "Client"] as const;
const OWNERS = ["Their own", "Someone else’s"] as const;

type Person = (typeof PEOPLE)[number];

const actionsOf = (person: Person, isOwn: boolean) => [
  { action: "Reply", allowed: true },
  { action: "Edit", allowed: isOwn },
  { action: "Resolve", allowed: isOwn || person !== "Client" },
  { action: "Delete", allowed: isOwn || person === "Admin" },
];

function RightsDemo() {
  const [person, setPerson] = useState<Person>("Client");
  const [owner, setOwner] = useState<(typeof OWNERS)[number]>("Someone else’s");
  const actions = actionsOf(person, owner === "Their own");
  const allowed = actions.filter((item) => item.allowed);

  return (
    <Demo
      label="What each person can do to a comment"
      caption={`${person === "Admin" ? "An admin" : `A ${person.toLowerCase()}`} can ${new Intl.ListFormat("en").format(allowed.map(({ action }) => action.toLowerCase()))}.`}
      controls={
        <>
          <DemoChoice
            label="Who"
            options={PEOPLE}
            value={person}
            onChange={setPerson}
          />
          <DemoChoice
            label="On which comment"
            options={OWNERS}
            value={owner}
            onChange={setOwner}
          />
        </>
      }
      className="px-4 py-10"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        {actions.map(({ action, allowed: can }) => {
          const Icon = can ? CheckIcon : MinusIcon;
          return (
            <div
              key={action}
              className={cn(
                "flex h-12 items-center justify-between rounded-xl border bg-background px-4 text-sm font-medium",
                !can && "text-muted-foreground",
              )}
            >
              {action}
              <span className={cn(can && "text-ring")}>
                <IconSwap name={can ? "yes" : "no"}>
                  <Icon className="size-4" />
                </IconSwap>
              </span>
            </div>
          );
        })}
      </div>
    </Demo>
  );
}

export default RightsDemo;
