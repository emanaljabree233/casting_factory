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
CREATE TABLE `customers` (
	`id` varchar(36) NOT NULL,
	`customer_code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`phone` varchar(20),
	`email` varchar(255),
	`address` text,
	`city` varchar(100),
	`country` varchar(100),
	`tax_id` varchar(50),
	`notes` text,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`),
	CONSTRAINT `customers_customer_code_unique` UNIQUE(`customer_code`)
);
--> statement-breakpoint
CREATE TABLE `expense_categories` (
	`id` varchar(36) NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`is_active` boolean DEFAULT true,
	CONSTRAINT `expense_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `expense_categories_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` varchar(36) NOT NULL,
	`expense_code` varchar(50) NOT NULL,
	`category_id` varchar(36) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`expense_date` date NOT NULL,
	`description` text,
	`payment_method` varchar(50) DEFAULT 'CASH',
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`),
	CONSTRAINT `expenses_expense_code_unique` UNIQUE(`expense_code`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` varchar(36) NOT NULL,
	`invoice_number` varchar(50) NOT NULL,
	`sale_id` varchar(36) NOT NULL,
	`invoice_date` date NOT NULL,
	`due_date` date,
	`subtotal` decimal(12,2) NOT NULL,
	`tax_rate` decimal(5,2) DEFAULT '0',
	`tax_amount` decimal(12,2) DEFAULT '0',
	`total_amount` decimal(12,2) NOT NULL,
	`payment_status` enum('UNPAID','PARTIAL','PAID') DEFAULT 'UNPAID',
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`),
	CONSTRAINT `invoices_invoice_number_unique` UNIQUE(`invoice_number`)
);
--> statement-breakpoint
CREATE TABLE `material_movements` (
	`id` varchar(36) NOT NULL,
	`material_id` varchar(36) NOT NULL,
	`movement_type` enum('IN','OUT') NOT NULL,
	`quantity` decimal(12,2) NOT NULL,
	`unit_price` decimal(10,2) DEFAULT '0',
	`total_cost` decimal(12,2) DEFAULT '0',
	`reference_type` varchar(50) NOT NULL,
	`reference_id` varchar(36),
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `material_movements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `material_stock_history` (
	`id` varchar(36) NOT NULL,
	`material_id` varchar(36) NOT NULL,
	`quantity_at_date` decimal(12,2) NOT NULL,
	`date` date NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `material_stock_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mixture_components` (
	`id` varchar(36) NOT NULL,
	`mixture_id` varchar(36) NOT NULL,
	`material_id` varchar(36) NOT NULL,
	`quantity_required` decimal(12,2) NOT NULL,
	`unit_cost` decimal(10,2) DEFAULT '0',
	`total_cost` decimal(12,2) DEFAULT '0',
	`notes` text,
	CONSTRAINT `mixture_components_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mixtures` (
	`id` varchar(36) NOT NULL,
	`mixture_code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`mixture_type` enum('READY_MADE','CUSTOM_ORDER') DEFAULT 'CUSTOM_ORDER',
	`customer_id` varchar(36),
	`production_date` date NOT NULL,
	`output_quantity` decimal(12,2) NOT NULL,
	`output_unit` varchar(50) NOT NULL,
	`total_input_cost` decimal(12,2) DEFAULT '0',
	`profit_margin_percent` decimal(5,2) DEFAULT '0',
	`sale_price` decimal(12,2) DEFAULT '0',
	`status` enum('PLANNED','EXECUTED','SOLD','CANCELLED') DEFAULT 'PLANNED',
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mixtures_id` PRIMARY KEY(`id`),
	CONSTRAINT `mixtures_mixture_code_unique` UNIQUE(`mixture_code`)
);
--> statement-breakpoint
CREATE TABLE `raw_materials` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`unit` varchar(50) NOT NULL,
	`current_quantity` decimal(12,2) DEFAULT '0',
	`unit_price` decimal(10,2) DEFAULT '0',
	`weighted_avg_cost` decimal(10,2) DEFAULT '0',
	`minimum_threshold` decimal(12,2) DEFAULT '0',
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `raw_materials_id` PRIMARY KEY(`id`),
	CONSTRAINT `raw_materials_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `sale_items` (
	`id` varchar(36) NOT NULL,
	`sale_id` varchar(36) NOT NULL,
	`mixture_id` varchar(36) NOT NULL,
	`quantity` decimal(12,2) NOT NULL,
	`unit_price` decimal(10,2) NOT NULL,
	`total_price` decimal(12,2) DEFAULT '0',
	`notes` text,
	CONSTRAINT `sale_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sales` (
	`id` varchar(36) NOT NULL,
	`sale_code` varchar(50) NOT NULL,
	`customer_id` varchar(36) NOT NULL,
	`sale_date` date NOT NULL,
	`total_cost` decimal(12,2) DEFAULT '0',
	`total_price` decimal(12,2) DEFAULT '0',
	`tax_amount` decimal(12,2) DEFAULT '0',
	`final_total` decimal(12,2) DEFAULT '0',
	`status` enum('PENDING','COMPLETED','CANCELLED') DEFAULT 'PENDING',
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sales_id` PRIMARY KEY(`id`),
	CONSTRAINT `sales_sale_code_unique` UNIQUE(`sale_code`)
);
--> statement-breakpoint
CREATE TABLE `system_settings` (
	`id` varchar(36) NOT NULL,
	`setting_key` varchar(100) NOT NULL,
	`setting_value` text,
	`description` text,
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `system_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `system_settings_setting_key_unique` UNIQUE(`setting_key`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
