import * as schema from '@/drizzle/schema.sqlite'
import Database from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'

const sqlite = new Database('spotify.db')

export const db = drizzle(sqlite, {
	schema,
})
