import { focusCard } from "../lib/utils";
import ChevronIcon from "./icons/chevron-icon";
import { Button } from "./ui/button";

type GroupNavProps = {
  position: number;
  total: number;
  onBack: () => void;
  onStep: (by: 1 | -1) => void;
};

function GroupNav(props: GroupNavProps) {
  const step = (by: 1 | -1, from: Element) => {
    const next = props.position + by;
    // The button disables at either end, which would drop focus from the card.
    if (next === 1 || next === props.total) focusCard(from);
    props.onStep(by);
  };

  return (
    <div class="-mx-1.5 -mbs-1.5 mbe-2 flex items-center border-be border-separator pbe-2 text-muted-foreground">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="All comments"
        onClick={() => props.onBack()}
      >
        <ChevronIcon />
      </Button>
      <p role="status" class="ms-auto me-2 text-xs/5 tabular-nums">
        <span aria-hidden="true">
          {props.position} of {props.total}
        </span>
        <span class="sr-only">
          Comment {props.position} of {props.total}
        </span>
      </p>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous comment"
        disabled={props.position === 1}
        onClick={({ currentTarget }) => step(-1, currentTarget)}
      >
        <ChevronIcon class="rotate-90" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next comment"
        disabled={props.position === props.total}
        onClick={({ currentTarget }) => step(1, currentTarget)}
      >
        <ChevronIcon class="-rotate-90" />
      </Button>
    </div>
  );
}

export default GroupNav;
