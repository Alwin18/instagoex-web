"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  CameraIcon,
  ChevronDownIcon,
  ComposeIcon,
  SearchIcon,
} from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";

type InboxTab = "Utama" | "Umum" | "Permintaan";

/** Screen 03 — Pesan (Inbox DM, Notes horizontal, Filter Utama/Umum/Permintaan). */
export default function MessagesPage() {
  const { user, notes, updateOwnNote, conversations } = useSerambi();

  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<InboxTab>("Utama");
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState(
    notes.find((n) => n.isOwn)?.text ?? ""
  );

  const requestCount = conversations.filter((c) => c.tab === "Permintaan").length;
  const trimmedQuery = query.trim().toLowerCase();

  const visibleConversations = conversations.filter((chat) => {
    const matchTab = chat.tab === activeTab;
    const matchQuery =
      !trimmedQuery ||
      chat.name.toLowerCase().includes(trimmedQuery) ||
      chat.username.toLowerCase().includes(trimmedQuery) ||
      chat.preview.toLowerCase().includes(trimmedQuery);
    return matchTab && matchQuery;
  });

  function handleSaveNote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateOwnNote(noteDraft);
    setNoteDialogOpen(false);
  }

  return (
    <MobileShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-4 h-[56px] flex items-center justify-between">
        <button
          type="button"
          className="min-h-[44px] inline-flex items-center gap-1 text-foreground"
        >
          <span className="font-headline text-[20px] leading-[26px] tracking-[-0.1px]">
            {user.username}
          </span>
          <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />
        </button>

        <button
          type="button"
          aria-label="Pesan baru"
          className="w-[44px] h-[44px] -mr-2 rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <ComposeIcon />
        </button>
      </header>

      <main className="flex-1 bg-card pb-4">
        {/* Search Field */}
        <div className="px-4 pt-3 pb-2">
          <div
            role="search"
            className="flex items-center bg-muted border border-border rounded-md min-h-[44px] px-3 gap-2"
          >
            <SearchIcon className="w-4 h-4 text-muted-foreground shrink-0" />
            <Input
              type="search"
              aria-label="Cari pesan atau teman"
              placeholder="Cari pesan atau teman..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 border-0 bg-transparent p-0 text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:ring-0 shadow-none"
            />
          </div>
        </div>

        {/* Horizontal Notes Row */}
        <section aria-label="Catatan teman" className="py-3 border-b border-border">
          <div className="flex items-end gap-3 overflow-x-auto px-4 no-scrollbar">
            {notes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  if (note.isOwn) {
                    setNoteDraft(note.text);
                    setNoteDialogOpen(true);
                  }
                }}
                className="flex flex-col items-center gap-1 shrink-0 w-[84px]"
              >
                <div
                  className={cn(
                    "relative border border-border rounded-md px-2 py-1 mb-1 w-full",
                    note.isOwn ? "bg-card" : "bg-muted"
                  )}
                >
                  <span className="text-[11px] font-medium text-foreground block text-center line-clamp-2 leading-tight">
                    {note.text}
                  </span>
                </div>

                <div className="relative">
                  <Avatar className="w-14 h-14 border border-border after:hidden">
                    <AvatarImage src={note.avatarUrl} alt={note.label} />
                    <AvatarFallback className="text-xs bg-muted">
                      {note.label.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {note.isOnline && (
                    <span
                      aria-label="Online"
                      className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-primary border-2 border-card"
                    />
                  )}
                </div>

                <span
                  className={cn(
                    "text-[11px] leading-[14px] font-medium truncate w-full text-center",
                    note.isOwn ? "text-muted-foreground" : "text-foreground"
                  )}
                >
                  {note.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Filter Tabs: Utama, Umum, Permintaan */}
        <div className="px-4 py-2 flex items-center gap-2 border-b border-border">
          {(["Utama", "Umum", "Permintaan"] as InboxTab[]).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "min-h-[44px] px-3 rounded-md text-[12px] font-medium inline-flex items-center justify-center gap-1 transition-colors duration-120",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground border border-border hover:bg-muted"
                )}
              >
                <span>{tab}</span>
                {tab === "Permintaan" && (
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums",
                      active ? "text-primary-foreground" : "text-primary"
                    )}
                  >
                    ({requestCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Chat List */}
        <section aria-label="Daftar percakapan" className="divide-y divide-border">
          {visibleConversations.map((chat) => (
            <div
              key={chat.id}
              className="px-4 py-3 flex items-center gap-3 hover:bg-muted/50 transition-colors duration-120"
            >
              <Link
                href={`/messages/${chat.id}`}
                className="flex items-center gap-3 flex-1 min-w-0"
              >
                <div className="relative shrink-0">
                  <Avatar className="w-12 h-12 border border-border after:hidden">
                    <AvatarImage src={chat.avatarUrl} alt={chat.name} />
                    <AvatarFallback className="text-xs bg-muted">
                      {chat.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {chat.isOnline && (
                    <span
                      aria-label="Online"
                      className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-primary border-2 border-card"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-foreground truncate">
                      {chat.name}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[11px] shrink-0 tabular-nums",
                        chat.unread ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {chat.timeLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-[13px] truncate",
                        chat.unread
                          ? "text-foreground font-medium"
                          : "text-muted-foreground"
                      )}
                    >
                      {chat.preview}
                    </span>
                    {chat.unread && (
                      <span
                        aria-label="Belum dibaca"
                        className="w-2.5 h-2.5 rounded-full bg-primary shrink-0"
                      />
                    )}
                  </div>
                </div>
              </Link>

              <button
                type="button"
                aria-label={`Kirim foto ke ${chat.name}`}
                className="w-[44px] h-[44px] -mr-2 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0"
              >
                <CameraIcon strokeWidth={1.65} />
              </button>
            </div>
          ))}
        </section>
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />

      {/* Edit Own Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[360px] bg-card border border-border rounded-md p-4 gap-4"
        >
          <DialogHeader className="gap-1">
            <DialogTitle className="font-title text-[16px] leading-[22px] font-normal text-foreground">
              Perbarui Catatan
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-[19px] text-muted-foreground">
              Bagikan kabar singkat maksimal 60 karakter untuk teman Anda.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveNote} className="space-y-3">
            <Input
              maxLength={60}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Lagi ngapain hari ini?"
              className="min-h-[44px] h-11 bg-muted border border-border rounded-md px-3 text-[14px]"
            />
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setNoteDialogOpen(false)}
                className="min-h-[44px] h-11 border border-border rounded-md text-[12px] font-medium"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="min-h-[44px] h-11 bg-primary text-primary-foreground rounded-md text-[12px] font-semibold"
              >
                Simpan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </MobileShell>
  );
}
