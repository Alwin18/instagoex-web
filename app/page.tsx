"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  HeartIcon,
  PlusSquareIcon,
  SerambiLogoIcon,
} from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { CommentsSheet } from "@/components/feed/comments-sheet";
import { PostCard } from "@/components/feed/post-card";
import { ShareSheet } from "@/components/feed/share-sheet";
import { useSerambi } from "@/components/providers/serambi-state";
import { StoryAvatar } from "@/components/ui/story-avatar";

/** Screen 01 — Beranda (Home Feed + Stories + Bottom Sheets). */
export default function HomePage() {
  const {
    user,
    stories,
    posts,
    toggleLikePost,
    toggleSavePost,
    unreadNotifications,
  } = useSerambi();

  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [sharePostId, setSharePostId] = useState<string | null>(null);

  const commentPost = posts.find((p) => p.id === commentPostId) ?? null;
  const sharePost = posts.find((p) => p.id === sharePostId) ?? null;

  return (
    <MobileShell>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-3 h-[56px] flex items-center justify-between">
        <Link
          href="/create"
          aria-label="Buat unggahan"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120 ease-out"
        >
          <PlusSquareIcon />
        </Link>

        <div className="flex items-center gap-2">
          <SerambiLogoIcon className="w-5 h-5 text-primary" />
          <span className="font-display text-[24px] leading-[30px] tracking-[-0.2px] text-foreground">
            Serambi
          </span>
        </div>

        <Link
          href="/notifications"
          aria-label="Notifikasi"
          className="relative w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120 ease-out"
        >
          <HeartIcon />
          {unreadNotifications > 0 && (
            <span className="absolute top-2 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-destructive text-on-destructive font-mono text-[11px] font-semibold flex items-center justify-center leading-none tabular-nums">
              {unreadNotifications}
            </span>
          )}
        </Link>
      </header>

      {/* Main Feed */}
      <main className="flex-1 pb-4">
        {/* Stories Row */}
        <section aria-label="Cerita" className="bg-card border-b border-border py-3">
          <div className="flex items-start gap-3 overflow-x-auto px-4 no-scrollbar">
            {stories.map((story) => {
              const ring = story.isOwn
                ? "none"
                : story.seen
                  ? "border"
                  : story.isCloseFriend
                    ? "clay"
                    : "primary";

              const badge = story.isOwn
                ? "add"
                : story.isCloseFriend
                  ? "close-friend"
                  : "none";

              return (
                <Link
                  key={story.username}
                  href={`/stories/${story.username}`}
                  className="flex flex-col items-center gap-1 shrink-0 w-[68px]"
                >
                  <StoryAvatar
                    src={story.avatarUrl}
                    alt={story.displayName}
                    sizeClass="w-14 h-14"
                    ring={ring}
                    badge={badge}
                  />
                  <span
                    className={cn(
                      "text-[11px] leading-[14px] font-medium w-full text-center truncate",
                      story.seen ? "text-muted-foreground" : "text-foreground"
                    )}
                  >
                    {story.displayName}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Feed Posts */}
        {posts.map((post, idx) => (
          <PostCard
            key={post.id}
            post={post}
            prioritizeLcp={idx === 0}
            onToggleLike={toggleLikePost}
            onToggleSave={toggleSavePost}
            onOpenComments={(p) => setCommentPostId(p.id)}
            onOpenShare={(p) => setSharePostId(p.id)}
          />
        ))}
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />

      <CommentsSheet
        target={
          commentPost
            ? {
                id: commentPost.id,
                kind: "post",
                username: commentPost.username,
                comments: commentPost.comments,
              }
            : null
        }
        open={Boolean(commentPost)}
        onOpenChange={(open) => {
          if (!open) setCommentPostId(null);
        }}
      />

      <ShareSheet
        target={
          sharePost
            ? {
                id: sharePost.id,
                username: sharePost.username,
                caption: sharePost.caption,
              }
            : null
        }
        open={Boolean(sharePost)}
        onOpenChange={(open) => {
          if (!open) setSharePostId(null);
        }}
      />
    </MobileShell>
  );
}
