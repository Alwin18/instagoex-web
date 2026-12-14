"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  CloseIcon,
  HeartIcon,
  MoreHorizontalIcon,
  ShareIcon,
} from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import type { StoryItem } from "@/lib/mock-serambi";
import { computePollResults } from "@/lib/serambi-helpers";

const QUICK_REACTIONS = [
  { emoji: "❤️", label: "Reaksi hati" },
  { emoji: "🙌", label: "Reaksi tepuk tangan" },
  { emoji: "🔥", label: "Reaksi api" },
  { emoji: "☕", label: "Reaksi kopi" },
  { emoji: "😍", label: "Reaksi kagum" },
];

type StoryViewerBodyProps = {
  story: StoryItem;
  hasPrevStory: boolean;
  hasNextStory: boolean;
  onPrevStory: () => void;
  onNextStory: () => void;
};

function StoryViewerBody({
  story,
  hasPrevStory,
  hasNextStory,
  onPrevStory,
  onNextStory,
}: StoryViewerBodyProps) {
  const { markStorySeen, likeStorySegment, voteStoryPoll, replyStory } = useSerambi();

  const [segmentIdx, setSegmentIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [liked, setLiked] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [pollVotes, setPollVotes] = useState<Record<string, string>>({});

  const segment = story.segments[segmentIdx] ?? story.segments[0];

  useEffect(() => {
    void markStorySeen(story.username, segment?.id);
  }, [markStorySeen, story.username, segment?.id]);

  function goNext() {
    if (segmentIdx < story.segments.length - 1) {
      setSegmentIdx((prev) => prev + 1);
      return;
    }
    if (hasNextStory) {
      onNextStory();
      return;
    }
    onNextStory();
  }

  function goPrev() {
    if (segmentIdx > 0) {
      setSegmentIdx((prev) => prev - 1);
      return;
    }
    if (hasPrevStory) {
      onPrevStory();
    }
  }

  async function handleReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!replyText.trim() || !segment) return;
    const msg = replyText.trim();
    setReplyText("");
    try {
      await replyStory(segment.id, msg);
      setToast(`Balasan terkirim ke ${story.username}`);
    } catch {
      setToast("Gagal mengirim balasan");
    }
  }

  function handleVote(segmentId: string, optionId: string) {
    setPollVotes((prev) => ({ ...prev, [segmentId]: optionId }));
    void voteStoryPoll(segmentId, optionId);
  }

  const pollResults = segment.poll
    ? computePollResults(segment.poll.options, pollVotes[segment.id])
    : null;

  return (
    <MobileShell viewport="fixed" className="bg-video-scrim relative justify-between">
      {/* Full-screen Story Media */}
      <Image
        src={segment.imageUrl}
        alt={segment.alt}
        fill
        sizes="430px"
        className="object-cover"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-b from-video-scrim/80 via-transparent to-video-scrim/85 pointer-events-none" />

      {/* Tap navigation zones (left 30% prev, right 70% next) */}
      <div
        className="absolute inset-0 z-0 flex"
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        <button
          type="button"
          aria-label="Cerita sebelumnya"
          onClick={goPrev}
          className="w-[30%] h-full cursor-default"
        />
        <button
          type="button"
          aria-label="Cerita berikutnya"
          onClick={goNext}
          className="w-[70%] h-full cursor-default"
        />
      </div>

      {/* Top Segmented Progress + Header */}
      <header className="relative z-10 px-3 pt-3 space-y-2">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${story.segments.length}, minmax(0, 1fr))` }}
          aria-label={`Progres cerita ${segmentIdx + 1} dari ${story.segments.length}`}
        >
          {story.segments.map((seg, idx) => {
            const done = idx < segmentIdx;
            const current = idx === segmentIdx;
            return (
              <div
                key={seg.id}
                className="h-1 rounded-full bg-on-video/35 overflow-hidden"
              >
                <div
                  className={cn(
                    "h-full bg-on-video rounded-full transition-all",
                    done ? "w-full" : current ? "w-2/3" : "w-0"
                  )}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={cn(
                "p-1 rounded-full border-2 bg-video-scrim/40 shrink-0",
                story.isCloseFriend ? "border-clay" : "border-primary"
              )}
            >
              <Avatar className="w-8 h-8 after:hidden">
                <AvatarImage src={story.avatarUrl} alt={story.username} />
                <AvatarFallback className="text-xs bg-muted">
                  {story.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[14px] font-semibold text-on-video truncate">
                {story.username}
              </span>
              {story.isCloseFriend && (
                <span className="px-2 py-0.5 rounded bg-clay text-foreground text-[11px] font-medium shrink-0">
                  Teman Dekat
                </span>
              )}
              <time className="font-mono text-[11px] text-on-video/85 shrink-0 tabular-nums">
                {paused ? "Jeda" : story.timeAgo}
              </time>
            </div>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              aria-label="Opsi cerita"
              className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-on-video hover:bg-on-video/15"
            >
              <MoreHorizontalIcon />
            </button>
            <Link
              href="/"
              aria-label="Tutup cerita"
              className="w-[44px] h-[44px] -mr-1 rounded-md inline-flex items-center justify-center text-on-video hover:bg-on-video/15"
            >
              <CloseIcon />
            </Link>
          </div>
        </div>
      </header>

      {/* Interactive Stickers Stage */}
      <main className="relative z-10 flex-1 px-6 flex flex-col justify-center items-center gap-6 pointer-events-none">
        {segment.music && (
          <div className="pointer-events-auto bg-card/95 border border-border rounded-md px-3 py-2 flex items-center gap-3 max-w-[270px] w-full">
            <Image
              src={segment.music.coverUrl}
              alt={`Sampul lagu ${segment.music.title}`}
              width={40}
              height={40}
              className="w-10 h-10 rounded object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-semibold text-foreground truncate">
                {segment.music.title}
              </div>
              <div className="text-[11px] font-medium text-muted-foreground truncate">
                {segment.music.artist}
              </div>
            </div>
            <div className="flex items-end gap-1 h-4 shrink-0" aria-hidden="true">
              <span className="w-1 h-2 bg-primary rounded-full" />
              <span className="w-1 h-4 bg-primary rounded-full" />
              <span className="w-1 h-3 bg-primary rounded-full" />
            </div>
          </div>
        )}

        {segment.poll && pollResults && (
          <div className="pointer-events-auto bg-card/95 border border-border rounded-md p-4 w-full max-w-[300px] space-y-3">
            <div className="font-title text-[16px] leading-[22px] text-foreground text-center">
              {segment.poll.question}
            </div>
            <div className="space-y-2">
              {pollResults.map((opt) => {
                const chosen = pollVotes[segment.id];
                const isSelected = chosen === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleVote(segment.id, opt.id)}
                    className={cn(
                      "w-full min-h-[44px] relative overflow-hidden rounded-md border px-3 flex items-center justify-between text-left transition-colors duration-120",
                      isSelected ? "border-primary bg-muted" : "border-border bg-card"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute inset-y-0 left-0 pointer-events-none transition-all duration-120",
                        isSelected ? "bg-primary/20" : "bg-muted"
                      )}
                      style={{ width: `${opt.percentage}%` }}
                    />
                    <span className="relative text-[12px] font-medium text-foreground">
                      {opt.label}
                    </span>
                    <span
                      className={cn(
                        "relative font-mono text-[11px] tabular-nums",
                        isSelected ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {opt.percentage}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {toast && (
          <div className="px-3 py-1.5 rounded bg-card/95 border border-border text-[12px] font-medium text-foreground">
            {toast}
          </div>
        )}
      </main>

      {/* Bottom Quick Reactions + Reply Input + Like & Share */}
      <footer className="relative z-10 px-3 pb-[max(16px,env(safe-area-inset-bottom))] pt-2 space-y-2">
        <div className="flex items-center justify-center gap-3" aria-label="Reaksi cepat">
          {QUICK_REACTIONS.map((reaction) => (
            <button
              key={reaction.label}
              type="button"
              aria-label={reaction.label}
              onClick={() => {
                if (segment) {
                  void replyStory(segment.id, reaction.emoji);
                }
                setToast(`Mengirim ${reaction.emoji} ke ${story.username}`);
              }}
              className="w-[44px] h-[44px] rounded-full bg-video-scrim/75 border border-on-video/25 text-on-video flex items-center justify-center text-[16px] hover:bg-video-scrim/90 transition-colors duration-120"
            >
              {reaction.emoji}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <form onSubmit={handleReply} className="flex-1">
            <input
              type="text"
              aria-label={`Kirim pesan ke ${story.username}`}
              placeholder={`Kirim pesan ke ${story.username}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-md bg-video-scrim/60 border border-on-video/35 text-[14px] text-on-video placeholder:text-on-video/80 focus:ring-1 focus:ring-on-video focus:outline-none"
            />
          </form>

          <button
            type="button"
            aria-label="Suka cerita"
            aria-pressed={liked}
            onClick={() => {
              const nextLiked = !liked;
              setLiked(nextLiked);
              if (segment) {
                void likeStorySegment(segment.id, nextLiked);
              }
            }}
            className={cn(
              "w-[44px] h-[44px] rounded-md inline-flex items-center justify-center hover:bg-on-video/15 shrink-0",
              liked ? "text-destructive" : "text-on-video"
            )}
          >
            <HeartIcon active={liked} />
          </button>

          <button
            type="button"
            aria-label="Bagikan cerita"
            onClick={() => setToast("Tautan cerita disalin")}
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-on-video hover:bg-on-video/15 shrink-0"
          >
            <ShareIcon />
          </button>
        </div>
      </footer>
    </MobileShell>
  );
}

