"use client";

import { useEffect, useState, type FormEvent } from "react";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ChevronDownIcon,
  HeartIcon,
  ImageIcon,
  PinIcon,
} from "@/components/icons/serambi-icons";
import { useSerambi } from "@/components/providers/serambi-state";
import type { CommentItem } from "@/lib/mock-serambi";

export type CommentsTarget = {
  id: string;
  kind: "post" | "reel";
  username: string;
  comments: CommentItem[];
};

type CommentsSheetProps = {
  target: CommentsTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const QUICK_EMOJIS = ["❤️", "🙌", "🔥", "👏", "😍", "☕"];

/** Bottom sheet komentar berulir untuk Feed maupun Reels (Screen 13 — Komentar). */
export function CommentsSheet({ target, open, onOpenChange }: CommentsSheetProps) {
  const { user, loadComments, addComment, toggleLikeComment } = useSerambi();
  const [sortBy, setSortBy] = useState<"Terpopuler" | "Terbaru">("Terpopuler");
  const [draft, setDraft] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ id: string; username: string } | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

  const targetId = target?.id;
  const targetKind = target?.kind;

  useEffect(() => {
    if (!open || !targetId || !targetKind) return;
    void loadComments(targetKind, targetId, sortBy === "Terbaru" ? "newest" : "top");
  }, [open, targetId, targetKind, sortBy, loadComments]);

  if (!target) return null;

  const sortedComments = target.comments;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!target || !draft.trim()) return;
    const text = draft;
    const parentId = replyingTo?.id;
    setDraft("");
    setReplyingTo(null);
    await addComment(target.kind, target.id, text, parentId);
    if (parentId) {
      setExpandedReplies((prev) => ({ ...prev, [parentId]: true }));
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="w-full max-w-107.5 mx-auto bg-card rounded-t-md border-t border-border p-0 gap-0 max-h-[65dvh] flex flex-col"
      >
        <header className="px-4 pt-2 pb-3 border-b border-border space-y-2 shrink-0">
          <div className="w-10 h-1 rounded-full bg-border mx-auto" aria-hidden="true" />
          <div className="flex items-center justify-between">
            <SheetTitle className="font-headline text-[20px] leading-6.5 tracking-[-0.1px] font-normal text-foreground">
              Komentar
            </SheetTitle>
            <SheetDescription className="sr-only">
              Daftar komentar untuk unggahan {target.username}
            </SheetDescription>
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) => (prev === "Terpopuler" ? "Terbaru" : "Terpopuler"))
              }
              className="min-h-11 px-2 rounded-md inline-flex items-center gap-1 text-foreground hover:bg-muted transition-colors duration-tap ease-out"
            >
              <span className="text-[12px] font-medium">{sortBy}</span>
              <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-4">
          {sortedComments.map((comment) => {
            const isRepliesOpen = expandedReplies[comment.id] ?? true;

            return (
              <article key={comment.id} className="space-y-3">
                <div className="flex items-start gap-3">
                  <Avatar className="w-9 h-9 shrink-0 mt-1 after:hidden">
                    <AvatarImage src={comment.avatarUrl} alt={comment.username} />
                    <AvatarFallback className="text-xs bg-muted">
                      {comment.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0 space-y-1">
                    {comment.isPinned && (
                      <div className="flex items-center gap-1 text-primary">
                        <PinIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] font-medium">Disematkan</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14px] leading-5 font-semibold text-foreground">
                        {comment.username}
                      </span>
                      {comment.isCreator && (
                        <span className="px-2 py-0.5 rounded bg-muted text-foreground text-[11px] font-medium">
                          Kreator
                        </span>
                      )}
                      <time className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {comment.timeAgo}
                      </time>
                    </div>

                    <p className="text-[13px] leading-4.75 text-foreground text-pretty">
                      {comment.content}
                    </p>

                    <div className="flex items-center gap-3 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setReplyingTo({ id: comment.id, username: comment.username })
                        }
                        className="min-h-11 inline-flex items-center text-muted-foreground text-[11px] font-medium hover:text-foreground"
                      >
                        Balas
                      </button>

                      {comment.replies.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedReplies((prev) => ({
                              ...prev,
                              [comment.id]: !isRepliesOpen,
                            }))
                          }
                          className="min-h-11 inline-flex items-center text-primary text-[11px] font-medium"
                        >
                          {isRepliesOpen
                            ? "Sembunyikan balasan"
                            : `Lihat balasan (${comment.replies.length})`}
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLikeComment(target.kind, target.id, comment.id)}
                    aria-label={`Suka komentar ${comment.username}`}
                    className={cn(
                      "min-w-11 min-h-11 -mr-2 flex flex-col items-center justify-center shrink-0 transition-colors duration-tap",
                      comment.isLiked ? "text-destructive" : "text-muted-foreground hover:text-destructive"
                    )}
                  >
                    <HeartIcon active={comment.isLiked} className="w-4 h-4" />
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {comment.likes}
                    </span>
                  </button>
                </div>

                {comment.replies.length > 0 && isRepliesOpen && (
                  <div className="ml-6 pl-3 border-l border-border space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-2">
                        <Avatar className="w-7 h-7 shrink-0 mt-1 after:hidden">
                          <AvatarImage src={reply.avatarUrl} alt={reply.username} />
                          <AvatarFallback className="text-[10px] bg-muted">
                            {reply.username.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[12px] font-medium text-foreground">
                              {reply.username}
                            </span>
                            {reply.isCreator && (
                              <span className="px-2 py-0.5 rounded bg-muted text-foreground text-[11px] font-medium">
                                Kreator
                              </span>
                            )}
                            <time className="font-mono text-[11px] text-muted-foreground tabular-nums">
                              {reply.timeAgo}
                            </time>
                          </div>
                          <p className="text-[13px] leading-4.75 text-foreground text-pretty">
                            {reply.content}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleLikeComment(target.kind, target.id, reply.id)}
                          aria-label={`Suka balasan ${reply.username}`}
                          className={cn(
                            "min-w-11 min-h-11 -mr-2 flex flex-col items-center justify-center shrink-0 transition-colors duration-tap",
                            reply.isLiked ? "text-destructive" : "text-muted-foreground hover:text-destructive"
                          )}
                        >
                          <HeartIcon active={reply.isLiked} className="w-4 h-4" />
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {reply.likes}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <footer className="border-t border-border bg-card px-4 pt-2 pb-[max(16px,env(safe-area-inset-bottom))] space-y-2 shrink-0">
          {replyingTo && (
            <div className="flex items-center justify-between text-[12px] text-muted-foreground bg-muted px-3 py-1 rounded">
              <span>
                Membalas <strong className="text-foreground">@{replyingTo.username}</strong>
              </span>
              <button
                type="button"
                onClick={() => setReplyingTo(null)}
                className="text-primary font-medium"
              >
                Batal
              </button>
            </div>
          )}

          <div className="flex items-center justify-between" aria-label="Baris emoji cepat">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setDraft((prev) => `${prev}${emoji}`)}
                className="w-11 h-11 rounded-md hover:bg-muted flex items-center justify-center text-[16px] transition-colors duration-tap"
              >
                {emoji}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Avatar className="w-8 h-8 shrink-0 after:hidden">
              <AvatarImage src={user.avatarUrl} alt={user.fullName} />
              <AvatarFallback className="text-xs bg-muted">NP</AvatarFallback>
            </Avatar>

            <div className="flex-1 flex items-center bg-muted border border-border rounded-md min-h-11 pl-3 pr-1 gap-1">
              <Input
                type="text"
                aria-label="Tambahkan komentar"
                placeholder="Tambahkan komentar..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="h-10 border-0 bg-transparent p-0 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:ring-0 shadow-none"
              />
              <button
                type="button"
                aria-label="Lampirkan foto"
                className="w-11 h-11 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0"
              >
                <ImageIcon />
              </button>
              <button
                type="button"
                aria-label="Pilih GIF"
                className="w-11 h-11 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0"
              >
                <span className="font-mono text-[11px] border border-muted-foreground rounded px-1">
                  GIF
                </span>
              </button>
            </div>
          </form>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
