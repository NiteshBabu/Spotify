import { sql } from 'drizzle-orm'
import {
	index,
	integer,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uniqueIndex,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
	id: text('id').primaryKey(),
	email: text('email').notNull(),
	username: text('username'),
	image: text('image'),
	createdAt: timestamp('created_at', { withTimezone: true })
		.defaultNow()
		.notNull(),
})

export const playlists = pgTable(
	'playlists',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		parentId: text('parent_id'),
		name: text('name').notNull().default('Playlist'),
		image: text('image'),
		description: text('description'),
		type: text('type').notNull().default('playlist'),
		isLiked: integer('is_liked').notNull().default(0),
		source: text('source').notNull().default('local'),
		position: integer('position').notNull().default(0),
		trackCount: integer('track_count').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex('unique_liked_playlist_per_user')
			.on(table.userId)
			.where(sql`${table.isLiked} = 1`),
		index('playlists_user_parent_idx').on(table.userId, table.parentId),
	]
)

export const playlistTracks = pgTable(
	'playlist_tracks',
	{
		playlistId: text('playlist_id')
			.notNull()
			.references(() => playlists.id, { onDelete: 'cascade' }),

		trackId: text('track_id').notNull(),

		createdAt: timestamp('added_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		primaryKey({
			columns: [table.playlistId, table.trackId],
		}),
	]
)

export const recentlyPlayed = pgTable(
	'recently_played',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		trackId: text('track_id').notNull(),

		trackSnapshot: jsonb('track_snapshot').notNull(),

		playedAt: timestamp('played_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		primaryKey({
			columns: [table.userId, table.trackId],
		}),
	]
)

export const followedArtists = pgTable(
	'followed_artists',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		artistId: text('artist_id').notNull(),

		followedAt: timestamp('followed_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		primaryKey({
			columns: [table.userId, table.artistId],
		}),
	]
)



export const pinnedPlaylists = pgTable(
	'pinned_playlists',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		playlistId: text('playlist_id')
			.notNull()
			.references(() => playlists.id, { onDelete: 'cascade' }),

		position: integer('position').notNull(),

		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		primaryKey({
			columns: [table.userId, table.playlistId],
		}),
		index('pinned_playlists_user_order_idx').on(table.userId, table.position),
	]
)


export const curatedItems = pgTable(
	'curated_items',
	{
		id: text('id').notNull(),
		position: integer('position').notNull().default(0),
		snapshot: jsonb('snapshot').notNull(),
		last_synced: timestamp('last_synced', { withTimezone: true }).notNull().defaultNow()
	}
)

export const albums = pgTable(
	'albums',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		albumId: text('album_id').notNull(),

		savedAt: timestamp('saved_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		primaryKey({
			columns: [table.userId, table.albumId],
		}),
	]
)