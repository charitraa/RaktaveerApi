/*
  Warnings:

  - The primary key for the `Threads` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE `Threads` DROP PRIMARY KEY,
    ADD PRIMARY KEY (`userId`, `threadId`);
