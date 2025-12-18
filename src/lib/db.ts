import { drizzle } from 'drizzle-orm/neon-serverless'

const connectionString = process.env?.DATABASE_URL

if (!connectionString) {
	throw new Error('DATABASE_URL is not set in environment variables.')
}

// export const sql = neon(connectionString)

export const db = drizzle(connectionString)
