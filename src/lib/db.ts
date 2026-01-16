import * as schema from '@/drizzle/schema'
import { drizzle } from 'drizzle-orm/neon-serverless'


const connectionString = process.env?.DATABASE_URL

if (!connectionString) {
	throw new Error('DATABASE_URL is not set in environment variables.')
}

// export const sql = neon(connectionString)
export const db = drizzle(connectionString, {
	schema
})

// import * as schema from '@/drizzle/schema.sqlite'
// import Database from 'bun:sqlite'
// import { drizzle } from 'drizzle-orm/bun-sqlite'

// const sqlite = new Database('spotify.db')

// export const db = drizzle(sqlite, {
// 	schema,
// })
