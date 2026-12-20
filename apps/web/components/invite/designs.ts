// NEW FILE: apps/web/components/invite/designs.ts
// THE LIST OF ALL INVITATION DESIGNS.
// Key = the template's slug in the database. Value = its design component.
//
// ➜ New template? Make its component (like MidnightSatin.tsx) and add ONE line here.
//   Everything else (preview page, couple websites, RSVPs, guest list) works automatically.

import type { ComponentType } from "react";
import type { DesignProps } from "./types";
import MidnightSatin from "./MidnightSatin";
import BotanicalOval from "./BotanicalOval";

export const designs: Record<string, ComponentType<DesignProps>> = {
  "midnight-satin": MidnightSatin,
   "botanical-oval": BotanicalOval,
  // "rose-garden": RoseGarden,
};

