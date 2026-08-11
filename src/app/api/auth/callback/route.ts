import { NextResponse } from 'next/server'
import { createClient } from '../../../../utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in param, redirect to that page, otherwise to root
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      console.error('Code exchange failed:', error.message)
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`)
    }
    return NextResponse.redirect(`${origin}${next}`)
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/login?error=No authentication code provided`)
}
