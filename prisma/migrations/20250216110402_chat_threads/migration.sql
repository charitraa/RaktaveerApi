-- CreateTable
CREATE TABLE `Threads` (
    `threadId` VARCHAR(191) NOT NULL,
    `threadName` VARCHAR(191) NOT NULL,
    `lastMessage` VARCHAR(191) NOT NULL DEFAULT 'You are now connected in chat...',
    `iconUrl` VARCHAR(191) NULL,
    `lastMessageType` ENUM('Sent', 'Received', 'Info') NOT NULL DEFAULT 'Info',

    PRIMARY KEY (`threadId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
