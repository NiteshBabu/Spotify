import { users } from '@/drizzle/schema.sqlite'
import { db } from '@/lib/db'
import { auth, currentUser } from '@clerk/nextjs/server'
import { eq } from 'drizzle-orm'

export async function requireUser(optional = false) {
	const { userId } = await auth()

	if (!userId && !optional) throw new Error('UNAUTHORIZED')

	const existing = await db
		.select({ id: users.id })
		.from(users)
		.where(eq(users.id, userId))
		.limit(1)

	if (existing.length > 0) {
		return userId
	}

	const user = await currentUser()
	if (!user) throw new Error('UNAUTHORIZED')

	await db.insert(users).values({
		id: user.id,
		email: user.emailAddresses[0]?.emailAddress,
		username: user.username,
		image: user.imageUrl,
	})

	return userId
}
