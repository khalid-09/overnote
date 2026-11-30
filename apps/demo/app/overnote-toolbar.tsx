"use client";

import { mountOvernote } from "overnote/widget";
import { useEffect } from "react";

type OvernoteToolbarProps = {
  projectId: string;
};

function OvernoteToolbar({ projectId }: OvernoteToolbarProps) {
  useEffect(() => mountOvernote({ projectId }), [projectId]);

  return null;
}

export default OvernoteToolbar;
