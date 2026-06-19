import { StrategyMilestone } from "../lib/types";

// Job-search strategy milestones seeded into the "Strategy" tab on creation.
export const STRATEGY_MILESTONES: StrategyMilestone[] = [
  {
    month: "Month 1",
    phase: "Foundation",
    actionItems:
      "Finalize resume + LinkedIn; configure search parameters; activate daily scrape.",
    status: "Not Started",
  },
  {
    month: "Month 2",
    phase: "Active Outreach",
    actionItems:
      "Apply to Tier 1 targets; warm intros via network; tailor cover letters.",
    status: "Not Started",
  },
  {
    month: "Month 3",
    phase: "Interview Loop",
    actionItems:
      "Interview prep; STAR stories; comp benchmarking for negotiation.",
    status: "Not Started",
  },
  {
    month: "Month 4",
    phase: "Close",
    actionItems: "Negotiate offers; reference checks; transition planning.",
    status: "Not Started",
  },
];
