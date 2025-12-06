CREATE TABLE `audit_logs` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`action` varchar(50) NOT NULL,
	`table_name` varchar(100) NOT NULL,
	`record_id` varchar(36) NOT NULL,
	`old_data` text,
	`new_data` text,
	`description` text,
	`ip_address` varchar(45),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `mixtures` MODIFY COLUMN `status` enum('PLANNED','EXECUTED','SOLD','CANCELLED') DEFAULT 'PLANNED';--> statement-breakpoint
ALTER TABLE `mixtures` ADD `mixture_type` enum('READY_MADE','CUSTOM_ORDER') DEFAULT 'CUSTOM_ORDER';--> statement-breakpoint
ALTER TABLE `mixtures` ADD `customer_id` varchar(36);--> statement-breakpoint
ALTER TABLE `mixtures` ADD `sale_price` decimal(12,2) DEFAULT '0';