"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Gavel, Package, Shield, Trash2, Users, Wallet, Zap } from "lucide-react";
import type { Campus, ItemStatus, SaleType, UserRole } from "@prisma/client";
import { ICON_STROKE, SaleTypeIcon } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { baht, coins } from "@/lib/catalog";
import { facultyLabel } from "@/lib/faculties";

export interface AdminTotals {
  users: number;
  listings: number;
  liveAuctions: number;
  bids: number;
  coinsInCirculation: number;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string | null;
  studentId: string | null;
  role: UserRole;
  faculty: string;
  campus: Campus;
  verified: boolean;
  walletBalance: number;
  isDemo: boolean;
}

export interface AdminListingRow {
  id: string;
  title: string;
  sellerName: string;
  saleType: SaleType;
  status: ItemStatus;
  campus: Campus;
  price: number;
  bidCount: number;
}

export function AdminPanel({
  totals,
  users,
  listings,
}: {
  totals: AdminTotals;
  users: AdminUserRow[];
  listings: AdminListingRow[];
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();

  async function toggleVerify(userId: string) {
    setBusyId(`verify:${userId}`);
    setNotice(undefined);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/verify`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        setNotice({ text: data.error ?? "Failed to update user.", error: true });
        return;
      }
      setNotice({ text: data.verified ? t.admin.verified : t.admin.unverify });
      router.refresh();
    } catch {
      setNotice({ text: "Network error while updating verification.", error: true });
    } finally {
      setBusyId(null);
    }
  }

  async function endAuction(itemId: string) {
    setBusyId(`end:${itemId}`);
    setNotice(undefined);
    try {
      const response = await fetch(`/api/admin/items/${encodeURIComponent(itemId)}/end`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        setNotice({ text: data.error ?? "Could not end auction.", error: true });
        return;
      }
      setNotice({ text: data.message ?? "Auction ended." });
      router.refresh();
    } catch {
      setNotice({ text: "Network error while ending auction.", error: true });
    } finally {
      setBusyId(null);
    }
  }

  async function removeListing(itemId: string, title: string) {
    if (!window.confirm(`${t.admin.remove}: "${title}"?`)) return;
    setBusyId(`remove:${itemId}`);
    setNotice(undefined);
    try {
      const response = await fetch(`/api/admin/items/${encodeURIComponent(itemId)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setNotice({ text: data.error ?? "Could not remove listing.", error: true });
        return;
      }
      setNotice({ text: `${t.admin.remove}: "${title}"` });
      router.refresh();
    } catch {
      setNotice({ text: "Network error while removing listing.", error: true });
    } finally {
      setBusyId(null);
    }
  }

  const metricCards = [
    { label: t.admin.users, value: coins(totals.users), Icon: Users },
    { label: t.admin.listings, value: coins(totals.listings), Icon: Package },
    { label: t.admin.liveAuctions, value: coins(totals.liveAuctions), Icon: Zap, accent: true },
    { label: t.admin.bids, value: coins(totals.bids), Icon: Gavel },
    { label: t.admin.coinsInCirculation, value: coins(totals.coinsInCirculation), Icon: Wallet, accent: true },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2">
            <Shield size={20} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.admin.title}
          </h1>
          <p className="text-sm text-muted-foreground">{t.admin.subtitle}</p>
        </div>
        <Link href="/" className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">
          {t.admin.backToMarket}
        </Link>
      </header>

      {notice && (
        <p
          role={notice.error ? "alert" : "status"}
          className={`rounded-md border px-3 py-2 text-sm font-medium ${
            notice.error
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : "border-border bg-secondary text-foreground"
          }`}
        >
          {notice.text}
        </p>
      )}

      <section aria-label={t.admin.title} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metricCards.map(({ label, value, Icon, accent }) => (
          <article key={label} className="panel grid content-start gap-1.5 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</h2>
              <Icon size={17} strokeWidth={ICON_STROKE} aria-hidden className={accent ? "shrink-0 text-primary" : "shrink-0 text-muted-foreground"} />
            </div>
            <p className="text-2xl font-bold tabular-nums sm:text-3xl">{value}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="admin-users-heading" className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-border p-4 sm:p-5">
          <h2 id="admin-users-heading" className="flex items-center gap-2">
            <Users size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.admin.users} ({users.length})
          </h2>
        </div>
        <ul className="divide-y divide-border">
          {users.map(user => {
            const busy = busyId === `verify:${user.id}`;
            return (
              <li key={user.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="line-clamp-2 break-words text-sm font-semibold leading-tight">{user.name}</p>
                    <Badge>{t.roles[user.role]}</Badge>
                    {user.verified && (
                      <Badge>
                        <BadgeCheck size={14} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                        {t.admin.verified}
                      </Badge>
                    )}
                    {user.isDemo && <Badge>{t.admin.demo}</Badge>}
                  </div>
                  <p className="break-all text-xs font-medium text-muted-foreground">
                    {[user.email, user.studentId ? `ID ${user.studentId}` : null, facultyLabel(user.faculty, locale), t.campuses[user.campus]]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="text-xs font-medium text-muted-foreground tabular-nums">
                    {t.admin.walletLabel}: <strong className="font-semibold tabular-nums text-foreground">{coins(user.walletBalance)} {t.nav.coins}</strong>
                  </p>
                </div>
                <div className="shrink-0">
                  <Button
                    type="button"
                    variant={user.verified ? "outline" : "default"}
                    disabled={busy}
                    onClick={() => toggleVerify(user.id)}
                    className="min-h-9 w-full px-3 text-xs sm:w-auto"
                  >
                    {busy ? t.admin.saving : user.verified ? t.admin.unverify : t.admin.verify}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="admin-listings-heading" className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-border p-4 sm:p-5">
          <h2 id="admin-listings-heading" className="flex items-center gap-2">
            <Package size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.admin.listings} ({listings.length})
          </h2>
        </div>
        <ul className="divide-y divide-border">
          {listings.map(item => {
            const isAuction = item.saleType === "AUCTION" || item.saleType === "FLASH_AUCTION";
            const canEnd = isAuction && item.status === "LIVE";
            const ending = busyId === `end:${item.id}`;
            const removing = busyId === `remove:${item.id}`;
            return (
              <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/items/${item.id}`} className="line-clamp-2 break-words text-sm font-semibold leading-tight hover:underline sm:text-base">
                      {item.title}
                    </Link>
                    <Badge>{t.statuses[item.status]}</Badge>
                  </div>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <SaleTypeIcon saleType={item.saleType} size={14} />
                      {t.saleTypes[item.saleType]}
                    </span>
                    <span className="font-semibold tabular-nums text-foreground">· {item.price === 0 ? t.feed.free : baht(item.price)}</span>
                    {isAuction && <span>· {t.feed.bidCount(item.bidCount)}</span>}
                    <span>· {item.sellerName}</span>
                    <span>· {t.campuses[item.campus]}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  {canEnd && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={ending || removing}
                      onClick={() => endAuction(item.id)}
                      className="min-h-9 flex-1 px-3 text-xs sm:flex-none"
                    >
                      <Gavel size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                      {ending ? t.admin.ending : t.admin.endAuctionNow}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={ending || removing}
                    onClick={() => removeListing(item.id, item.title)}
                    className="min-h-9 flex-1 px-3 text-xs text-destructive hover:bg-destructive/10 sm:flex-none"
                  >
                    <Trash2 size={15} strokeWidth={ICON_STROKE} aria-hidden />
                    {removing ? t.admin.removing : t.admin.remove}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
