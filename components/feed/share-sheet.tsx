"use client";

import { useState } from "react";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  CheckIcon,
  CommentIcon,
  LinkIcon,
  PlusCircleIcon,
  SearchIcon,
  UploadShareIcon,
} from "@/components/icons/serambi-icons";
import { SHARE_FRIENDS, type PostItem } from "@/lib/mock-serambi";

type ShareSheetProps = {
  post: PostItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Bottom sheet bagikan postingan ke teman atau kanal eksternal (Screen 14 — Bagikan). */
export function ShareSheet({ post, open, onOpenChange }: ShareSheetProps) {
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(["f-1", "f-2"]);
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!post) return null;

  const filteredFriends = SHARE_FRIENDS.filter((f) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return f.displayName.toLowerCase().includes(q) || f.username.toLowerCase().includes(q);
  });

  function toggleFriend(id: string) {
    setFeedback(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSend() {
    if (selectedIds.length === 0) return;
    setFeedback(`Terkirim ke ${selectedIds.length} teman`);
    setNote("");
  }

  async function handleCopyLink() {
    if (!post) return;
    const url = `${window.location.origin}/?post=${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Tautan disalin");
    } catch {
      setFeedback("Tautan siap dibagikan");
    }
  }

  async function handleWebShare() {
    if (!post) return;
    const url = `${window.location.origin}/?post=${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Postingan ${post.username} di Serambi`,
          text: post.caption,
          url,
        });
        return;
      } catch {
        // user cancelled share
        return;
      }
    }
    await handleCopyLink();
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="w-full max-w-107.5 mx-auto bg-card rounded-t-md border-t border-border p-0 gap-0 max-h-[88dvh] overflow-y-auto flex flex-col"
      >
        <header className="px-4 pt-2 pb-3 space-y-2 border-b border-border">
          <div className="w-10 h-1 rounded-full bg-border mx-auto" aria-hidden="true" />
          <SheetTitle className="font-headline text-[20px] leading-6.5 tracking-[-0.1px] font-normal text-foreground text-center">
            Bagikan
          </SheetTitle>
          <SheetDescription className="sr-only">
            Bagikan postingan {post.username} ke teman atau salin tautan
          </SheetDescription>

          <div
            role="search"
            className="flex items-center bg-muted border border-border rounded-md min-h-11 px-3 gap-2"
          >
            <SearchIcon className="w-4 h-4 text-muted-foreground shrink-0" />
            <Input
              type="search"
              aria-label="Cari teman untuk berbagi"
              placeholder="Cari teman..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 border-0 bg-transparent p-0 text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:ring-0 shadow-none"
            />
          </div>
        </header>

        <div className="px-4 py-4 grid grid-cols-3 gap-3">
          {filteredFriends.map((friend) => {
            const selected = selectedIds.includes(friend.id);
            return (
              <button
                key={friend.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleFriend(friend.id)}
                className="flex flex-col items-center gap-1"
              >
                <div
                  className={cn(
                    "relative p-1 rounded-full bg-card transition-colors duration-tap",
                    selected ? "border-2 border-primary" : "border border-border"
                  )}
                >
                  <Avatar className="w-14 h-14 after:hidden">
                    <AvatarImage src={friend.avatarUrl} alt={friend.displayName} />
                    <AvatarFallback className="text-xs bg-muted">
                      {friend.displayName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {selected && (
                    <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-primary text-primary-foreground border-2 border-card flex items-center justify-center">
                      <CheckIcon />
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-3.5 font-medium text-foreground truncate w-full text-center">
                  {friend.displayName}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-4 pb-4 space-y-2 border-b border-border">
          <Input
            type="text"
            aria-label="Tulis pesan"
            placeholder="Tulis pesan..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full min-h-11 h-11 px-3 bg-muted border border-border rounded-md text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary"
          />
          <Button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleSend}
            className="w-full min-h-11 h-11 px-4 bg-primary text-primary-foreground rounded-md text-[14px] font-semibold hover:bg-primary/90 transition-colors duration-tap ease-out"
          >
            Kirim ({selectedIds.length})
          </Button>
          {feedback && (
            <p className="text-[12px] font-medium text-primary text-center">{feedback}</p>
          )}
        </div>

        <footer className="px-3 py-4 pb-[max(16px,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1 text-center">
          <button
            type="button"
            onClick={() => setFeedback("Ditambahkan ke draf Cerita")}
            className="flex flex-col items-center gap-1"
          >
            <span className="w-11 h-11 rounded-full bg-muted border border-border flex items-center justify-center text-foreground">
              <PlusCircleIcon />
            </span>
            <span className="text-[11px] leading-3.5 font-medium text-foreground">
              Tambah ke cerita
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex flex-col items-center gap-1"
          >
            <span className="w-11 h-11 rounded-full bg-muted border border-border flex items-center justify-center text-foreground">
              <LinkIcon className="w-5 h-5" />
            </span>
            <span className="text-[11px] leading-3.5 font-medium text-foreground">
              Salin tautan
            </span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Lihat postingan ${post.username} di Serambi`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1"
          >
            <span className="w-11 h-11 rounded-full bg-muted border border-border flex items-center justify-center text-foreground">
              <CommentIcon className="w-5 h-5" />
            </span>
            <span className="text-[11px] leading-3.5 font-medium text-foreground">
              WhatsApp
            </span>
          </a>

          <button
            type="button"
            onClick={handleWebShare}
            className="flex flex-col items-center gap-1"
          >
            <span className="w-11 h-11 rounded-full bg-muted border border-border flex items-center justify-center text-foreground">
              <UploadShareIcon />
            </span>
            <span className="text-[11px] leading-3.5 font-medium text-foreground">
              Bagikan lainnya
            </span>
          </button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