/** Screen 06 — Story Viewer full-screen dengan progress segmen, stiker interaktif, & balas cepat. */
export function StoryViewerClient() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { stories, loadStorySegments } = useSerambi();

  const rawUsername = decodeURIComponent(params.username ?? "");

  useEffect(() => {
    if (!rawUsername) return;
    void loadStorySegments(rawUsername);
  }, [rawUsername, loadStorySegments]);

  const storyIdx = stories.findIndex((s) => s.username === rawUsername);
  const effectiveIdx = storyIdx >= 0 ? storyIdx : 0;
  const story = stories[effectiveIdx];

  if (!story || story.segments.length === 0) {
    return (
      <MobileShell viewport="fixed" className="bg-video-scrim items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="text-[13px] text-on-video/85">
            {story ? "Memuat segmen cerita..." : "Cerita tidak tersedia."}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-md bg-card text-foreground text-[13px] font-medium"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </MobileShell>
    );
  }

  return (
    <StoryViewerBody
      key={story.username}
      story={story}
      hasPrevStory={effectiveIdx > 0}
      hasNextStory={effectiveIdx < stories.length - 1}
      onPrevStory={() => router.push(`/stories/${stories[effectiveIdx - 1].username}`)}
      onNextStory={() => {
        if (effectiveIdx < stories.length - 1) {
          router.push(`/stories/${stories[effectiveIdx + 1].username}`);
        } else {
          router.push("/");
        }
      }}
    />
  );
}
