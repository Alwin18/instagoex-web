"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CommentsSheet } from "@/components/feed/comments-sheet";
import { ShareSheet } from "@/components/feed/share-sheet";
import {
  BookmarkIcon,
  CameraIcon,
  CommentIcon,
  HeartIcon,
  MoreHorizontalIcon,
  MusicNoteIcon,
  RepostIcon,
  ShareIcon,
} from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { AVATARS } from "@/lib/mock-serambi";
import { formatCompactCountId } from "@/lib/serambi-helpers";

/** Screen 02 — Reels (Vertical Snap-Scroll Video Feed, Tab Reels/Teman, & Aksi Kanan). */
export default function ReelsPage() {
  const {
    user,
    reels,
    loadReels,
    toggleLikeReel,
    toggleSaveReel,
    toggleFollowReel,
  } = useSerambi();

  const [tab, setTab] = useState<"reels" | "friends">("reels");
  const [expandedCaptions, setExpandedCaptions] = useState<Record<string, boolean>>({});
  const [commentReelId, setCommentReelId] = useState<string | null>(null);
  const [shareReelId, setShareReelId] = useState<string | null>(null);

  const visibleReels = reels;
  const activeCommentReel = reels.find((r) => r.id === commentReelId) ?? null;
  const activeShareReel = reels.find((r) => r.id === shareReelId) ?? null;

  function switchTab(nextTab: "reels" | "friends") {
    setTab(nextTab);
    void loadReels(nextTab === "friends" ? "friends" : "all");
  }

  return (
    <MobileShell viewport="fixed">
      <main className="relative flex-1 min-h-0 bg-video-scrim overflow-y-auto snap-y snap-mandatory no-scrollbar">
        {visibleReels.map((reel) => {
          const isExpanded = Boolean(expandedCaptions[reel.id]);
          const shortCaption =
            reel.caption.length > 82 ? `${reel.caption.slice(0, 82)}...` : reel.caption;
          const formattedLikes = formatCompactCountId(reel.likesCount);

          return (
            <section
              key={reel.id}
              aria-label={`Reels ${reel.username}`}
              className="relative h-full w-full snap-start overflow-hidden flex flex-col justify-between"
            >
              {/* Video Frame Still */}
              <Image
                src={reel.imageUrl}
                alt={reel.alt}
                fill
                sizes="430px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-video-scrim/85 via-video-scrim/25 to-video-scrim/80 pointer-events-none" />

              {/* Top Switch: Reels & Teman */}
              <header className="relative z-10 px-4 pt-4 flex items-center justify-between">
                <div className="flex items-center gap-4" role="tablist" aria-label="Mode Reels">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "reels"}
                    onClick={() => switchTab("reels")}
                    className={cn(
                      "min-h-[44px] inline-flex flex-col items-center justify-center transition-colors duration-120",
                      tab === "reels" ? "text-on-video" : "text-on-video/80 hover:text-on-video"
                    )}
                  >
                    <span className="font-headline text-[20px] leading-[26px] tracking-[-0.1px]">
                      Reels
                    </span>
                    {tab === "reels" && (
                      <span className="w-5 h-1 bg-on-video rounded-full mt-1" />
                    )}
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "friends"}
                    onClick={() => switchTab("friends")}
                    className={cn(
                      "min-h-[44px] inline-flex items-center gap-2 transition-colors duration-120",
                      tab === "friends" ? "text-on-video" : "text-on-video/80 hover:text-on-video"
                    )}
                  >
                    <span className="font-headline text-[20px] leading-[26px] tracking-[-0.1px]">
                      Teman
                    </span>
                    <span className="flex items-center -space-x-2" aria-hidden="true">
                      <Avatar className="w-5 h-5 border border-on-video after:hidden">
                        <AvatarImage src={AVATARS.raka} alt="" />
                        <AvatarFallback className="text-[8px]">RK</AvatarFallback>
                      </Avatar>
                      <Avatar className="w-5 h-5 border border-on-video after:hidden">
                        <AvatarImage src={AVATARS.dimas} alt="" />
                        <AvatarFallback className="text-[8px]">DM</AvatarFallback>
                      </Avatar>
                      <Avatar className="w-5 h-5 border border-on-video after:hidden">
                        <AvatarImage src={AVATARS.citra} alt="" />
                        <AvatarFallback className="text-[8px]">CT</AvatarFallback>
                      </Avatar>
                    </span>
                  </button>
                </div>

                <Link
                  href="/create"
                  aria-label="Kamera Reels"
                  className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-on-video hover:bg-on-video/10 transition-colors duration-120"
                >
                  <CameraIcon className="w-6 h-6" strokeWidth={1.65} />
                </Link>
              </header>

              {/* Bottom Content + Right Action Column */}
              <div className="relative z-10 px-4 pb-4 flex items-end justify-between gap-3">
                {/* Creator Info */}
                <div className="flex-1 min-w-0 space-y-2 pb-1">
                  <div className="flex items-center gap-2">
                    <Avatar className="w-9 h-9 border border-on-video after:hidden">
                      <AvatarImage src={reel.avatarUrl} alt={reel.username} />
                      <AvatarFallback className="text-xs bg-muted">
                        {reel.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-[14px] font-semibold text-on-video truncate">
                      {reel.username}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFollowReel(reel.id)}
                      className={cn(
                        "min-h-[44px] px-3 rounded-md border text-[12px] font-medium transition-colors duration-120",
                        reel.isFollowing
                          ? "border-on-video/50 bg-on-video/20 text-on-video"
                          : "border-on-video text-on-video hover:bg-on-video/15"
                      )}
                    >
                      {reel.isFollowing ? "Mengikuti" : "Ikuti"}
                    </button>
                  </div>

                  <p className="text-[13px] leading-[19px] text-on-video text-pretty">
                    {isExpanded || reel.caption.length <= 82 ? reel.caption : shortCaption}{" "}
                    {reel.caption.length > 82 && !isExpanded && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCaptions((prev) => ({ ...prev, [reel.id]: true }))
                        }
                        className="min-h-[44px] inline-flex items-center text-on-video/85 font-medium"
                      >
                        selengkapnya
                      </button>
                    )}
                  </p>

                  <div className="flex items-center gap-1 text-on-video/90">
                    <MusicNoteIcon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                    <span className="text-[12px] font-medium truncate">
                      {reel.audioTitle}
                    </span>
                  </div>
                </div>

                {/* Right-side Action Column */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Suka ${formattedLikes}`}
                    aria-pressed={reel.isLiked}
                    onClick={() => toggleLikeReel(reel.id)}
                    className={cn(
                      "min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1",
                      reel.isLiked ? "text-destructive" : "text-on-video"
                    )}
                  >
                    <HeartIcon active={reel.isLiked} className="w-7 h-7" />
                    <span className="font-mono text-[11px] text-on-video tabular-nums">
                      {formattedLikes}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`${reel.commentsCount} komentar`}
                    onClick={() => setCommentReelId(reel.id)}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-on-video"
                  >
                    <CommentIcon className="w-7 h-7" />
                    <span className="font-mono text-[11px] tabular-nums">
                      {reel.commentsCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`${reel.repostsCount} posting ulang`}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-on-video"
                  >
                    <RepostIcon className="w-7 h-7" />
                    <span className="font-mono text-[11px] tabular-nums">
                      {reel.repostsCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Bagikan ${reel.sharesDisplay}`}
                    onClick={() => setShareReelId(reel.id)}
                    className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-on-video"
                  >
                    <ShareIcon className="w-7 h-7" />
                    <span className="font-mono text-[11px] tabular-nums">
                      {reel.sharesDisplay}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label="Simpan"
                    aria-pressed={reel.isSaved}
                    onClick={() => toggleSaveReel(reel.id)}
                    className="w-[44px] h-[44px] flex items-center justify-center text-on-video"
                  >
                    <BookmarkIcon active={reel.isSaved} className="w-7 h-7" />
                  </button>

                  <button
                    type="button"
                    aria-label="Opsi lainnya"
                    className="w-[44px] h-[44px] flex items-center justify-center text-on-video"
                  >
                    <MoreHorizontalIcon className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />

      <CommentsSheet
        target={
          activeCommentReel
            ? {
                id: activeCommentReel.id,
                kind: "reel",
                username: activeCommentReel.username,
                comments: activeCommentReel.comments,
              }
            : null
        }
        open={Boolean(activeCommentReel)}
        onOpenChange={(open) => {
          if (!open) setCommentReelId(null);
        }}
      />

      <ShareSheet
        target={
          activeShareReel
            ? {
                id: activeShareReel.id,
                kind: "reel",
                username: activeShareReel.username,
                caption: activeShareReel.caption,
              }
            : null
        }
        open={Boolean(activeShareReel)}
        onOpenChange={(open) => {
          if (!open) setShareReelId(null);
        }}
      />
    </MobileShell>
  );
}
