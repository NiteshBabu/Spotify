ALTER TABLE "playlists" DROP CONSTRAINT "playlists_parent_id_playlists_id_fk";
--> statement-breakpoint
ALTER TABLE "playlists" DROP COLUMN "parent_id";