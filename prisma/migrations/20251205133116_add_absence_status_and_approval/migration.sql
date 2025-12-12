-- CreateEnum
CREATE TYPE "AbsenceStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "TeacherAbsence" ADD COLUMN     "status" "AbsenceStatus" NOT NULL DEFAULT 'PENDING';
