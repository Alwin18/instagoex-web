"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  HomeIcon,
  MessageIcon,
  ReelsIcon,
  SearchIcon,
} from "@/components/icons/serambi-icons";
import { useSerambi } from "@/components/providers/serambi-state";

type BottomNavProps = {
  unreadMessages?: number;
  userAvatarUrl?: string;
  userInitials?: string;
};

/** Bilah navigasi utama 5 tab Serambi (Beranda, Reels, Pesan, Cari, Profil). */
export function BottomNav({
  unreadMessages,
  userAvatarUrl,
  userInitials = "NP",
}: BottomNavProps) {
  const pathname = usePathname();
  const { conversations } = useSerambi();
  const badgeCount =
    unreadMessages ??
    conversations.filter((c) => c.tab === "Utama" && c.unread).length;

  const isHome = pathname === "/" || pathname.startsWith("/notifications");
  const isReels = pathname.startsWith("/reels");
  const isMessages = pathname.startsWith("/messages");
  const isExplore = pathname.startsWith("/explore");
  const isProfile = pathname.startsWith("/profile");

  const itemClass = (active: boolean) =>
    cn(
      "min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-md transition-colors duration-120 ease-out",
      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
    );

  const labelClass = (active: boolean) =>
    cn("text-[11px] leading-[14px] font-medium", active && "font-semibold");

  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky bottom-0 z-30 bg-card border-t border-border px-1 py-1 grid grid-cols-5 items-center pb-[max(4px,env(safe-area-inset-bottom))]"
    >
      <Link href="/" aria-current={isHome ? "page" : undefined} className={itemClass(isHome)}>
        <HomeIcon active={isHome} />
        <span className={labelClass(isHome)}>Beranda</span>
      </Link>

      <Link href="/reels" aria-current={isReels ? "page" : undefined} className={itemClass(isReels)}>
        <ReelsIcon active={isReels} />
        <span className={labelClass(isReels)}>Reels</span>
      </Link>

      <Link
        href="/messages"
        aria-current={isMessages ? "page" : undefined}
        className={cn(itemClass(isMessages), "relative")}
      >
        <div className="relative">
          <MessageIcon active={isMessages} />
          {badgeCount > 0 && (
            <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-destructive text-on-destructive font-mono text-[11px] font-semibold flex items-center justify-center leading-none tabular-nums">
              {badgeCount}
            </span>
          )}
        </div>
        <span className={labelClass(isMessages)}>Pesan</span>
      </Link>

      <Link href="/explore" aria-current={isExplore ? "page" : undefined} className={itemClass(isExplore)}>
        <SearchIcon active={isExplore} />
        <span className={labelClass(isExplore)}>Cari</span>
      </Link>

      <Link href="/profile" aria-current={isProfile ? "page" : undefined} className={itemClass(isProfile)}>
        <Avatar
          size="sm"
          className={cn(
            "size-6",
            isProfile ? "ring-2 ring-primary ring-offset-1 ring-offset-card" : "border border-border"
          )}
        >
          {userAvatarUrl ? <AvatarImage src={userAvatarUrl} alt="Profil" /> : null}
          <AvatarFallback className="text-[10px] font-medium text-foreground bg-muted">
            {userInitials}
          </AvatarFallback>
        </Avatar>
        <span className={labelClass(isProfile)}>Profil</span>
      </Link>
    </nav>
  );
}
