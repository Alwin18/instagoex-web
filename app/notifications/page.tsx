"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronLeftIcon } from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";

const GROUPS: ("Hari ini" | "Minggu ini" | "Sebelumnya")[] = [
  "Hari ini",
  "Minggu ini",
  "Sebelumnya",
];

/** Screen 08 — Notifikasi (Permintaan mengikuti & aktivitas terkelompok waktu). */
export default function NotificationsPage() {
  const {
    user,
    notifications,
    followRequests,
    handleFollowRequest,
    toggleFollowBack,
    clearUnreadNotifications,
  } = useSerambi();

  useEffect(() => {
    void clearUnreadNotifications();
  }, [clearUnreadNotifications]);

  return (
    <MobileShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center gap-2">
        <Link
          href="/"
          aria-label="Kembali ke Beranda"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <ChevronLeftIcon />
        </Link>
        <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
          Notifikasi
        </h1>
      </header>

      <main className="flex-1 bg-card divide-y divide-border pb-4">
        {/* Permintaan Mengikuti */}
        <section aria-label="Permintaan mengikuti" className="px-4 py-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center -space-x-2">
                {(followRequests.slice(0, 2).length > 0
                  ? followRequests.slice(0, 2)
                  : [{ id: "self", username: user.username || "SR", avatarUrl: user.avatarUrl }]
                ).map((item) => (
                  <Avatar key={item.id} className="w-9 h-9 border-2 border-card after:hidden">
                    <AvatarImage src={item.avatarUrl} alt={item.username} />
                    <AvatarFallback className="text-xs bg-muted">
                      {item.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <div>
                <div className="text-[14px] font-semibold text-foreground">
                  Permintaan mengikuti
                </div>
                <div className="text-[13px] text-muted-foreground">
                  {followRequests.length > 1
                    ? `${followRequests[0].username} dan ${followRequests.length - 1} lainnya`
                    : followRequests.length === 1
                      ? `${followRequests[0].username} ingin mengikuti Anda`
                      : "Semua permintaan telah ditinjau"}
                </div>
              </div>
            </div>
            <span className="font-mono text-[11px] px-2 py-1 rounded-full bg-muted text-foreground border border-border tabular-nums">
              {followRequests.length}
            </span>
          </div>

          {followRequests.map((req) => (
            <div
              key={req.id}
              className="flex items-center justify-between gap-2 bg-muted/60 border border-border rounded-md p-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Avatar className="w-10 h-10 shrink-0 after:hidden">
                  <AvatarImage src={req.avatarUrl} alt={req.username} />
                  <AvatarFallback className="text-xs bg-muted">
                    {req.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-foreground truncate">
                    {req.username}
                  </div>
                  <div className="text-[11px] font-medium text-muted-foreground truncate">
                    Ingin mengikuti Anda
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Button
                  type="button"
                  onClick={() => void handleFollowRequest(req.id, true)}
                  className="min-h-[44px] h-11 px-3 bg-primary text-primary-foreground rounded-md text-[12px] font-medium"
                >
                  Terima
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleFollowRequest(req.id, false)}
                  className="min-h-[44px] h-11 px-3 border border-border rounded-md text-[12px] font-medium"
                >
                  Hapus
                </Button>
              </div>
            </div>
          ))}
        </section>

        {/* Aktivitas berdasarkan waktu */}
        {GROUPS.map((groupName) => {
          const items = notifications.filter((n) => n.group === groupName);
          if (items.length === 0) return null;

          return (
            <section key={groupName} aria-label={groupName} className="px-4 py-3 space-y-3">
              <h2 className="font-title text-[16px] leading-[22px] text-foreground">
                {groupName}
              </h2>

              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-10 h-10 shrink-0 after:hidden">
                      <AvatarImage src={item.avatarUrl} alt={item.username} />
                      <AvatarFallback className="text-xs bg-muted">
                        {item.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <p className="text-[13px] leading-[19px] text-foreground text-pretty">
                      <span className="font-semibold">{item.username}</span>{" "}
                      {item.actionText}{" "}
                      <time className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {item.timeAgo}
                      </time>
                    </p>
                  </div>

                  {item.thumbnailUrl ? (
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.thumbnailAlt ?? "Thumbnail"}
                      width={44}
                      height={44}
                      className="w-11 h-11 rounded-md object-cover border border-border shrink-0"
                    />
                  ) : item.followStatus ? (
                    <button
                      type="button"
                      onClick={() => toggleFollowBack(item.id)}
                      className={cn(
                        "min-h-[44px] px-3 rounded-md text-[12px] font-medium shrink-0 transition-colors duration-120",
                        item.followStatus === "follow-back"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground border border-border"
                      )}
                    >
                      {item.followStatus === "follow-back" ? "Ikuti balik" : "Mengikuti"}
                    </button>
                  ) : null}
                </div>
              ))}
            </section>
          );
        })}
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />
    </MobileShell>
  );
}
