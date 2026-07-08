-- CreateTable
CREATE TABLE `roles` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `canManageUsers` BOOLEAN NOT NULL DEFAULT false,
    `canManageRequests` BOOLEAN NOT NULL DEFAULT false,
    `canAssignTasks` BOOLEAN NOT NULL DEFAULT false,
    `canOptimizeRoutes` BOOLEAN NOT NULL DEFAULT false,
    `canViewAllRequests` BOOLEAN NOT NULL DEFAULT false,
    `canViewAnalytics` BOOLEAN NOT NULL DEFAULT false,
    `canManageTrucks` BOOLEAN NOT NULL DEFAULT false,
    `canViewReports` BOOLEAN NOT NULL DEFAULT false,
    `canManageFeedback` BOOLEAN NOT NULL DEFAULT false,
    `canViewIncidents` BOOLEAN NOT NULL DEFAULT false,
    `canSendNotifications` BOOLEAN NOT NULL DEFAULT false,
    `canManageRoles` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_roles` (
    `userId` BIGINT NOT NULL,
    `roleId` BIGINT NOT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`userId`, `roleId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `fullName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `accountType` ENUM('individual', 'business', 'institution') NOT NULL,
    `languagePref` ENUM('en', 'am') NOT NULL DEFAULT 'en',
    `isVerified` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastLogin` DATETIME(3) NULL,
    `profileCompleted` BOOLEAN NOT NULL DEFAULT false,
    `createdBy` BIGINT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    UNIQUE INDEX `users_phone_key`(`phone`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_profiles` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `userId` BIGINT NOT NULL,
    `addressLine` VARCHAR(191) NOT NULL,
    `subCity` VARCHAR(191) NOT NULL,
    `latitude` DECIMAL(10, 8) NULL,
    `longitude` DECIMAL(11, 8) NULL,
    `orgName` VARCHAR(191) NULL,
    `wasteGenerationEstimateKg` DECIMAL(8, 2) NULL,
    `notifSms` BOOLEAN NOT NULL DEFAULT true,
    `notifEmail` BOOLEAN NOT NULL DEFAULT true,
    `notifPush` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `user_profiles_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `otp_tokens` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `userId` BIGINT NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `purpose` ENUM('verify', 'reset') NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `used` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pickup_requests` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `userId` BIGINT NOT NULL,
    `wasteTypeId` BIGINT NOT NULL,
    `status` ENUM('pending', 'approved', 'rejected', 'assigned', 'en_route', 'collected', 'cancelled') NOT NULL DEFAULT 'pending',
    `priority` ENUM('normal', 'urgent', 'emergency') NOT NULL DEFAULT 'normal',
    `quantityKg` DECIMAL(8, 2) NULL,
    `pickupLat` DECIMAL(10, 8) NOT NULL,
    `pickupLng` DECIMAL(11, 8) NOT NULL,
    `pickupAddress` VARCHAR(191) NOT NULL,
    `preferredDate` DATETIME(3) NOT NULL,
    `preferredTimeSlot` ENUM('morning', 'afternoon', 'evening') NULL,
    `isRecurring` BOOLEAN NOT NULL DEFAULT false,
    `recurrencePattern` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `photoUrl` VARCHAR(191) NULL,
    `rejectionReason` VARCHAR(191) NULL,
    `approvedBy` BIGINT NULL,
    `assignedAt` DATETIME(3) NULL,
    `estimatedArrival` DATETIME(3) NULL,
    `actualCollectionDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `waste_types` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `requiresSpecialHandling` BOOLEAN NOT NULL DEFAULT false,
    `description` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `waste_types_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `trucks` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `plateNumber` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NULL,
    `capacityKg` DECIMAL(8, 2) NOT NULL,
    `status` ENUM('idle', 'assigned', 'en_route', 'maintenance') NOT NULL DEFAULT 'idle',
    `currentLat` DECIMAL(10, 8) NULL,
    `currentLng` DECIMAL(11, 8) NULL,
    `lastGpsUpdate` DATETIME(3) NULL,
    `assignedDriverId` BIGINT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `maintenanceStatus` ENUM('good', 'needs_service', 'under_maintenance') NOT NULL DEFAULT 'good',
    `lastServiceDate` DATETIME(3) NULL,
    `nextMaintenance` DATETIME(3) NULL,
    `fuelLogLiters` DECIMAL(8, 2) NULL DEFAULT 0,

    UNIQUE INDEX `trucks_plateNumber_key`(`plateNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tasks` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `requestId` BIGINT NOT NULL,
    `driverId` BIGINT NOT NULL,
    `truckId` BIGINT NOT NULL,
    `routeId` BIGINT NULL,
    `routeOrder` INTEGER NULL,
    `status` ENUM('pending', 'started', 'en_route', 'collected', 'skipped', 'failed') NOT NULL DEFAULT 'pending',
    `skipReason` VARCHAR(191) NULL,
    `actualDistanceKm` DECIMAL(6, 2) NULL,
    `fuelUsedLiters` DECIMAL(6, 2) NULL,
    `startedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `routes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `adminId` BIGINT NOT NULL,
    `name` VARCHAR(191) NULL,
    `routeDate` DATETIME(3) NOT NULL,
    `status` ENUM('draft', 'active', 'completed', 'cancelled') NOT NULL DEFAULT 'draft',
    `totalDistanceKm` DECIMAL(8, 2) NULL,
    `estimatedDurationMin` INTEGER NULL,
    `totalWasteKg` DECIMAL(10, 2) NULL,
    `optimizedAt` DATETIME(3) NULL,
    `metadata` JSON NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `userId` BIGINT NOT NULL,
    `type` ENUM('status_update', 'reminder', 'alert', 'announcement') NOT NULL,
    `channel` ENUM('push', 'sms', 'email', 'in_app') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `body` VARCHAR(191) NOT NULL,
    `referenceId` BIGINT NULL,
    `referenceType` VARCHAR(191) NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `sentAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `deliveryStatus` ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `feedback` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `requestId` BIGINT NOT NULL,
    `userId` BIGINT NOT NULL,
    `rating` TINYINT NOT NULL,
    `comment` VARCHAR(191) NULL,
    `issueType` VARCHAR(191) NULL,
    `isResolved` BOOLEAN NOT NULL DEFAULT false,
    `resolvedBy` BIGINT NULL,
    `resolvedAt` DATETIME(3) NULL,

    UNIQUE INDEX `feedback_requestId_key`(`requestId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `incidents` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `reportedBy` BIGINT NOT NULL,
    `taskId` BIGINT NULL,
    `type` ENUM('breakdown', 'inaccessible', 'hazardous', 'illegal_dump', 'other') NOT NULL,
    `severity` ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
    `description` VARCHAR(191) NOT NULL,
    `photoUrl` VARCHAR(191) NULL,
    `lat` DECIMAL(10, 8) NULL,
    `lng` DECIMAL(11, 8) NULL,
    `isResolved` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `actorId` BIGINT NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `targetType` VARCHAR(191) NOT NULL,
    `targetId` BIGINT NULL,
    `details` JSON NULL,
    `ipAddress` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `request_attachments` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `requestId` BIGINT NOT NULL,
    `fileUrl` VARCHAR(191) NOT NULL,
    `fileType` ENUM('photo', 'document', 'note') NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_profiles` ADD CONSTRAINT `user_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `otp_tokens` ADD CONSTRAINT `otp_tokens_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pickup_requests` ADD CONSTRAINT `pickup_requests_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pickup_requests` ADD CONSTRAINT `pickup_requests_wasteTypeId_fkey` FOREIGN KEY (`wasteTypeId`) REFERENCES `waste_types`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pickup_requests` ADD CONSTRAINT `pickup_requests_approvedBy_fkey` FOREIGN KEY (`approvedBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `trucks` ADD CONSTRAINT `trucks_assignedDriverId_fkey` FOREIGN KEY (`assignedDriverId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `pickup_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_driverId_fkey` FOREIGN KEY (`driverId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_truckId_fkey` FOREIGN KEY (`truckId`) REFERENCES `trucks`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_routeId_fkey` FOREIGN KEY (`routeId`) REFERENCES `routes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `routes` ADD CONSTRAINT `routes_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `feedback` ADD CONSTRAINT `feedback_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `pickup_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `feedback` ADD CONSTRAINT `feedback_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `incidents` ADD CONSTRAINT `incidents_reportedBy_fkey` FOREIGN KEY (`reportedBy`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `incidents` ADD CONSTRAINT `incidents_taskId_fkey` FOREIGN KEY (`taskId`) REFERENCES `tasks`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `request_attachments` ADD CONSTRAINT `request_attachments_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `pickup_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
