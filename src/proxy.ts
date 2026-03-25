import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isPublicRoute = createRouteMatcher([
	'/',
	'/search(.*)',
	'/playlists/(.*)',
	'/tracks(.*)',
	'/categories(.*)',
	'/albums(.*)',
	'/artists(.*)',
	'/sign-in(.*)',
	'/sign-up(.*)',
	'/api/spotify(.*)',
	'/api/youtube(.*)',
])

const isProtectedApiRoute = createRouteMatcher([
	'/api/user(.*)',
	'/api/library(.*)',
])

const isProtectedPageRoute = createRouteMatcher([
	'/library(.*)',
	'/liked-songs',
	'/settings(.*)',
])

const isAuthRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)'])

export default clerkMiddleware(async (auth, req) => {
	const { userId } = await auth()

	if (userId && isAuthRoute(req)) {
		return NextResponse.redirect(new URL('/', req.url))
	}

	if (isPublicRoute(req)) {
		return NextResponse.next()
	}

	if (isProtectedApiRoute(req)) {
		if (!userId) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
		}
		return NextResponse.next()
	}

	if (isProtectedPageRoute(req)) {
		if (!userId) {
			const signInUrl = new URL('/sign-in', req.url)
			signInUrl.searchParams.set('redirect', req.nextUrl.pathname)
			return NextResponse.redirect(signInUrl)
		}
		return NextResponse.next()
	}

	if (!userId) {
		const signInUrl = new URL('/sign-in', req.url)
		signInUrl.searchParams.set('redirect', req.nextUrl.pathname)
		return NextResponse.redirect(signInUrl)
	}

	return NextResponse.next()
})

export const config = {
	matcher: [
		'/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
		'/(api|trpc)(.*)',
	],
}
