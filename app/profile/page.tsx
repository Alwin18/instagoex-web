"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CarouselStackIcon,
  GridIcon,
  LinkIcon,
  MenuIcon,
  PlaySolidIcon,
  PlusIcon,
  PlusSquareIcon,
  ReelsIcon,
  RepostIcon,
  UserTagIcon,
} from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { StoryAvatar } from "@/components/ui/story-avatar";
import { FALLBACK_MEDIA } from "@/lib/api-types";

/** Screen 05 — Profil (Avatar, statistik, bio, sorotan cerita, 4 tab & grid 3:4). */
export default function ProfilePage() {
  const { user, myPostTiles, loadMyProfileTab, highlights } = useSerambi();
  const [copiedNotice, setCopiedNotice] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function handleShareProfile() {
    try {
      await navigator.clipboard.writeText(
        user.website ? `https://${user.website.replace(/^https?:\/\//, "")}` : window.location.href
      );
    } catch {
      // fallback silent
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedNotice(true);
    copyTimerRef.current = setTimeout(() => setCopiedNotice(false), 2000);
  }

  const gridItems = myPostTiles.grid.map((item) => ({
    id: item.id,
    imageUrl: item.thumbnail_url || FALLBACK_MEDIA,
    alt: `Postingan ${user.username}`,
    kind: item.tile_kind,
  }));

  const reelItems = myPostTiles.reels.map((item) => ({
    id: item.id,
    imageUrl: item.thumbnail_url || FALLBACK_MEDIA,
    alt: `Reel ${user.username}`,
    kind: item.tile_kind,
  }));

  const repostItems = myPostTiles.repost.map((item) => ({
    id: item.id,
    imageUrl: item.thumbnail_url || FALLBACK_MEDIA,
    alt: `Repost ${user.username}`,
    kind: item.tile_kind,
  }));

  const taggedItems = myPostTiles.tagged.map((item) => ({
    id: item.id,
    imageUrl: item.thumbnail_url || FALLBACK_MEDIA,
    alt: `Ditandai ${user.username}`,
    kind: item.tile_kind,
  }));

  return (
    <MobileShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-4 h-[56px] flex items-center justify-between">
        <div className="flex items-center gap-1 min-w-0">
          <span className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground truncate">
            {user.username}
          </span>
        </div>

        <div className="flex items-center shrink-0">
          <Link
            href="/create"
            aria-label="Buat unggahan"
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
          >
            <PlusSquareIcon />
          </Link>

          <Link
            href="/settings"
            aria-label="Menu pengaturan"
            className="w-[44px] h-[44px] -mr-2 rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
          >
            <MenuIcon />
          </Link>
        </div>
      </header>

      <main className="flex-1 bg-card">
        {/* Avatar & Stats */}
        <section className="px-4 pt-4 pb-3 space-y-3">
          <div className="flex items-center gap-6">
            <StoryAvatar
              src={user.avatarUrl}
              alt={user.fullName}
              sizeClass="w-20 h-20"
              ring="primary"
            />

            <div className="flex-1 grid grid-cols-3 text-center">
              <div>
                <div className="font-mono text-[13px] leading-[18px] font-medium text-foreground tabular-nums">
                  {user.postsCount}
                </div>
                <div className="text-[12px] leading-[16px] font-medium text-muted-foreground">
                  postingan
                </div>
              </div>
              <div>
                <div className="font-mono text-[13px] leading-[18px] font-medium text-foreground tabular-nums">
                  {user.followersDisplay}
                </div>
                <div className="text-[12px] leading-[16px] font-medium text-muted-foreground">
                  pengikut
                </div>
              </div>
              <div>
                <div className="font-mono text-[13px] leading-[18px] font-medium text-foreground tabular-nums">
                  {user.followingCount}
                </div>
                <div className="text-[12px] leading-[16px] font-medium text-muted-foreground">
                  mengikuti
                </div>
              </div>
            </div>
          </div>

          {/* Name, Bio, Link */}
          <div className="space-y-1">
            <h1 className="text-[14px] leading-[20px] font-semibold text-foreground">
              {user.fullName}
            </h1>
            <p className="text-[13px] leading-[19px] text-foreground text-pretty">
              {user.bio}
            </p>
            <a
              href={`https://${user.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary text-[12px] leading-[16px] font-medium hover:underline"
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>{user.website}</span>
            </a>
          </div>

          {/* Edit profil & Bagikan profil */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link href="/profile/edit" />}
              className="min-h-[44px] h-11 px-3 border border-border rounded-md text-[14px] font-semibold"
            >
              Edit profil
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleShareProfile}
              className="min-h-[44px] h-11 px-3 border border-border rounded-md text-[14px] font-semibold"
            >
              {copiedNotice ? "Tautan disalin" : "Bagikan profil"}
            </Button>
          </div>
        </section>

        {/* Highlights Row */}
        <section aria-label="Sorotan cerita" className="py-3 border-b border-border">
          <div className="flex items-start gap-3 overflow-x-auto px-4 no-scrollbar">
            {highlights.map((highlight) => (
              <Link
                key={highlight.id}
                href={`/stories/${user.username}`}
                className="flex flex-col items-center gap-1 shrink-0 w-[64px]"
              >
                <div className="p-1 rounded-full border border-border bg-card">
                  <Avatar className="w-14 h-14 after:hidden">
                    <AvatarImage src={highlight.cover_url || user.avatarUrl} alt={highlight.title} />
                    <AvatarFallback className="text-xs bg-muted">
                      {highlight.title.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <span className="text-[11px] leading-[14px] font-medium text-foreground truncate w-full text-center">
                  {highlight.title}
                </span>
              </Link>
            ))}

            <button
              type="button"
              className="flex flex-col items-center gap-1 shrink-0 w-[64px]"
            >
              <div className="w-[60px] h-[60px] rounded-full border border-border bg-muted flex items-center justify-center text-foreground">
                <PlusIcon className="w-5 h-5" strokeWidth={1.8} />
              </div>
              <span className="text-[11px] leading-[14px] font-medium text-muted-foreground truncate w-full text-center">
                Baru
              </span>
            </button>
          </div>
        </section>

        {/* Profile Tabs: Grid, Reels, Repost, Tagged */}
        <Tabs
          defaultValue="grid"
          onValueChange={(val) => {
            if (val === "grid" || val === "reels" || val === "repost" || val === "tagged") {
              void loadMyProfileTab(val);
            }
          }}
          className="gap-0"
        >
          <TabsList
            variant="line"
            aria-label="Tab profil"
            className="w-full h-auto p-0 grid grid-cols-4 border-b border-border rounded-none bg-transparent"
          >
            <TabsTrigger
              value="grid"
              aria-label="Postingan grid"
              className={cn(
                "min-h-[44px] rounded-none border-b-2 border-transparent text-muted-foreground hover:text-foreground",
                "data-active:text-primary data-active:border-b-primary after:hidden"
              )}
            >
              <GridIcon />
            </TabsTrigger>
            <TabsTrigger
              value="reels"
              aria-label="Reels"
              className={cn(
                "min-h-[44px] rounded-none border-b-2 border-transparent text-muted-foreground hover:text-foreground",
                "data-active:text-primary data-active:border-b-primary after:hidden"
              )}
            >
              <ReelsIcon className="w-5 h-5" />
            </TabsTrigger>
            <TabsTrigger
              value="repost"
              aria-label="Repost"
              className={cn(
                "min-h-[44px] rounded-none border-b-2 border-transparent text-muted-foreground hover:text-foreground",
                "data-active:text-primary data-active:border-b-primary after:hidden"
              )}
            >
              <RepostIcon className="w-5 h-5" />
            </TabsTrigger>
            <TabsTrigger
              value="tagged"
              aria-label="Ditandai"
              className={cn(
                "min-h-[44px] rounded-none border-b-2 border-transparent text-muted-foreground hover:text-foreground",
                "data-active:text-primary data-active:border-b-primary after:hidden"
              )}
            >
              <UserTagIcon />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="grid" className="mt-0">
            <section aria-label="Galeri postingan" className="grid grid-cols-3 gap-1 p-1">
              {gridItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.kind === "reel" ? "/reels" : "/"}
                  className="relative aspect-[3/4] bg-muted rounded-md overflow-hidden block"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.alt}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                  {item.kind === "carousel" && (
                    <span
                      aria-label="Karusel"
                      className="absolute top-1 right-1 w-6 h-6 rounded bg-video-scrim/70 text-on-video flex items-center justify-center"
                    >
                      <CarouselStackIcon />
                    </span>
                  )}
                  {item.kind === "reel" && (
                    <span
                      aria-label="Reels"
                      className="absolute top-1 right-1 w-6 h-6 rounded bg-video-scrim/70 text-on-video flex items-center justify-center"
                    >
                      <PlaySolidIcon />
                    </span>
                  )}
                </Link>
              ))}
            </section>
          </TabsContent>

          <TabsContent value="reels" className="mt-0">
            <section aria-label="Galeri Reels" className="grid grid-cols-3 gap-1 p-1">
              {reelItems.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-[3/4] bg-muted rounded-md overflow-hidden"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.alt}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                  <span
                    aria-label="Reels"
                    className="absolute top-1 right-1 w-6 h-6 rounded bg-video-scrim/70 text-on-video flex items-center justify-center"
                  >
                    <PlaySolidIcon />
                  </span>
                </div>
              ))}
            </section>
          </TabsContent>

          <TabsContent value="repost" className="mt-0">
            {repostItems.length > 0 ? (
              <section aria-label="Galeri Repost" className="grid grid-cols-3 gap-1 p-1">
                {repostItems.map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-[3/4] bg-muted rounded-md overflow-hidden"
                  >
                    <Image src={item.imageUrl} alt={item.alt} fill sizes="140px" className="object-cover" />
                  </div>
                ))}
              </section>
            ) : (
              <div className="p-8 text-center">
                <p className="text-[13px] text-muted-foreground">Belum ada postingan ulang.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="tagged" className="mt-0">
            {taggedItems.length > 0 ? (
              <section aria-label="Galeri Ditandai" className="grid grid-cols-3 gap-1 p-1">
                {taggedItems.map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-[3/4] bg-muted rounded-md overflow-hidden"
                  >
                    <Image src={item.imageUrl} alt={item.alt} fill sizes="140px" className="object-cover" />
                  </div>
                ))}
              </section>
            ) : (
              <div className="p-8 text-center">
                <p className="text-[13px] text-muted-foreground">
                  Belum ada postingan yang menandai Anda.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />
    </MobileShell>
  );
}
