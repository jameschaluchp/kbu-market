"use client";

import { useState } from "react";
import { BadgeCheck, Mail, UserCheck } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { campuses } from "@/lib/catalog";
import { FACULTIES } from "@/lib/faculties";
import { cn } from "@/lib/utils";

function inspectEmail(raw: string) {
  const email = raw.trim().toLowerCase();
  const atIndex = email.indexOf("@");
  if (atIndex <= 0) return { domain: null as null | "student" | "professor" | "other", studentId: "", valid: false };
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  if (domain === "ms.kbu.ac.th") {
    const stripped = local.startsWith("u") ? local.slice(1) : "";
    const valid = /^u\d{12}$/.test(local);
    return { domain: "student" as const, studentId: stripped, valid };
  }
  if (domain === "kbu.ac.th") {
    const valid = /^[a-z0-9._+-]{1,64}$/.test(local);
    return { domain: "professor" as const, studentId: "", valid };
  }
  return { domain: "other" as const, studentId: "", valid: false };
}

export function AuthForms({
  returnTo,
  initialMode = "register",
  errorMessage,
  locale = "en",
}: {
  returnTo: string;
  initialMode?: "register" | "login";
  errorMessage?: string;
  locale?: "th" | "en";
}) {
  const [mode, setMode] = useState<"register" | "login">(initialMode);
  const [email, setEmail] = useState("");
  const parsed = inspectEmail(email);
  const isTh = locale === "th";

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label={isTh ? "เข้าสู่ระบบหรือสมัครสมาชิก" : "Account mode"} className="grid grid-cols-2 gap-1 rounded-md border border-border bg-muted p-1">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => setMode("register")}
          className={cn(
            "min-h-10 rounded-sm text-sm font-semibold transition-colors",
            mode === "register" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {isTh ? "สมัครสมาชิก" : "Create account"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => setMode("login")}
          className={cn(
            "min-h-10 rounded-sm text-sm font-semibold transition-colors",
            mode === "login" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {isTh ? "เข้าสู่ระบบ" : "Sign in"}
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">
          {errorMessage}
        </p>
      )}

      {mode === "login" ? (
        <form action="/api/session" method="post" className="grid gap-4">
          <input type="hidden" name="mode" value="login" />
          <input type="hidden" name="returnTo" value={returnTo} />
          <label>
            <span className="inline-flex items-center gap-1.5">
              <Mail size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
              {isTh ? "อีเมล KBU" : "KBU Email"}
            </span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="u670000000000@ms.kbu.ac.th"
            />
          </label>
          <label>
            {isTh ? "รหัสผ่าน" : "Password"}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              maxLength={100}
            />
          </label>
          <Button type="submit">{isTh ? "เข้าสู่ระบบ" : "Sign in"}</Button>
        </form>
      ) : (
        <form action="/api/session" method="post" className="grid gap-4">
          <input type="hidden" name="mode" value="register" />
          <input type="hidden" name="returnTo" value={returnTo} />

          <label>
            <span className="inline-flex items-center gap-1.5">
              <Mail size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
              {isTh ? "อีเมล KBU (@ms.kbu.ac.th หรือ @kbu.ac.th)" : "KBU Email (@ms.kbu.ac.th or @kbu.ac.th)"}
            </span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="u670000000000@ms.kbu.ac.th"
            />
            {parsed.domain === "student" && (
              <span className="inline-flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                <Badge className="gap-1">
                  <BadgeCheck size={14} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                  {isTh ? "นักศึกษา" : "Student"}
                </Badge>
                {parsed.valid
                  ? (isTh ? "ดึงรหัสนักศึกษา 12 หลักอัตโนมัติแล้ว" : "12-digit Student ID derived automatically")
                  : (isTh ? "ใช้อีเมลรูปแบบ u + เลข 12 หลัก เช่น u670000000000@ms.kbu.ac.th" : "Use u + 12 digits, e.g. u670000000000@ms.kbu.ac.th")}
              </span>
            )}
            {parsed.domain === "professor" && (
              <span className="inline-flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                <Badge className="gap-1">
                  <UserCheck size={14} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                  {isTh ? "อาจารย์" : "Professor"}
                </Badge>
                {isTh ? "บัญชีอาจารย์ไม่ต้องระบุรหัสนักศึกษา" : "Professor account — no Student ID required"}
              </span>
            )}
            {parsed.domain === "other" && (
              <span className="text-xs font-medium text-destructive">
                {isTh ? "กรุณาใช้อีเมล @ms.kbu.ac.th (นักศึกษา) หรือ @kbu.ac.th (อาจารย์)" : "Use an @ms.kbu.ac.th (student) or @kbu.ac.th (professor) email."}
              </span>
            )}
          </label>

          {parsed.domain !== "professor" && (
            <label>
              {isTh ? "รหัสนักศึกษา (สร้างอัตโนมัติจากอีเมล)" : "Student ID (auto-derived from email)"}
              <input
                name="studentIdPreview"
                value={parsed.domain === "student" ? parsed.studentId : ""}
                readOnly
                tabIndex={-1}
                placeholder={isTh ? "ระบบจะดึงรหัส 12 หลักให้อัตโนมัติ" : "Auto-filled from @ms.kbu.ac.th email"}
                className="bg-muted text-muted-foreground tabular-nums"
              />
            </label>
          )}

          <label>
            {isTh ? "ชื่อ-นามสกุล" : "Name"}
            <input name="name" autoComplete="name" required maxLength={60} />
          </label>

          <label>
            {isTh ? "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)" : "Password (min 6 characters)"}
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              maxLength={100}
            />
          </label>

          <label>
            {isTh ? "คณะ" : "Faculty"}
            <select name="faculty" required defaultValue="">
              <option value="" disabled>
                {isTh ? "เลือกคณะ" : "Select a faculty"}
              </option>
              {FACULTIES.map(faculty => (
                <option key={faculty.id} value={faculty.id}>
                  {isTh ? `${faculty.th} (${faculty.en})` : `${faculty.en} (${faculty.th})`}
                </option>
              ))}
            </select>
          </label>

          <label>
            {isTh ? "วิทยาเขต" : "Campus"}
            <select name="campus" defaultValue="ROMKLAO">
              {Object.entries(campuses).map(([key, value]) => (
                <option key={key} value={key}>
                  {isTh ? (key === "ROMKLAO" ? "ร่มเกล้า" : "พัฒนาการ") : value}
                </option>
              ))}
            </select>
          </label>

          <label>
            {isTh ? "LINE ID (ไม่บังคับ)" : "LINE ID (optional)"}
            <input
              name="lineId"
              maxLength={50}
              placeholder={isTh ? "แสดงให้ผู้ที่เข้าสู่ระบบเท่านั้น" : "Shown on your seller profile to signed-in users"}
            />
          </label>

          <Button type="submit">{isTh ? "สร้างบัญชี" : "Create account"}</Button>
        </form>
      )}
    </div>
  );
}
