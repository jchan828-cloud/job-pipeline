export interface ScrapedJob {
  title: string
  company: string
  location: string
  url: string
  description: string
  salaryMin?: number
  salaryMax?: number
  closingDate?: string
  source: string
}

export interface RepostChange {
  field: 'salary' | 'location' | 'title' | 'workArrangement'
  from: string
  to: string
}

export interface JobPosting extends ScrapedJob {
  id: string
  dateFound: string
  matchScore: number
  requirementsMatch: 'Strong' | 'Partial' | 'Stretch' | 'Unknown'
  status: 'New' | 'Reviewed' | 'Interested' | 'Skipped' | 'Added to Pipeline' | 'Dismissed'
  yearsExperience: string
  educationRequired: string
  certificationsRequired: string
  skillsToolsRequired: string
  managementRequired: string
  securityClearance: string
  languages: string
  notes: string
  // repost fields
  isRepost: boolean
  originalJobId?: string
  repostChanges?: RepostChange[]
}

export interface PipelineEntry {
  id: string
  company: string
  title: string
  stage: string
  dateApplied: string
  lastActivity: string
  nextFollowUp: string
  contactName: string
  contactEmail: string
  salaryOffered: string
  notes: string
}

export interface TargetCompany {
  company: string
  sector: string
  tier: 1 | 2 | 3
  atsPlatform: 'Workday' | 'Greenhouse' | 'Lever' | 'Taleo' | 'SuccessFactors' | 'Custom'
  careersUrl: string
  atsIdentifier: string
  compRangeEst: string
  notes: string
}

export interface CompBenchmark {
  roleTitle: string
  sector: string
  baseMin: number
  baseMax: number
  totalCompMin: number
  totalCompMax: number
  source: string
  notes: string
}

export interface StrategyMilestone {
  month: string
  phase: string
  actionItems: string
  status: 'Not Started' | 'In Progress' | 'Complete'
}

export interface UserProfile {
  yearsExperience: string
  currentTitle: string
  designations: string[]
  education: string
  tools: string[]
  spendPortfolio: string
  languages: string[]
  locationPreference: string[]
  managementExperience: boolean
  minTotalComp: number
  targetTotalComp: string
}

export interface ScrapeResult {
  source: string
  jobs: ScrapedJob[]
  errors: string[]
}

export interface FilterState {
  filter: 'all' | 'new' | 'interested' | 'skipped'
  company: string | null
  minScore: number | null
}

/**
 * User-editable job search parameters. Stored in the "Search Params" tab of the
 * Google Sheet (one parameter per row) so the user can tune which jobs surface
 * without touching code. Read server-side and applied to the Jobs Feed before
 * results are returned to the UI.
 */
export interface SearchParams {
  /** Job title must contain at least one of these (case-insensitive). Empty = no constraint. */
  titleInclude: string[]
  /** Job is hidden if its title contains any of these. */
  titleExclude: string[]
  /** Job must mention at least one of these in title or description. Empty = no constraint. */
  categoryKeywords: string[]
  /** Job location must contain at least one of these. Empty = no constraint. */
  locations: string[]
  /** When true, only roles whose location mentions "remote" are shown. */
  remoteOnly: boolean
  /** Hide jobs scoring below this (0–5). */
  minMatchScore: number
  /** Hide jobs whose listed max salary is below this. Jobs with no salary are kept. */
  minSalary: number
  /** Only show jobs whose status is in this list. Empty = all statuses. */
  statuses: string[]
}
