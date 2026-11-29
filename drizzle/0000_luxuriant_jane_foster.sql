CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`aksi` varchar(100) NOT NULL,
	`booking_id` int,
	`waktu` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `booking` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`lapangan_id` int NOT NULL,
	`tanggal` date NOT NULL,
	`jam_mulai` time NOT NULL,
	`jam_selesai` time NOT NULL,
	`durasi_jam` int NOT NULL,
	`total_biaya` decimal NOT NULL,
	`status` enum('menunggu_pembayaran','dibayar','selesai','dibatalkan') NOT NULL DEFAULT 'menunggu_pembayaran',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `booking_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jenis_lapangan` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(50) NOT NULL,
	CONSTRAINT `jenis_lapangan_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lapangan` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(100) NOT NULL,
	`jenis_id` int NOT NULL,
	`gambar` varchar(255),
	`alamat` text,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`fasilitas` json,
	`jam_buka` time NOT NULL,
	`jam_tutup` time NOT NULL,
	`jam_mulai_lampu` time NOT NULL,
	`status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
	CONSTRAINT `lapangan_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lapangan_gallery` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lapangan_id` int NOT NULL,
	`url` varchar(255) NOT NULL,
	CONSTRAINT `lapangan_gallery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tarif` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lapangan_id` int NOT NULL,
	`tipe_hari` enum('weekday','weekend') NOT NULL,
	`pakai_lampu` tinyint NOT NULL,
	`harga_per_jam` decimal NOT NULL,
	CONSTRAINT `tarif_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ulasan` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lapangan_id` int NOT NULL,
	`user_id` int NOT NULL,
	`rating` tinyint NOT NULL,
	`komentar` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ulasan_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(100) NOT NULL,
	`username` varchar(50) NOT NULL,
	`password` varchar(255) NOT NULL,
	`role` enum('penyewa','petugas','admin') NOT NULL,
	`no_hp` varchar(15),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
ALTER TABLE `audit_log` ADD CONSTRAINT `audit_log_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audit_log` ADD CONSTRAINT `audit_log_booking_id_booking_id_fk` FOREIGN KEY (`booking_id`) REFERENCES `booking`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking` ADD CONSTRAINT `booking_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking` ADD CONSTRAINT `booking_lapangan_id_lapangan_id_fk` FOREIGN KEY (`lapangan_id`) REFERENCES `lapangan`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lapangan` ADD CONSTRAINT `lapangan_jenis_id_jenis_lapangan_id_fk` FOREIGN KEY (`jenis_id`) REFERENCES `jenis_lapangan`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lapangan_gallery` ADD CONSTRAINT `lapangan_gallery_lapangan_id_lapangan_id_fk` FOREIGN KEY (`lapangan_id`) REFERENCES `lapangan`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tarif` ADD CONSTRAINT `tarif_lapangan_id_lapangan_id_fk` FOREIGN KEY (`lapangan_id`) REFERENCES `lapangan`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ulasan` ADD CONSTRAINT `ulasan_lapangan_id_lapangan_id_fk` FOREIGN KEY (`lapangan_id`) REFERENCES `lapangan`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ulasan` ADD CONSTRAINT `ulasan_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;