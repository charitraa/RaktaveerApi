/*
  Warnings:

  - Made the column `gender` on table `Users` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `Users` MODIFY `gender` ENUM('Male', 'Female', 'Others') NOT NULL DEFAULT 'Male';
