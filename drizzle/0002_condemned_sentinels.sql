ALTER TABLE `ngos` RENAME COLUMN "services" TO "rating";--> statement-breakpoint
ALTER TABLE `pets` RENAME COLUMN "medical_history" TO "size";--> statement-breakpoint
ALTER TABLE `whatsapp_messages` RENAME COLUMN "message" TO "receiver_name";--> statement-breakpoint
ALTER TABLE `whatsapp_messages` RENAME COLUMN "is_read" TO "read";--> statement-breakpoint
CREATE TABLE `adoption_applications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`animal_id` integer NOT NULL,
	`applicant_name` text NOT NULL,
	`applicant_email` text NOT NULL,
	`applicant_phone` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`message` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`animal_id`) REFERENCES `animals`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `adoption_applications_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`pet_id` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`application_date` integer NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `app_users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `adoption_guides_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`content` text NOT NULL,
	`steps` text,
	`requirements` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `animals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ngo_id` text,
	`name` text NOT NULL,
	`species` text NOT NULL,
	`breed` text NOT NULL,
	`age` text NOT NULL,
	`size` text NOT NULL,
	`health_status` text NOT NULL,
	`adoption_status` text DEFAULT 'available' NOT NULL,
	`description` text,
	`image_url` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`ngo_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `app_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`phone` text,
	`role` text DEFAULT 'user' NOT NULL,
	`avatar_url` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `app_users_email_unique` ON `app_users` (`email`);--> statement-breakpoint
