CREATE TABLE `integration_keys` (
	`id` integer PRIMARY KEY NOT NULL,
	`digest` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `vs_weeks` (
	`week_start` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`scores` text NOT NULL
);
