/*
  Warnings:

  - Added the required column `updatedAt` to the `Threads` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Threads` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Threads` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `deletedAt` DATETIME(3) NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    ADD COLUMN `userId` VARCHAR(191) NOT NULL,
    ALTER COLUMN `lastMessage` DROP DEFAULT;
