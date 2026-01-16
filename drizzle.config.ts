import { defineConfig } from 'drizzle-kit'
export default defineConfig({
	out: './drizzle',
	dialect: 'postgresql',
	schema: './src/drizzle/schema.ts',
	dbCredentials: {
		url: process.env.DATABASE_URL!,
	},
})

// export default defineConfig({
// 	out: './drizzle',
// 	dialect: 'sqlite',
// 	schema: './src/drizzle/schema.sqlite.ts',
// 	dbCredentials: {
// 		url: 'file:./spotify.db',
// 	},
// })
