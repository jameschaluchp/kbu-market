import { BadgeCheck, MapPin } from "lucide-react";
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

export function UserInfoCard({ user, locale = "th" }: { user: ProfileUser; locale?: Locale }) {
  const t = getMessages(locale);
  const details: { key: string; label: string; value: string }[] = [
    ...(user.studentId ? [{ key: "studentId", label: t.profile.studentId, value: user.studentId }] : []),
    ...(user.email ? [{ key: "email", label: t.profile.email, value: user.email }] : []),
    { key: "faculty", label: t.profile.faculty, value: facultyLabel(user.faculty, locale) },
    { key: "campus", label: t.profile.campus, value: t.campuses[user.campus] },
    { key: "lineId", label: t.profile.lineId, value: user.lineId || t.profile.lineIdNotSet },
  ];

  return <header className="panel">
    <div className="flex items-start justify-between gap-3 border-b border-border p-4 sm:p-5">
      <div className="min-w-0 space-y-1.5">
        <p className="text-xs text-muted-foreground">{t.profile.title}</p>
        <h1 className="break-words">{user.name}</h1>
        <div className="flex flex-wrap gap-2">
          <Badge>{t.roles[user.role]}</Badge>
          {user.verified && <Badge><BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> {t.room.kbuVerified}</Badge>}
          {user.isDemo && <Badge>{t.profile.demoAccount}</Badge>}
        </div>
      </div>
      <form method="post" action="/api/session" className="shrink-0">
        <input type="hidden" name="logout" value="1" />
        <Button type="submit" variant="outline">{t.profile.signOut}</Button>
      </form>
    </div>
    <dl className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5">
      {details.map(({ key, label, value }) => <div key={key} className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 flex items-center gap-1 break-words text-sm font-medium">
          {key === "campus" && <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-muted-foreground" />}
          <span className="min-w-0 break-all">{value}</span>
        </dd>
      </div>)}
    </dl>
  </header>;
}
