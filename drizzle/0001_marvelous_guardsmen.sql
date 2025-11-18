CREATE TABLE `adoption_guides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`category` text NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `animal_shelters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`address` text NOT NULL,
	`city` text DEFAULT 'New Delhi' NOT NULL,
	`capacity` integer,
	`current_animals` integer DEFAULT 0 NOT NULL,
	`services` text,
	`operating_hours` text,
	`website` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `email_notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipient_email` text NOT NULL,
	`subject` text NOT NULL,
	`message` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`sent_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ngos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`address` text NOT NULL,
	`city` text DEFAULT 'New Delhi' NOT NULL,
	`description` text,
	`services` text,
	`operating_hours` text,
	`website` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`species` text NOT NULL,
	`breed` text,
	`age` text,
	`gender` text,
	`description` text,
	`medical_history` text,
	`vaccination_status` text,
	`adoption_status` text DEFAULT 'available' NOT NULL,
	`shelter_id` integer,
	`image_url` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`shelter_id`) REFERENCES `animal_shelters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `whatsapp_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sender_phone` text NOT NULL,
	`receiver_phone` text NOT NULL,
	`message` text NOT NULL,
	`timestamp` integer NOT NULL,
	`is_read` integer DEFAULT false NOT NULL,
	`user_id` text,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
