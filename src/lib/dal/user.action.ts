'use server'

import {
	users
} from '@/drizzle/schema.sqlite'
import { db } from '@/lib/db'
import { eq } from 'drizzle-orm'

export async function getUser(userId: string) {
	return (await db.select().from(users).where(eq(users.id, userId)))[0]
}
