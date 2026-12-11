import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { UserRole } from "@prisma/client";

const DEFAULT_ADMIN_EMAIL = "u670406403236@ms.kbu.ac.th";

export interface ParsedKbuEmail {
  email: string;
  role: UserRole;
  studentId: string | null;
}

export function parseKbuEmail(raw: string): ParsedKbuEmail | null {
  const email = raw.trim().toLowerCase();
  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || email.indexOf("@", atIndex + 1) !== -1) return null;

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  if (domain === "ms.kbu.ac.th") {
    const match = /^u(\d{12})$/.exec(local);
    if (!match) return null;
    return { email, role: "STUDENT", studentId: match[1] };
  }

  if (domain === "kbu.ac.th") {
    if (!/^[a-z0-9._+-]{1,64}$/.test(local)) return null;
    return { email, role: "PROFESSOR", studentId: null };
  }

  return null;
}

export function isAdminUser(user?: { email?: string | null } | null): boolean {
  const email = user?.email?.trim().toLowerCase();
  if (!email) return false;
  const configured = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .split(",")
    .map(entry => entry.trim().toLowerCase())
    .filter(Boolean);
  return configured.includes(email);
}

export function normalizeLineId(raw: string): { valid: boolean; value: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, value: null };
  if (trimmed.length > 50) return { valid: false, value: null };
  return { valid: true, value: trimmed };
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}
