// Security: protect this deployment with Vercel Deployment Protection
// (vercel.com/docs/security/deployment-protection) before exposing to the internet.
// Application-level auth is intentionally omitted for this single-user personal tool.
import { NextResponse } from 'next/server'
import { getSearchParams, seedSearchParams } from '../../../lib/google-sheets'

// GET: return the search parameters currently set in the "Search Params" tab.
export async function GET() {
  try {
    const params = await getSearchParams()
    return NextResponse.json(params)
  } catch (error) {
    console.error('GET /api/search-params error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load search params' },
      { status: 500 }
    )
  }
}

// POST: (re)seed the "Search Params" tab with defaults. Useful for spreadsheets
// created before this tab existed.
export async function POST() {
  try {
    await seedSearchParams()
    const params = await getSearchParams()
    return NextResponse.json(params)
  } catch (error) {
    console.error('POST /api/search-params error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed search params' },
      { status: 500 }
    )
  }
}
