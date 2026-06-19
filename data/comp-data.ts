import { CompBenchmark } from "../lib/types";

// Compensation benchmarks for senior procurement roles in the Canadian market.
// Seeded into the "Comp Data" tab when a new spreadsheet is created.
export const COMP_BENCHMARKS: CompBenchmark[] = [
  {
    roleTitle: "Senior Category Manager",
    sector: "Financial Services",
    baseMin: 130000,
    baseMax: 160000,
    totalCompMin: 150000,
    totalCompMax: 190000,
    source: "Robert Half 2026 Salary Guide",
    notes: "Includes bonus and equity where applicable.",
  },
  {
    roleTitle: "Strategic Sourcing Manager",
    sector: "Technology",
    baseMin: 135000,
    baseMax: 170000,
    totalCompMin: 155000,
    totalCompMax: 205000,
    source: "Levels.fyi / Glassdoor blend",
    notes: "Tech total comp skews higher via equity.",
  },
  {
    roleTitle: "Principal Category Manager",
    sector: "Telecom",
    baseMin: 140000,
    baseMax: 175000,
    totalCompMin: 160000,
    totalCompMax: 200000,
    source: "Hays 2026 Salary Guide",
    notes: "Senior individual contributor track.",
  },
  {
    roleTitle: "Procurement Lead",
    sector: "Retail",
    baseMin: 120000,
    baseMax: 150000,
    totalCompMin: 135000,
    totalCompMax: 170000,
    source: "Mercer Canada",
    notes: "Lower band; high-volume indirect spend.",
  },
  {
    roleTitle: "Procurement Transformation Manager",
    sector: "Insurance",
    baseMin: 135000,
    baseMax: 165000,
    totalCompMin: 150000,
    totalCompMax: 195000,
    source: "Robert Half 2026 Salary Guide",
    notes: "Digital/AI procurement premium.",
  },
];
