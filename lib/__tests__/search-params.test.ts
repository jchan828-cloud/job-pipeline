import { describe, it, expect } from 'vitest'
import {
  rowsToSearchParams,
  searchParamsToRows,
  jobMatchesParams,
  applySearchParams,
} from '../search-params'
import { DEFAULT_SEARCH_PARAMS, SEARCH_PARAM_KEYS } from '../config'
import { JobPosting, SearchParams } from '../types'

function makeJob(overrides: Partial<JobPosting> = {}): JobPosting {
  return {
    id: 'j1',
    dateFound: '2026-06-01',
    company: 'RBC',
    title: 'Senior Procurement Manager',
    location: 'Toronto, ON',
    url: 'https://example.com/job',
    description: 'Lead strategic sourcing and procurement transformation.',
    source: 'workday',
    matchScore: 4,
    requirementsMatch: 'Strong',
    status: 'New',
    yearsExperience: '10+',
    educationRequired: "Bachelor's",
    certificationsRequired: 'SCMP',
    skillsToolsRequired: 'Ariba',
    managementRequired: 'Yes',
    securityClearance: '',
    languages: 'English',
    notes: '',
    isRepost: false,
    ...overrides,
  }
}

const params = (overrides: Partial<SearchParams> = {}): SearchParams => ({
  ...DEFAULT_SEARCH_PARAMS,
  ...overrides,
})

describe('rowsToSearchParams', () => {
  it('parses lists, booleans, and numbers', () => {
    const rows = [
      [SEARCH_PARAM_KEYS.TITLE_INCLUDE, 'senior, lead'],
      [SEARCH_PARAM_KEYS.TITLE_EXCLUDE, 'junior'],
      [SEARCH_PARAM_KEYS.CATEGORY, 'procurement, sourcing'],
      [SEARCH_PARAM_KEYS.LOCATIONS, 'toronto, remote'],
      [SEARCH_PARAM_KEYS.REMOTE_ONLY, 'TRUE'],
      [SEARCH_PARAM_KEYS.MIN_SCORE, '3'],
      [SEARCH_PARAM_KEYS.MIN_SALARY, '$155,000'],
      [SEARCH_PARAM_KEYS.STATUSES, 'New, Interested'],
    ]
    const p = rowsToSearchParams(rows)
    expect(p.titleInclude).toEqual(['senior', 'lead'])
    expect(p.titleExclude).toEqual(['junior'])
    expect(p.categoryKeywords).toEqual(['procurement', 'sourcing'])
    expect(p.locations).toEqual(['toronto', 'remote'])
    expect(p.remoteOnly).toBe(true)
    expect(p.minMatchScore).toBe(3)
    expect(p.minSalary).toBe(155000)
    expect(p.statuses).toEqual(['New', 'Interested'])
  })

  it('parses "k" salary shorthand', () => {
    const p = rowsToSearchParams([[SEARCH_PARAM_KEYS.MIN_SALARY, '155k']])
    expect(p.minSalary).toBe(155000)
  })

  it('is case-insensitive on parameter keys', () => {
    const p = rowsToSearchParams([['minimum match score', '2']])
    expect(p.minMatchScore).toBe(2)
  })

  it('falls back to defaults for missing rows', () => {
    const p = rowsToSearchParams([[SEARCH_PARAM_KEYS.MIN_SCORE, '2']])
    expect(p.minMatchScore).toBe(2)
    expect(p.titleInclude).toEqual(DEFAULT_SEARCH_PARAMS.titleInclude)
  })

  it('treats an explicitly blank value as an empty list (no constraint)', () => {
    const p = rowsToSearchParams([[SEARCH_PARAM_KEYS.TITLE_INCLUDE, '']])
    expect(p.titleInclude).toEqual([])
  })

  it('uses the default when a number cannot be parsed', () => {
    const p = rowsToSearchParams([[SEARCH_PARAM_KEYS.MIN_SCORE, 'abc']])
    expect(p.minMatchScore).toBe(DEFAULT_SEARCH_PARAMS.minMatchScore)
  })

  it('round-trips through searchParamsToRows', () => {
    const original = params({ remoteOnly: true, minMatchScore: 2, minSalary: 150000, statuses: ['New'] })
    const rows = searchParamsToRows(original).map((r) => [r[0], r[1]])
    expect(rowsToSearchParams(rows)).toEqual(original)
  })
})

