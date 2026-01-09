import {
	pgTableCreator,
	primaryKey,
	text,
	timestamp,
} from 'drizzle-orm/pg-core'

export const pgTable = pgTableCreator((name) => `spotify.${name}`)

export const users = pgTable('users', {
	id: text('id').primaryKey(),
	username: text('username').notNull(),
	email: text('email').notNull(),
	createdAt: timestamp('created_at').defaultNow(),
})

export const playlists = pgTable('playlists', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id),
	name: text('name').notNull(),
	image: text('image'),
	description: text('description'),
	type: text('type').notNull().default('playlist'),
	createdAt: timestamp('created_at').defaultNow(),
	updatedAt: timestamp('updated_at').defaultNow(),
})

export const playlistTracks = pgTable(
	'playlist_tracks',
	{
		playlistId: text('playlist_id')
			.notNull()
			.references(() => playlists.id),
		trackId: text('track_id').notNull(),
		addedAt: timestamp('added_at').defaultNow(),
	},
	(table) => [
		primaryKey({
			columns: [table.playlistId, table.trackId],
		}),
	]
)

export const likedTracks = pgTable(
	'liked_tracks',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id),
		trackId: text('track_id').notNull(),
		likedAt: timestamp('liked_at').defaultNow(),
	},
	(table) => [primaryKey({ columns: [table.userId, table.trackId] })]
)

export const recentlyPlayed = pgTable('recently_played', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id),
	trackId: text('track_id').notNull(),
	playedAt: timestamp('played_at').defaultNow(),
})

export const followedArtists = pgTable(
	'followed_artists',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id),
		artistId: text('artist_id').notNull(),
		followedAt: timestamp('followed_at').defaultNow(),
	},
	(table) => [
		primaryKey({
			columns: [table.userId, table.artistId],
		}),
	]
)