CREATE TABLE `email_notifications_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`recipient_email` text NOT NULL,
	`subject` text NOT NULL,
	`message` text NOT NULL,
	`notification_type` text NOT NULL,
	`sent_at` integer,
	`status` text DEFAULT 'pending' NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `app_users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `ngo_reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ngo_id` integer NOT NULL,
	`user_id` integer,
	`rating` integer NOT NULL,
	`title` text,
	`body` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`ngo_id`) REFERENCES `ngos`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `app_users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `notification_settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`email_updates` integer DEFAULT true NOT NULL,
	`push_notifications` integer DEFAULT true NOT NULL,
	`sms_alerts` integer DEFAULT false NOT NULL,
	`adoption_matches` integer DEFAULT true NOT NULL,
	`rescue_updates` integer DEFAULT true NOT NULL,
	`newsletter` integer DEFAULT false NOT NULL,
	`marketing_emails` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `partnerships` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ngo_id` integer,
	`title` text NOT NULL,
	`description` text,
	`program_type` text,
	`geographic_focus` text,
	`beneficiaries` text,
	`funding_sources` text,
	`start_date` integer,
	`end_date` integer,
	`contact_name` text,
	`contact_email` text,
	`contact_phone` text,
	`website` text,
	`status` text DEFAULT 'active',
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`ngo_id`) REFERENCES `ngos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `rescue_reports` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`animal_type` text NOT NULL,
	`description` text NOT NULL,
	`location` text NOT NULL,
	`urgency` text NOT NULL,
	`contact_info` text NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`assigned_to` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `rescue_reports_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`animal_type` text NOT NULL,
	`location` text NOT NULL,
	`latitude` real,
	`longitude` real,
	`description` text NOT NULL,
	`urgency` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`image_url` text,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`assigned_ngo_id` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `app_users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`assigned_ngo_id`) REFERENCES `ngos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `sms_notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`phone_number` text NOT NULL,
	`message` text NOT NULL,
	`notification_type` text NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`sent_at` integer,
	`user_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `team_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ngo_id` text NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`specialization` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`ngo_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `team_members_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`specialty` text,
	`bio` text,
	`image_url` text,
	`phone` text,
	`email` text NOT NULL,
	`experience_years` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `whatsapp_messages_app` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sender_id` integer,
	`receiver_id` integer,
	`message` text NOT NULL,
	`phone_number` text,
	`sender_phone` text,
	`receiver_phone` text,
	`timestamp` integer NOT NULL,
	`read` integer DEFAULT false NOT NULL,
	`message_type` text DEFAULT 'text' NOT NULL,
	FOREIGN KEY (`sender_id`) REFERENCES `app_users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`receiver_id`) REFERENCES `app_users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `whatsapp_messages_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`phone_number` text NOT NULL,
	`message` text NOT NULL,
	`direction` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
DROP INDEX "app_users_email_unique";--> statement-breakpoint
DROP INDEX "session_token_unique";--> statement-breakpoint
DROP INDEX "user_email_unique";--> statement-breakpoint
ALTER TABLE `ngos` ALTER COLUMN "city" TO "city" text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
ALTER TABLE `ngos` ALTER COLUMN "rating" TO "rating" real;--> statement-breakpoint
ALTER TABLE `ngos` ALTER COLUMN "rating" TO "rating" real DEFAULT 0;--> statement-breakpoint
ALTER TABLE `ngos` ADD `state` text NOT NULL;--> statement-breakpoint
ALTER TABLE `ngos` ADD `working_hours` text;--> statement-breakpoint
ALTER TABLE `ngos` ADD `specialization` text;--> statement-breakpoint
ALTER TABLE `ngos` ADD `services_offered` text;--> statement-breakpoint
ALTER TABLE `ngos` ADD `latitude` real;--> statement-breakpoint
ALTER TABLE `ngos` ADD `longitude` real;--> statement-breakpoint
ALTER TABLE `ngos` ADD `verified` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `ngos` ADD `updated_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `pets` ALTER COLUMN "age" TO "age" integer;--> statement-breakpoint
ALTER TABLE `pets` ADD `color` text;--> statement-breakpoint
ALTER TABLE `pets` ADD `health_status` text;--> statement-breakpoint
ALTER TABLE `pets` ADD `neutered` integer DEFAULT false;--> statement-breakpoint
ALTER TABLE `pets` ADD `ngo_id` integer REFERENCES ngos(id);--> statement-breakpoint
ALTER TABLE `pets` ADD `images` text;--> statement-breakpoint
ALTER TABLE `pets` ADD `special_needs` text;--> statement-breakpoint
ALTER TABLE `pets` ADD `updated_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `whatsapp_messages` ALTER COLUMN "receiver_name" TO "receiver_name" text;--> statement-breakpoint
ALTER TABLE `whatsapp_messages` ADD `sender_name` text;--> statement-breakpoint
ALTER TABLE `whatsapp_messages` ADD `message_text` text NOT NULL;--> statement-breakpoint
ALTER TABLE `whatsapp_messages` ADD `chat_room_id` text NOT NULL;--> statement-breakpoint
ALTER TABLE `whatsapp_messages` ADD `message_type` text DEFAULT 'text' NOT NULL;--> statement-breakpoint
ALTER TABLE `whatsapp_messages` ADD `created_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `adoption_guides` ALTER COLUMN "order_index" TO "order_index" integer;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `shelter_id` integer REFERENCES animal_shelters(id);--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `ngo_id` integer REFERENCES ngos(id);--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `pet_species` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `requirements` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `procedures` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `documents_needed` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `fees` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `timeline` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `species` text;--> statement-breakpoint
ALTER TABLE `adoption_guides` ADD `updated_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `animal_shelters` ALTER COLUMN "city" TO "city" text NOT NULL;--> statement-breakpoint
ALTER TABLE `animal_shelters` ALTER COLUMN "capacity" TO "capacity" integer NOT NULL;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `description` text;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `state` text NOT NULL;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `facilities` text;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `latitude` real;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `longitude` real;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `verified` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `rating` real DEFAULT 0;--> statement-breakpoint
ALTER TABLE `animal_shelters` ADD `updated_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `animal_shelters` DROP COLUMN `services`;--> statement-breakpoint
ALTER TABLE `email_notifications` ADD `notification_type` text NOT NULL;--> statement-breakpoint
ALTER TABLE `email_notifications` ADD `sent` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `email_notifications` ADD `user_id` text REFERENCES user(id);--> statement-breakpoint
ALTER TABLE `email_notifications` DROP COLUMN `status`;