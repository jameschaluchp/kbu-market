-- Add buyerId column for separate 1-on-1 buyer-seller chat threads (idempotent)
ALTER TABLE "Message"
ADD COLUMN IF NOT EXISTS "buyerId" TEXT;

-- Backfill any existing messages safely
UPDATE "Message" m
SET "buyerId" = COALESCE(
  CASE WHEN m."senderId" <> i."sellerId" THEN m."senderId" END,
  i."winnerId",
  m."senderId"
)
FROM "Item" i
WHERE m."itemId" = i.id AND m."buyerId" IS NULL;

ALTER TABLE "Message"
ALTER COLUMN "buyerId" SET NOT NULL;

CREATE INDEX IF NOT EXISTS "Message_itemId_buyerId_createdAt_idx" ON "Message"("itemId", "buyerId", "createdAt");

DO $$ BEGIN
  ALTER TABLE "Message" ADD CONSTRAINT "Message_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
