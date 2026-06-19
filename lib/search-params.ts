import { JobPosting, SearchParams } from "./types";
import { DEFAULT_SEARCH_PARAMS, SEARCH_PARAM_KEYS } from "./config";

// ---- parsing helpers ---------------------------------------------------------

function parseList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseBoolean(value: string, fallback: boolean): boolean {
  const v = value.trim().toLowerCase();
  if (["true", "yes", "y", "1"].includes(v)) return true;
  if (["false", "no", "n", "0", ""].includes(v)) return false;
  return fallback;
}

function parseNumber(value: string, fallback: number): number {
  // Tolerate "$155,000", "155k", "155 000" etc.
  const cleaned = value.replace(/[$,\s]/g, "");
  const k = /^(\d+(?:\.\d+)?)k$/i.exec(cleaned);
  const n = k ? Number(k[1]) * 1000 : Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Convert the rows of the "Search Params" tab (excluding the header row) into a
 * SearchParams object. Unknown rows are ignored; missing or unparseable rows
 * fall back to DEFAULT_SEARCH_PARAMS, so the function never throws on bad input.
 */
export function rowsToSearchParams(rows: string[][]): SearchParams {
  const map = new Map<string, string>();
  for (const row of rows) {
    const key = (row[0] ?? "").trim().toLowerCase();
    if (key) map.set(key, (row[1] ?? "").toString());
  }

  const get = (key: string): string | undefined =>
    map.get(key.toLowerCase());

  const d = DEFAULT_SEARCH_PARAMS;

  const titleInclude = get(SEARCH_PARAM_KEYS.TITLE_INCLUDE);
  const titleExclude = get(SEARCH_PARAM_KEYS.TITLE_EXCLUDE);
  const category = get(SEARCH_PARAM_KEYS.CATEGORY);
  const locations = get(SEARCH_PARAM_KEYS.LOCATIONS);
  const remoteOnly = get(SEARCH_PARAM_KEYS.REMOTE_ONLY);
  const minScore = get(SEARCH_PARAM_KEYS.MIN_SCORE);
  const minSalary = get(SEARCH_PARAM_KEYS.MIN_SALARY);
  const statuses = get(SEARCH_PARAM_KEYS.STATUSES);

  return {
    titleInclude: titleInclude !== undefined ? parseList(titleInclude) : d.titleInclude,
    titleExclude: titleExclude !== undefined ? parseList(titleExclude) : d.titleExclude,
    categoryKeywords: category !== undefined ? parseList(category) : d.categoryKeywords,
    locations: locations !== undefined ? parseList(locations) : d.locations,
    remoteOnly: remoteOnly !== undefined ? parseBoolean(remoteOnly, d.remoteOnly) : d.remoteOnly,
    minMatchScore: minScore !== undefined ? parseNumber(minScore, d.minMatchScore) : d.minMatchScore,
    minSalary: minSalary !== undefined ? parseNumber(minSalary, d.minSalary) : d.minSalary,
    statuses: statuses !== undefined ? parseList(statuses) : d.statuses,
  };
}

/**
 * Serialize SearchParams into rows for the "Search Params" tab, including a
 * human-readable "How it works" column. Used to seed defaults into a new sheet.
 */
export function searchParamsToRows(params: SearchParams): string[][] {
  return [
    [
      SEARCH_PARAM_KEYS.TITLE_INCLUDE,
      params.titleInclude.join(", "),
      "Job title must contain at least one of these words (leave blank for any).",
    ],
    [
      SEARCH_PARAM_KEYS.TITLE_EXCLUDE,
      params.titleExclude.join(", "),
      "Job is hidden if its title contains any of these words.",
    ],
    [
      SEARCH_PARAM_KEYS.CATEGORY,
      params.categoryKeywords.join(", "),
      "Job must mention at least one of these in its title or description.",
    ],
    [
      SEARCH_PARAM_KEYS.LOCATIONS,
      params.locations.join(", "),
      "Job location must contain at least one of these (leave blank for any).",
    ],
    [
      SEARCH_PARAM_KEYS.REMOTE_ONLY,
      params.remoteOnly ? "TRUE" : "FALSE",
      "TRUE shows only roles whose location mentions \"remote\".",
    ],
    [
      SEARCH_PARAM_KEYS.MIN_SCORE,
      String(params.minMatchScore),
      "Hide jobs scoring below this match score (0–5).",
    ],
    [
      SEARCH_PARAM_KEYS.MIN_SALARY,
      String(params.minSalary),
      "Hide jobs whose listed max salary is below this. Jobs with no salary are kept.",
    ],
    [
      SEARCH_PARAM_KEYS.STATUSES,
      params.statuses.join(", "),
      "Only show jobs with these statuses (leave blank for all).",
    ],
  ];
}

// ---- filtering ---------------------------------------------------------------

const includesAny = (haystack: string, needles: string[]): boolean =>
  needles.some((n) => haystack.includes(n.toLowerCase()));

/** Whether a single job satisfies the given search parameters. */
export function jobMatchesParams(job: JobPosting, params: SearchParams): boolean {
  const title = (job.title || "").toLowerCase();
  const location = (job.location || "").toLowerCase();
  const haystack = `${title} ${(job.description || "").toLowerCase()}`;

  if (params.titleExclude.length && includesAny(title, params.titleExclude)) {
    return false;
  }
  if (params.titleInclude.length && !includesAny(title, params.titleInclude)) {
    return false;
  }
  if (params.categoryKeywords.length && !includesAny(haystack, params.categoryKeywords)) {
    return false;
  }
  if (params.remoteOnly && !location.includes("remote")) {
    return false;
  }
  if (params.locations.length && !includesAny(location, params.locations)) {
    return false;
  }
  if (job.matchScore < params.minMatchScore) {
    return false;
  }
  // Salary: only exclude when the job lists a max salary that falls short.
  // Jobs without salary data are kept (salary is frequently not scraped).
  if (params.minSalary > 0 && job.salaryMax !== undefined && job.salaryMax < params.minSalary) {
    return false;
  }
  if (params.statuses.length && !params.statuses.includes(job.status)) {
    return false;
  }
  return true;
}

/**
 * Apply search parameters to a list of jobs: filter out non-matching jobs and
 * sort the survivors by match score (highest first). Pure — no I/O.
 */
export function applySearchParams(jobs: JobPosting[], params: SearchParams): JobPosting[] {
  return jobs
    .filter((job) => jobMatchesParams(job, params))
    .sort((a, b) => b.matchScore - a.matchScore);
}
