"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import {
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CommentIcon,
  HeartIcon,
  MoreHorizontalIcon,
  RepostIcon,
  ShareIcon,
} from "@/components/icons/serambi-icons";
import { StoryAvatar } from "@/components/ui/story-avatar";
import { formatCountId, type PostItem } from "@/lib/mock-serambi";
import { getCarouselDotIndices } from "@/lib/serambi-helpers";

type PostCardProps = {
  post: PostItem;
  prioritizeLcp?: boolean;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onOpenComments: (post: PostItem) => void;
  onOpenShare: (post: PostItem) => void;
};

/** Kartu postingan feed 4:5 dengan dukungan karusel, double-tap like, dan aksi interaktif. */
export function PostCard({
  post,
  prioritizeLcp = false,
  onToggleLike,
  onToggleSave,
  onOpenComments,
  onOpenShare,
}: PostCardProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const targetSlideRef = useRef<number | null>(null);

  const hasCarousel = post.media.length > 1;
  const visibleDotIndices = hasCarousel
    ? getCarouselDotIndices(post.media.length, slideIdx, 3)
    : [];

  function scrollToSlide(nextIdx: number) {
    const el = carouselRef.current;
    if (!el) return;
    targetSlideRef.current = nextIdx;
    setSlideIdx(nextIdx);
    el.scrollTo({ left: nextIdx * el.clientWidth, behavior: "smooth" });
  }

  function handleCarouselScroll() {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (targetSlideRef.current !== null) {
      if (nextIdx === targetSlideRef.current) {
        targetSlideRef.current = null;
      }
      return;
    }
    if (nextIdx !== slideIdx) setSlideIdx(nextIdx);
  }

  const shortCaption =
    post.caption.length > 110 ? `${post.caption.slice(0, 110)}...` : post.caption;

  return (
    <article className="bg-card border-b border-border">
      {/* Header Post */}
      <div className="px-4 py-2 flex items-center justify-between">
        <Link href={`/stories/${post.username}`} className="flex items-center gap-3 min-w-0">
          <StoryAvatar
            src={post.avatarUrl}
            alt={post.username}
            sizeClass="w-8 h-8"
            ring={post.ring}
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[14px] font-semibold text-foreground leading-tight truncate">
              {post.username}
            </span>
            <span className="text-[11px] font-medium text-muted-foreground leading-tight truncate">
              {post.location}
            </span>
          </div>
        </Link>

        <button
          type="button"
          aria-label="Opsi lainnya"
          className="w-[44px] h-11 -mr-2 rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-tap ease-out"
        >
          <MoreHorizontalIcon />
        </button>
      </div>

      {/* Media 4:5 */}
      <div
        className="group/carousel relative w-full aspect-[4/5] bg-muted overflow-hidden select-none"
        onDoubleClick={() => {
          if (!post.isLiked) onToggleLike(post.id);
        }}
      >
        <div
          ref={carouselRef}
          onScroll={hasCarousel ? handleCarouselScroll : undefined}
          className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {post.media.map((item, idx) => (
            <div key={idx} className="relative w-full h-full shrink-0 snap-center">
              <Image
                src={item.url}
                alt={item.alt}
                fill
                sizes="430px"
                loading={prioritizeLcp && idx === 0 ? "eager" : undefined}
                className="object-cover"
                style={
                  post.filterStyle && post.filterStyle !== "none"
                    ? { filter: post.filterStyle }
                    : undefined
                }
              />
            </div>
          ))}
        </div>

        {hasCarousel && (
          <>
            <div className="absolute top-3 right-3 px-2 py-1 rounded bg-video-scrim/75 text-on-video font-mono text-[11px] leading-3.5 tabular-nums pointer-events-none">
              {slideIdx + 1}/{post.media.length}
            </div>
            {slideIdx > 0 && (
              <button
                type="button"
                onClick={() => scrollToSlide(slideIdx - 1)}
                aria-label="Foto sebelumnya"
                className="hidden [@media(hover:hover)_and_(pointer:fine)]:flex opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-card/90 text-foreground border border-border items-center justify-center hover:bg-card transition-opacity duration-tap"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
            )}
            {slideIdx < post.media.length - 1 && (
              <button
                type="button"
                onClick={() => scrollToSlide(slideIdx + 1)}
                aria-label="Foto berikutnya"
                className="hidden [@media(hover:hover)_and_(pointer:fine)]:flex opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-card/90 text-foreground border border-border items-center justify-center hover:bg-card transition-opacity duration-tap"
              >
                <ChevronRightIcon />
              </button>
            )}
            <div
              className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-video-scrim/25 pointer-events-none"
              aria-label="Indikator halaman foto"
            >
              {visibleDotIndices.map((idx, pos) => {
                const isEdgeOverflow =
                  (pos === 0 && idx > 0) ||
                  (pos === visibleDotIndices.length - 1 &&
                    idx < post.media.length - 1);
                return (
                  <span
                    key={idx}
                    className={cn(
                      "rounded-full transition-[background-color,transform,width,height] duration-300 ease-out",
                      isEdgeOverflow ? "w-1 h-1" : "w-1.5 h-1.5",
                      idx === slideIdx
                        ? "bg-on-video scale-110"
                        : "bg-on-video/45 scale-100"
                    )}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Action Row */}
      <div className="px-2 pt-1 flex items-center justify-between">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Suka"
            aria-pressed={post.isLiked}
            onClick={() => onToggleLike(post.id)}
            className={cn(
              "w-10 h-11 rounded-md inline-flex items-center justify-center hover:bg-muted transition-colors duration-tap",
              post.isLiked ? "text-destructive" : "text-foreground"
            )}
          >
            <HeartIcon active={post.isLiked} />
          </button>

          <button
            type="button"
            aria-label="Komentar"
            onClick={() => onOpenComments(post)}
            className="w-10 h-11 rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-tap"
          >
            <CommentIcon />
          </button>

          <button
            type="button"
            aria-label="Posting ulang"
            className="w-10 h-11 rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-tap"
          >
            <RepostIcon />
          </button>

          <button
            type="button"
            aria-label="Bagikan"
            onClick={() => onOpenShare(post)}
            className="w-10 h-11 rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-tap"
          >
            <ShareIcon />
          </button>
        </div>

        <button
          type="button"
          aria-label="Simpan"
          aria-pressed={post.isSaved}
          onClick={() => onToggleSave(post.id)}
          className={cn(
            "w-11 h-11 rounded-md inline-flex items-center justify-center hover:bg-muted transition-colors duration-tap",
            post.isSaved ? "text-primary" : "text-foreground"
          )}
        >
          <BookmarkIcon active={post.isSaved} />
        </button>
      </div>

      {/* Counts, Caption, Comments Preview, Time */}
      <div className="px-4 pb-4 space-y-1">
        <div className="font-mono text-[13px] leading-4.5 font-medium text-foreground tabular-nums">
          {formatCountId(post.likes)} suka
        </div>

        <p className="text-[14px] leading-5.25 text-foreground text-pretty">
          <span className="font-semibold">{post.username}</span>{" "}
          {captionExpanded || post.caption.length <= 110 ? post.caption : shortCaption}{" "}
          {post.caption.length > 110 && !captionExpanded && (
            <button
              type="button"
              onClick={() => setCaptionExpanded(true)}
              className="min-h-11 inline-flex items-center text-muted-foreground font-medium hover:text-foreground"
            >
              selengkapnya
            </button>
          )}
        </p>

        <button
          type="button"
          onClick={() => onOpenComments(post)}
          className="min-h-11 inline-flex items-center text-[13px] leading-[19px] text-muted-foreground hover:text-foreground"
        >
          Lihat semua {post.commentCount} komentar
        </button>

        {post.topComment && (
          <p className="text-[13px] leading-[19px] text-foreground">
            <span className="font-semibold">{post.topComment.username}</span>{" "}
            {post.topComment.text}
          </p>
        )}

        <time className="block font-mono text-[11px] leading-[14px] text-muted-foreground pt-1 tabular-nums">
          {post.timeAgo}
        </time>
      </div>
    </article>
  );
}
