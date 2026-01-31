import { sql } from 'drizzle-orm'
import {
	AnySQLiteColumn,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
	id: text('id').primaryKey(), // clerk userId
	email: text('email').notNull(),
	username: text('username'),
	image: text('image'),
	createdAt: integer('created_at', { mode: 'timestamp_ms' }).defaultNow(),
})

export const playlists = sqliteTable(
	'playlists',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		name: text('name').notNull().default('Playlist'),
		image: text('image'),
		description: text('description'),
		type: text('type').notNull().default('playlist'),
		isLiked: integer('isLiked').notNull().default(0),
		source: text('source').notNull().default('local'),
		parentId: text('parent')
			.references((): AnySQLiteColumn => playlists.id, { onDelete: 'cascade' })
			.notNull()
			.default('root'),
		position: integer('position').notNull().default(0),
		trackCount: integer('trackCount').notNull().default(0),
		createdAt: integer('created_at', { mode: 'timestamp_ms' })
			.notNull()
			.defaultNow(),
		updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
			.notNull()
			.defaultNow(),
	},
	(table) => ({
		uniqueLikedPlaylistPerUser: uniqueIndex('unique_liked_playlist_per_user')
			.on(table.userId)
			.where(sql`${table.isLiked} = 1`),
	})
)

export const playlistTracks = sqliteTable(
	'playlist_tracks',
	{
		playlistId: text('playlist_id')
			.notNull()
			.references(() => playlists.id, { onDelete: 'cascade' }),
		trackId: text('track_id').notNull(),
		createdAt: integer('added_at', { mode: 'timestamp_ms' })
			.notNull()
			.defaultNow(),
	},
	(table) => ({
		pk: primaryKey({ columns: [table.playlistId, table.trackId] }),
	})
)

export const recentlyPlayed = sqliteTable(
	'recently_played',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		trackId: text('track_id').notNull(),
		trackSnapshot: text('track_snapshot', { mode: 'json' }).notNull(),
		playedAt: integer('played_at', { mode: 'timestamp_ms' })
			.notNull()
			.defaultNow(),
	},
	(table) => ({
		pk: primaryKey({ columns: [table.userId, table.trackId] }),
	})
)

export const followedArtists = sqliteTable(
	'followed_artists',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		artistId: text('artist_id').notNull(),
		followedAt: integer('followed_at', { mode: 'timestamp_ms' })
			.notNull()
			.defaultNow(),
	},
	(table) => ({
		pk: primaryKey({ columns: [table.userId, table.artistId] }),
	})
)

export const pinnedPlaylists = sqliteTable(
	'pinned_playlists',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		playlistId: text('playlist_id')
			.notNull()
			.references(() => playlists.id, { onDelete: 'cascade' }),
		position: integer('position').notNull(),
		createdAt: integer('created_at', { mode: 'timestamp_ms' })
			.notNull()
			.defaultNow(),
	},
	(table) => ({
		pk: primaryKey(table.userId, table.playlistId),
		userOrderIdx: index('pinned_playlists_user_order_idx').on(
			table.userId,
			table.position
		),
	})
)

export const curatedItems = sqliteTable(
	'curated_items',
	{
		id: text('id').notNull(),
		position: integer('position').notNull().default(0),
		snapshot: text('snapshot', { mode: 'json' }).notNull(),
		last_synced: integer('last_synced', { mode: 'timestamp_ms' }).notNull().defaultNow()
	},

)