import { PrismaClient } from "@prisma/client";

const globalDb = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
  schemaReady?: Promise<void>;
};

export const prisma = globalDb.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalDb.prisma = prisma;

export function ensureUserSchema(): Promise<void> {
  if (!globalDb.schemaReady) {
    globalDb.schemaReady = (async () => {
      await prisma.$executeRawUnsafe(`
        DO $$ BEGIN
          CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'PROFESSOR');
        EXCEPTION
          WHEN duplicate_object THEN NULL;
        END $$;
      `);
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "User"
          ADD COLUMN IF NOT EXISTS "email" TEXT,
          ADD COLUMN IF NOT EXISTS "passwordHash" TEXT,
          ADD COLUMN IF NOT EXISTS "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
          ALTER COLUMN "studentId" DROP NOT NULL,
          ALTER COLUMN "lineId" DROP NOT NULL
      `);
      await prisma.$executeRawUnsafe(`
        CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email")
      `);
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Item"
          ADD COLUMN IF NOT EXISTS "dropOffTime" TEXT
      `);
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Message" (
          "id" TEXT NOT NULL,
          "body" TEXT NOT NULL,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "itemId" TEXT NOT NULL,
          "senderId" TEXT NOT NULL,
          CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
        )
      `);
      await prisma.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS "Message_itemId_createdAt_idx" ON "Message"("itemId", "createdAt")
      `);
      await prisma.$executeRawUnsafe(`
        DO $$ BEGIN
          ALTER TABLE "Message" ADD CONSTRAINT "Message_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        EXCEPTION
          WHEN duplicate_object THEN NULL;
        END $$;
      `);
      await prisma.$executeRawUnsafe(`
        DO $$ BEGIN
          ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        EXCEPTION
          WHEN duplicate_object THEN NULL;
        END $$;
      `);
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Message"
          ADD COLUMN IF NOT EXISTS "buyerId" TEXT
      `);
      await prisma.$executeRawUnsafe(`
        UPDATE "Message" m
        SET "buyerId" = COALESCE(
          CASE WHEN m."senderId" <> i."sellerId" THEN m."senderId" END,
          i."winnerId",
          m."senderId"
        )
        FROM "Item" i
        WHERE m."itemId" = i.id AND m."buyerId" IS NULL
      `);
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Message"
          ALTER COLUMN "buyerId" SET NOT NULL
      `);
      await prisma.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS "Message_itemId_buyerId_createdAt_idx" ON "Message"("itemId", "buyerId", "createdAt")
      `);
      await prisma.$executeRawUnsafe(`
        DO $$ BEGIN
          ALTER TABLE "Message" ADD CONSTRAINT "Message_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        EXCEPTION
          WHEN duplicate_object THEN NULL;
        END $$;
      `);
      await prisma.$executeRawUnsafe(`
        ALTER TYPE "WalletTransactionType" ADD VALUE IF NOT EXISTS 'TOPUP'
      `);
    })().catch(error => {
      globalDb.schemaReady = undefined;
      throw error;
    });
  }
  return globalDb.schemaReady;
}
