/*
  Warnings:

  - You are about to drop the column `supervisorId` on the `Class` table. All the data in the column will be lost.
  - You are about to drop the column `dueDate` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `isOverdue` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `paid` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `trancheNumber` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `firstInstallmentAmount` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `installmentCount` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `installmentType` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `paymentType` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `totalAmount` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the `_ClassTeachers` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[invoiceNumber]` on the table `Payment` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `sessionId` to the `Class` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sessionId` to the `Expense` table without a default value. This is not possible if the table is not empty.
  - Added the required column `invoiceNumber` to the `Payment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sessionId` to the `Payment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hoursCount` to the `Subject` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- DropForeignKey
ALTER TABLE "Class" DROP CONSTRAINT "Class_supervisorId_fkey";

-- DropForeignKey
ALTER TABLE "_ClassTeachers" DROP CONSTRAINT "_ClassTeachers_A_fkey";

-- DropForeignKey
ALTER TABLE "_ClassTeachers" DROP CONSTRAINT "_ClassTeachers_B_fkey";

-- AlterTable
ALTER TABLE "Class" DROP COLUMN "supervisorId",
ADD COLUMN     "sessionId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "sessionId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "dueDate",
DROP COLUMN "isOverdue",
DROP COLUMN "paid",
DROP COLUMN "trancheNumber",
ADD COLUMN     "invoiceNumber" TEXT NOT NULL,
ADD COLUMN     "sessionId" INTEGER NOT NULL,
ADD COLUMN     "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "Student" DROP COLUMN "firstInstallmentAmount",
DROP COLUMN "installmentCount",
DROP COLUMN "installmentType",
DROP COLUMN "paymentType",
DROP COLUMN "totalAmount";

-- AlterTable
ALTER TABLE "Subject" ADD COLUMN     "hoursCount" INTEGER NOT NULL;

-- DropTable
DROP TABLE "_ClassTeachers";

-- DropEnum
DROP TYPE "InstallmentType";

-- DropEnum
DROP TYPE "PaymentType";

-- CreateTable
CREATE TABLE "Session" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'INACTIVE',
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pack" (
    "id" SERIAL NOT NULL,
    "packName" TEXT NOT NULL,
    "description" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "sessionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pack_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_PackClasses" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "_StudentSessions" (
    "A" INTEGER NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_PaymentPacks" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Session_name_key" ON "Session"("name");

-- CreateIndex
CREATE UNIQUE INDEX "_PackClasses_AB_unique" ON "_PackClasses"("A", "B");

-- CreateIndex
CREATE INDEX "_PackClasses_B_index" ON "_PackClasses"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_StudentSessions_AB_unique" ON "_StudentSessions"("A", "B");

-- CreateIndex
CREATE INDEX "_StudentSessions_B_index" ON "_StudentSessions"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_PaymentPacks_AB_unique" ON "_PaymentPacks"("A", "B");

-- CreateIndex
CREATE INDEX "_PaymentPacks_B_index" ON "_PaymentPacks"("B");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_invoiceNumber_key" ON "Payment"("invoiceNumber");

-- AddForeignKey
ALTER TABLE "Class" ADD CONSTRAINT "Class_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pack" ADD CONSTRAINT "Pack_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PackClasses" ADD CONSTRAINT "_PackClasses_A_fkey" FOREIGN KEY ("A") REFERENCES "Class"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PackClasses" ADD CONSTRAINT "_PackClasses_B_fkey" FOREIGN KEY ("B") REFERENCES "Pack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_StudentSessions" ADD CONSTRAINT "_StudentSessions_A_fkey" FOREIGN KEY ("A") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_StudentSessions" ADD CONSTRAINT "_StudentSessions_B_fkey" FOREIGN KEY ("B") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PaymentPacks" ADD CONSTRAINT "_PaymentPacks_A_fkey" FOREIGN KEY ("A") REFERENCES "Pack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PaymentPacks" ADD CONSTRAINT "_PaymentPacks_B_fkey" FOREIGN KEY ("B") REFERENCES "Payment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
