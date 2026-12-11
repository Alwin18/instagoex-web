"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EyeIcon,
  HeartIcon,
  ShareIcon,
  UserPlusIcon,
} from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { MEDIA } from "@/lib/mock-serambi";

type LiveComment = {
  id: string;
  username: string;
  text: string;
};

const INITIAL_LIVE_COMMENTS: LiveComment[] = [
  { id: "lc-1", username: "raka.motret", text: "Warnanya adem banget Nad!" },
  { id: "lc-2", username: "tarilestari", text: "Semangat live-nya!" },
  { id: "lc-3", username: "citra.dapur", text: "Bisa pesan cangkirnya lewat DM?" },
];

/** Screen 12 — Live (Siaran langsung full-screen, komentar disematkan, & konfirmasi akhiri). */
export default function LivePage() {
  const { user } = useSerambi();

  const [seconds, setSeconds] = useState(12 * 60 + 48);
  const [comments, setComments] = useState<LiveComment[]>(INITIAL_LIVE_COMMENTS);
  const [commentInput, setCommentInput] = useState("");
  const [heartsCount, setHeartsCount] = useState(0);
  const [endDialogOpen, setEndDialogOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  function handleSendComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    setComments((prev) => [
      ...prev.slice(-4),
      { id: `lc-${Date.now()}`, username: user.username, text: trimmed },
    ]);
    setCommentInput("");
  }

  return (
    <MobileShell viewport="fixed" className="bg-video-scrim relative justify-between">
      {/* Full-Screen Live Video */}
      <Image
        src={MEDIA.batikStudio}
        alt="Siaran langsung dari studio Yogyakarta"
        fill
        sizes="430px"
        className="object-cover"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-b from-video-scrim/80 via-video-scrim/15 to-video-scrim/90 pointer-events-none" />

      {/* Top Live Header */}
      <header className="relative z-10 px-3 pt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="w-9 h-9 border border-on-video shrink-0 after:hidden">
            <AvatarImage src={user.avatarUrl} alt={user.username} />
            <AvatarFallback className="text-xs bg-muted">NP</AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="text-[12px] font-medium text-on-video truncate">
              {user.username}
            </div>
            <div className="flex items-center gap-1">
              <span className="px-2 py-0.5 rounded bg-destructive text-on-destructive font-mono text-[11px] font-semibold leading-none">
                LIVE
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-video-scrim/75 text-on-video font-mono text-[11px] leading-none tabular-nums">
                <EyeIcon className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{142 + heartsCount}</span>
              </span>
              <span className="font-mono text-[11px] text-on-video tabular-nums">
                {mins}:{secs}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEndDialogOpen(true)}
          className="min-h-[44px] px-3 rounded-md bg-video-scrim/80 border border-on-video/35 text-on-video text-[12px] font-medium shrink-0 hover:bg-video-scrim transition-colors duration-120"
        >
          Akhiri
        </button>
      </header>

      {/* Bottom Live Comments, Floating Hearts & Composer */}
      <footer className="relative z-10 px-3 pb-[max(16px,env(safe-area-inset-bottom))] space-y-2">
        <div className="flex items-end justify-between gap-2">
          <div className="flex-1 min-w-0 space-y-1 bg-video-scrim/60 rounded-md p-2">
            {/* Pinned Comment */}
            <div className="border-b border-on-video/20 pb-1 space-y-0.5">
              <span className="text-[11px] font-medium text-on-video/85 block">
                Disematkan
              </span>
              <p className="text-[13px] leading-[19px] text-on-video text-pretty">
                <span className="font-semibold">{user.username}</span> Bahas glasir sage &amp; tanya jawab keramik!
              </p>
            </div>

            {comments.map((c) => (
              <p key={c.id} className="text-[13px] leading-[19px] text-on-video">
                <span className="font-semibold">{c.username}</span> {c.text}
              </p>
            ))}
          </div>

          {/* Floating Hearts Column */}
          <div className="flex flex-col items-center gap-1 pb-1 shrink-0" aria-hidden="true">
            <HeartIcon active className="w-4 h-4 text-on-video/70" />
            <HeartIcon active className="w-5 h-5 text-destructive mr-2" />
            <HeartIcon active className="w-6 h-6 text-destructive" />
          </div>
        </div>

        {/* Comment Input + Join + Share + Heart */}
        <div className="flex items-center gap-1">
          <form onSubmit={handleSendComment} className="flex-1">
            <input
              type="text"
              aria-label="Tulis komentar siaran langsung"
              placeholder="Tulis komentar..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-md bg-video-scrim/70 border border-on-video/35 text-[13px] text-on-video placeholder:text-on-video/80 focus:ring-1 focus:ring-on-video focus:outline-none"
            />
          </form>

          <button
            type="button"
            aria-label="Minta bergabung"
            className="w-[44px] h-[44px] rounded-md bg-video-scrim/70 border border-on-video/25 text-on-video inline-flex items-center justify-center shrink-0"
          >
            <UserPlusIcon />
          </button>

          <button
            type="button"
            aria-label="Bagikan siaran langsung"
            className="w-[44px] h-[44px] rounded-md bg-video-scrim/70 border border-on-video/25 text-on-video inline-flex items-center justify-center shrink-0"
          >
            <ShareIcon className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label="Kirim suka"
            onClick={() => setHeartsCount((prev) => prev + 1)}
            className="w-[44px] h-[44px] rounded-md bg-video-scrim/70 border border-on-video/25 text-destructive inline-flex items-center justify-center shrink-0"
          >
            <HeartIcon active className="w-5 h-5" />
          </button>
        </div>
      </footer>

      {/* Confirmation Dialog */}
      <Dialog open={endDialogOpen} onOpenChange={setEndDialogOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[360px] bg-card border border-border rounded-md p-4 gap-4"
        >
          <DialogHeader className="gap-1">
            <DialogTitle className="font-title text-[16px] leading-[22px] font-normal text-foreground">
              Akhiri siaran langsung?
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-[19px] text-muted-foreground">
              Semua penonton akan keluar dari ruang siaran ini.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEndDialogOpen(false)}
              className="min-h-[44px] h-11 border border-border rounded-md text-[12px] font-medium"
            >
              Batal
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/" />}
              className="min-h-[44px] h-11 bg-destructive text-on-destructive hover:bg-destructive/90 rounded-md text-[12px] font-semibold"
            >
              Akhiri Live
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MobileShell>
  );
}
