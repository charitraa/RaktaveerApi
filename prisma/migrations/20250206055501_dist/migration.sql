-- CreateTable
CREATE TABLE `Users` (
    `userId` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `latitude` VARCHAR(191) NULL,
    `longitude` VARCHAR(191) NULL,
    `iconUrl` VARCHAR(191) NULL,
    `contact` VARCHAR(191) NULL,
    `gender` ENUM('Male', 'Female', 'Others') NULL,
    `dob` DATETIME(3) NULL,
    `bloodGroup` ENUM('AP', 'AN', 'BP', 'BN', 'OP', 'ON', 'ABP', 'ABN', 'Unknown') NULL,
    `profileCompletion` DOUBLE NULL DEFAULT 0,
    `email` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `userRole` INTEGER NULL DEFAULT 1,
    `status` ENUM('Active', 'Blocked') NOT NULL DEFAULT 'Active',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Users_email_key`(`email`),
    UNIQUE INDEX `Users_username_key`(`username`),
    INDEX `Users_fullName_idx`(`fullName`),
    INDEX `Users_email_idx`(`email`),
    PRIMARY KEY (`userId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Profiles` (
    `profileId` VARCHAR(191) NOT NULL,
    `highBP` BOOLEAN NULL,
    `lowBP` BOOLEAN NULL,
    `diabetes` BOOLEAN NULL,
    `kidneyDisease` BOOLEAN NULL,
    `surgery` BOOLEAN NULL,
    `jaundice` BOOLEAN NULL,
    `intoxication` BOOLEAN NULL,
    `veneralDisease` BOOLEAN NULL,
    `typhoid` BOOLEAN NULL,
    `tuberculosis` BOOLEAN NULL,
    `hiv` BOOLEAN NULL,
    `pregnancy` BOOLEAN NULL,
    `heartDisease` BOOLEAN NULL,
    `lungsDisease` BOOLEAN NULL,
    `tattoo` BOOLEAN NULL,
    `recentlyVaccinated` BOOLEAN NULL,
    `breastFeeding` BOOLEAN NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Profiles_userId_key`(`userId`),
    PRIMARY KEY (`profileId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BloodRequests` (
    `bloodRequestId` VARCHAR(191) NOT NULL,
    `patientName` VARCHAR(191) NOT NULL,
    `sex` ENUM('Male', 'Female', 'Others') NOT NULL,
    `age` INTEGER NULL,
    `ward` VARCHAR(191) NULL,
    `bedNo` VARCHAR(191) NULL,
    `department` VARCHAR(191) NULL,
    `bloodGroup` ENUM('AP', 'AN', 'BP', 'BN', 'OP', 'ON', 'ABP', 'ABN', 'Unknown') NOT NULL,
    `urgency` ENUM('Desperate', 'Urgent', 'NotUrgent', 'Reserve') NOT NULL,
    `amountMl` DOUBLE NOT NULL,
    `bloodType` ENUM('WholeBlood', 'PackedCells', 'FreshBlood', 'Other') NULL,
    `requiredDate` DATETIME(3) NOT NULL,
    `status` ENUM('Pending', 'Ongoing', 'Closed', 'Expired', 'Rejected') NOT NULL DEFAULT 'Pending',
    `requisitionSlip` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `hospitalId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`bloodRequestId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Acceptors` (
    `acceptorId` VARCHAR(191) NOT NULL,
    `bloodRequestId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `hasDonated` BOOLEAN NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`acceptorId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Transactions` (
    `transactionId` VARCHAR(191) NOT NULL,
    `type` ENUM('Donated', 'Received') NOT NULL,
    `amountMl` DOUBLE NOT NULL,
    `rewardsGained` DOUBLE NOT NULL,
    `transactionDate` DATETIME(3) NOT NULL,
    `bloodRequestId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`transactionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserStats` (
    `userStatId` VARCHAR(191) NOT NULL,
    `donationCount` INTEGER NOT NULL,
    `receivalCount` INTEGER NOT NULL,
    `amountReceivedMl` INTEGER NOT NULL,
    `amountDonatedMl` INTEGER NOT NULL,
    `rewardPoints` DOUBLE NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`userStatId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notifications` (
    `notificationId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `body` VARCHAR(191) NOT NULL,
    `iconUrl` VARCHAR(191) NULL,
    `read` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`notificationId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DonationConfirmations` (
    `donorConfirmationId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `bloodRequestId` VARCHAR(191) NOT NULL,
    `amountMl` INTEGER NOT NULL,
    `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`donorConfirmationId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Chats` (
    `chatId` VARCHAR(191) NOT NULL,
    `sendor` VARCHAR(191) NOT NULL,
    `receiver` VARCHAR(191) NOT NULL,
    `text` VARCHAR(191) NOT NULL,
    `read` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Chats_sendor_idx`(`sendor`),
    INDEX `Chats_receiver_idx`(`receiver`),
    PRIMARY KEY (`chatId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Hospitals` (
    `hospitalId` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `latitude` VARCHAR(191) NULL,
    `longitude` VARCHAR(191) NULL,
    `name` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Hospitals_name_idx`(`name`),
    PRIMARY KEY (`hospitalId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CancellationReasons` (
    `cancellationRequestId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `bloodRequestId` VARCHAR(191) NOT NULL,
    `reason` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`cancellationRequestId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Events` (
    `eventId` VARCHAR(191) NOT NULL,
    `venue` VARCHAR(191) NOT NULL,
    `bannerIcon` VARCHAR(191) NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `latitude` VARCHAR(191) NULL,
    `longitude` VARCHAR(191) NULL,

    PRIMARY KEY (`eventId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Sessions` (
    `sessionId` BIGINT NOT NULL AUTO_INCREMENT,
    `session` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `userRole` INTEGER NOT NULL,
    `userStatus` ENUM('Active', 'Blocked') NOT NULL DEFAULT 'Active',
    `createdAt` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deletedAt` DATETIME(3) NULL,
    `expiresAt` TIMESTAMP(3) NOT NULL,

    UNIQUE INDEX `Sessions_session_key`(`session`),
    PRIMARY KEY (`sessionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Profiles` ADD CONSTRAINT `Profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BloodRequests` ADD CONSTRAINT `BloodRequests_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BloodRequests` ADD CONSTRAINT `BloodRequests_hospitalId_fkey` FOREIGN KEY (`hospitalId`) REFERENCES `Hospitals`(`hospitalId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Acceptors` ADD CONSTRAINT `Acceptors_bloodRequestId_fkey` FOREIGN KEY (`bloodRequestId`) REFERENCES `BloodRequests`(`bloodRequestId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Acceptors` ADD CONSTRAINT `Acceptors_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transactions` ADD CONSTRAINT `Transactions_bloodRequestId_fkey` FOREIGN KEY (`bloodRequestId`) REFERENCES `BloodRequests`(`bloodRequestId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transactions` ADD CONSTRAINT `Transactions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserStats` ADD CONSTRAINT `UserStats_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notifications` ADD CONSTRAINT `Notifications_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DonationConfirmations` ADD CONSTRAINT `DonationConfirmations_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DonationConfirmations` ADD CONSTRAINT `DonationConfirmations_bloodRequestId_fkey` FOREIGN KEY (`bloodRequestId`) REFERENCES `BloodRequests`(`bloodRequestId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CancellationReasons` ADD CONSTRAINT `CancellationReasons_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CancellationReasons` ADD CONSTRAINT `CancellationReasons_bloodRequestId_fkey` FOREIGN KEY (`bloodRequestId`) REFERENCES `BloodRequests`(`bloodRequestId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Sessions` ADD CONSTRAINT `Sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `Users`(`userId`) ON DELETE RESTRICT ON UPDATE CASCADE;
