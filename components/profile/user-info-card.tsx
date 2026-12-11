import { ShieldCheck } from "lucide-react";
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

export function UserInfoCard({ user }: { user: ProfileUser }) {
  const details = [
    ["Student ID", user.studentId],
    ["Faculty", user.faculty],
    ["Campus", campuses[user.campus]],
    ["LINE ID", user.lineId],
  ];

  return <header className="panel">
    <div className="flex items-start justify-between gap-3 border-b border-border p-4 sm:p-5">
      <div className="min-w-0 space-y-1.5">
        <p className="text-xs text-muted-foreground">Profile</p>
        <h1 className="break-words">{user.name}</h1>
        <div className="flex flex-wrap gap-2">
          {user.verified && <Badge><ShieldCheck size={13} aria-hidden /> KBU Verified</Badge>}
          {user.isDemo && <Badge>Demo account</Badge>}
        </div>
      </div>
      <form method="post" action="/api/session" className="shrink-0">
        <input type="hidden" name="logout" value="1" />
        <Button type="submit" variant="outline">Sign out</Button>
      </form>
    </div>
    <dl className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5">
      {details.map(([label, value]) => <div key={label} className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium">{value}</dd>
      </div>)}
    </dl>
  </header>;
}
