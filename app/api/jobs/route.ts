// Security: protect this deployment with Vercel Deployment Protection
// (vercel.com/docs/security/deployment-protection) before exposing to the internet.
// Application-level auth is intentionally omitted for this single-user personal tool.
import { NextResponse } from 'next/server'
import { getJobs, getSearchParams } from '../../../lib/google-sheets'
import { applySearchParams } from '../../../lib/search-params'

export async function GET() {
  try {
    // Read the jobs feed and the user's search parameters together, then apply
    // the parameters so results reflect whatever the user set in the sheet.
    const [jobs, params] = await Promise.all([getJobs(), getSearchParams()])
    return NextResponse.json(applySearchParams(jobs, params))
  } catch (error) {
    console.error('GET /api/jobs error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load jobs' },
      { status: 500 }
    )
  }
}
