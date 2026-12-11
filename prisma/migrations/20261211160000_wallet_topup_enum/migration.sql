-- Add TOPUP value to WalletTransactionType (idempotent)
ALTER TYPE "WalletTransactionType" ADD VALUE IF NOT EXISTS 'TOPUP';