describe('jobMatchesParams', () => {
  it('excludes jobs whose title contains an excluded keyword', () => {
    const job = makeJob({ title: 'Junior Procurement Analyst' })
    expect(jobMatchesParams(job, params({ titleExclude: ['junior'] }))).toBe(false)
  })

  it('requires at least one included title keyword when the list is non-empty', () => {
    const job = makeJob({ title: 'Buyer' })
    expect(jobMatchesParams(job, params({ titleInclude: ['senior', 'lead'] }))).toBe(false)
    expect(jobMatchesParams(makeJob({ title: 'Senior Buyer' }), params({ titleInclude: ['senior'] }))).toBe(true)
  })

  it('matches category keywords against title or description', () => {
    const job = makeJob({ title: 'Manager', description: 'Owns supplier relationships.' })
    expect(jobMatchesParams(job, params({ titleInclude: [], categoryKeywords: ['supplier'] }))).toBe(true)
    expect(jobMatchesParams(job, params({ titleInclude: [], categoryKeywords: ['logistics'] }))).toBe(false)
  })

  it('enforces remoteOnly', () => {
    expect(jobMatchesParams(makeJob({ location: 'Toronto' }), params({ remoteOnly: true }))).toBe(false)
    expect(jobMatchesParams(makeJob({ location: 'Remote - Canada' }), params({ remoteOnly: true }))).toBe(true)
  })

  it('filters by location list', () => {
    const job = makeJob({ location: 'Calgary, AB' })
    expect(jobMatchesParams(job, params({ locations: ['toronto', 'vancouver'] }))).toBe(false)
    expect(jobMatchesParams(job, params({ locations: ['calgary'] }))).toBe(true)
  })

  it('filters by minimum match score', () => {
    expect(jobMatchesParams(makeJob({ matchScore: 2 }), params({ minMatchScore: 3 }))).toBe(false)
    expect(jobMatchesParams(makeJob({ matchScore: 3 }), params({ minMatchScore: 3 }))).toBe(true)
  })

  it('filters by minimum salary but keeps jobs with no salary listed', () => {
    expect(jobMatchesParams(makeJob({ salaryMax: 140000 }), params({ minSalary: 150000 }))).toBe(false)
    expect(jobMatchesParams(makeJob({ salaryMax: 160000 }), params({ minSalary: 150000 }))).toBe(true)
    expect(jobMatchesParams(makeJob({ salaryMax: undefined }), params({ minSalary: 150000 }))).toBe(true)
  })

  it('filters by status when statuses is non-empty', () => {
    expect(jobMatchesParams(makeJob({ status: 'Skipped' }), params({ statuses: ['New', 'Interested'] }))).toBe(false)
    expect(jobMatchesParams(makeJob({ status: 'New' }), params({ statuses: ['New'] }))).toBe(true)
  })

  it('matches everything with default params', () => {
    expect(jobMatchesParams(makeJob(), DEFAULT_SEARCH_PARAMS)).toBe(true)
  })
})

describe('applySearchParams', () => {
  it('filters and sorts by match score descending', () => {
    const jobs = [
      makeJob({ id: 'a', title: 'Senior Manager', matchScore: 2 }),
      makeJob({ id: 'b', title: 'Junior Buyer', matchScore: 5 }),
      makeJob({ id: 'c', title: 'Lead Sourcing Manager', matchScore: 4 }),
    ]
    const result = applySearchParams(jobs, params({ titleExclude: ['junior'], minMatchScore: 1 }))
    expect(result.map((j) => j.id)).toEqual(['c', 'a'])
  })
})
