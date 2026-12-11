import { BadgeCheck, LogOut, MapPin } from "lucide-react";
import type { Campus, UserRole } from "@prisma/client";
import { ICON_STROKE } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { facultyLabel } from "@/lib/faculties";
import { getMessages, type Locale } from "@/lib/i18n";

export interface ProfileUser {
  name: string;
  email?: string | null;
  role: UserRole;
  studentId: string | null;
  faculty: string;
  campus: Campus;
  lineId: string | null;
  verified: boolean;
  isDemo: boolean;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map(p => p[0]?.toUpperCase() ?? "").join("") : "KB";
}

export function UserInfoCard({ user, locale = "th" }: { user: ProfileUser; locale?: Locale }) {
  const t = getMessages(locale);
  const details: { key: string; label: string; value: string }[] = [
    ...(user.studentId ? [{ key: "studentId", label: t.profile.studentId, value: user.studentId }] : []),
    ...(user.email ? [{ key: "email", label: t.profile.email, value: user.email }] : []),
    { key: "faculty", label: t.profile.faculty, value: facultyLabel(user.faculty, locale) },
    { key: "campus", label: t.profile.campus, value: t.campuses[user.campus] },
    { key: "lineId", label: t.profile.lineId, value: user.lineId || t.profile.lineIdNotSet },
  ];

  return (
    <header className="space-y-5 border-b border-border pb-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            aria-hidden
            className="grid size-13 shrink-0 place-items-center rounded-full bg-primary/10 text-base font-bold text-primary"
          >
            {getInitials(user.name)}
          </div>
          <div className="min-w-0 space-y-1">
            <h1 className="break-words">{user.name}</h1>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge>{t.roles[user.role]}</Badge>
              {user.verified && (
                <Badge className="bg-primary/10 text-primary">
                  <BadgeCheck size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                  {t.room.kbuVerified}
                </Badge>
              )}
              {user.isDemo && <Badge className="text-muted-foreground">{t.profile.demoAccount}</Badge>}
            </div>
          </div>
        </div>

        <form method="post" action="/api/session" className="shrink-0">
          <input type="hidden" name="logout" value="1" />
          <Button type="submit" variant="dangerGhost" className="px-2.5 text-sm font-medium">
            <LogOut size={16} strokeWidth={ICON_STROKE} aria-hidden />
            {t.profile.signOut}
          </Button>
        </form>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {details.map(({ key, label, value }) => (
          <div key={key} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 flex items-center gap-1 text-sm font-medium text-foreground">
              {key === "campus" && (
                <MapPin size={15} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-primary" />
              )}
              <span className="min-w-0 break-all">{value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
