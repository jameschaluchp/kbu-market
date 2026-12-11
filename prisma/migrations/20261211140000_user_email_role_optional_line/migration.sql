-- CreateEnum (idempotent)
DO $$ BEGIN
  CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'PROFESSOR');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- AlterTable (idempotent)
ALTER TABLE "User"
ADD COLUMN IF NOT EXISTS "email" TEXT,
ADD COLUMN IF NOT EXISTS "passwordHash" TEXT,
ADD COLUMN IF NOT EXISTS "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
ALTER COLUMN "studentId" DROP NOT NULL,
ALTER COLUMN "lineId" DROP NOT NULL;

-- CreateIndex (idempotent)
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
