CREATE TABLE `curated_items` (
	`id` text NOT NULL,
	`snapshot` text NOT NULL,
	`last_synced` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL
);
