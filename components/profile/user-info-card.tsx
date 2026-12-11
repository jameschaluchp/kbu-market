import { GraduationCap, IdCard, LogOut, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import type { Campus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { campuses } from "@/lib/catalog";

export interface ProfileUser {
  name: string;
  studentId: string;
  faculty: string;
  campus: Campus;
  lineId: string;
  verified: boolean;
  isDemo: boolean;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "KB";
  return parts.slice(0, 2).map(part => part[0]?.toUpperCase() ?? "").join("");
}

export function UserInfoCard({ user }: { user: ProfileUser }) {
  const details = [
    { label: "Student ID", value: user.studentId, Icon: IdCard, mono: true },
    { label: "Faculty", value: user.faculty, Icon: GraduationCap, mono: false },
    { label: "Campus", value: campuses[user.campus], Icon: MapPin, mono: false },
    { label: "LINE ID", value: user.lineId, Icon: MessageCircle, mono: true },
  ];

  return (
    <header className="panel overflow-hidden">
      <div className="relative bg-linear-to-br from-primary-dark to-primary px-5 py-6 text-primary-foreground sm:px-7 sm:py-7">
        <div aria-hidden className="pointer-events-none absolute -top-14 -right-14 size-44 rounded-full border-20 border-white/10" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div
              aria-hidden
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-lg font-extrabold tracking-tight text-white ring-1 ring-white/25 sm:size-16 sm:text-xl"
            >
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 space-y-1.5">
              <p className="text-xs font-bold tracking-wide text-white/80 uppercase">Student profile</p>
              <h1 className="break-words text-2xl sm:text-3xl">{user.name}</h1>
              <div className="flex flex-wrap gap-2 pt-0.5">
                {user.verified && (
                  <Badge className="bg-accent text-accent-foreground">
                    <ShieldCheck size={14} aria-hidden /> KBU Verified
                  </Badge>
                )}
                {user.isDemo && (
                  <Badge className="bg-white/15 text-white">Demo account</Badge>
                )}
              </div>
            </div>
          </div>

          <form method="post" action="/api/session" className="shrink-0">
            <input type="hidden" name="logout" value="1" />
            <Button
              type="submit"
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <LogOut size={16} aria-hidden /> Sign out
            </Button>
          </form>
        </div>
      </div>

      <dl className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
        {details.map(({ label, value, Icon, mono }) => (
          <div key={label} className="rounded-xl bg-muted/75 px-3.5 py-3">
            <dt className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
              <Icon size={14} className="text-primary" aria-hidden />
              {label}
            </dt>
            <dd className={`mt-1 break-all text-sm font-extrabold text-foreground ${mono ? "tabular-nums" : ""}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
