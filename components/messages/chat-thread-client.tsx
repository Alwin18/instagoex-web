"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  CameraIcon,
  ChevronLeftIcon,
  MicIcon,
  PhoneIcon,
  PlaySolidIcon,
  PlusCircleIcon,
  VideoCallIcon,
} from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { serambiWS } from "@/lib/ws-client";

const WAVEFORM_BARS = [
  "h-2",
  "h-4",
  "h-5",
  "h-3",
  "h-6",
  "h-4",
  "h-3",
  "h-5",
  "h-2",
  "h-4",
  "h-2",
];

/** Screen 07 — Ruang Chat (1-on-1 DM Thread & Sticky Composer). */
export function ChatThreadClient() {
  const params = useParams<{ threadId: string }>();
  const { conversations, loadConversationMessages, sendMessage, markConversationRead } = useSerambi();

  const thread =
    conversations.find((c) => c.id === params.threadId) ?? conversations[0];
  const threadId = thread?.id ?? params.threadId;

  const [draft, setDraft] = useState("");
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [peerTyping, setPeerTyping] = useState(false);

  useEffect(() => {
    if (!threadId) return;
    void loadConversationMessages(threadId);
    const room = `conversation:${threadId}`;
    serambiWS.joinRoom(room);
    const unsub = serambiWS.subscribe((ev) => {
      if (ev.event === "typing" && ev.payload?.conversation_id === threadId) {
        setPeerTyping(Boolean(ev.payload.is_typing));
      }
    });
    return () => {
      unsub();
      serambiWS.leaveRoom(room);
    };
  }, [threadId, loadConversationMessages]);

  useEffect(() => {
    if (thread?.unread) {
      void markConversationRead(thread.id);
    }
  }, [markConversationRead, thread?.id, thread?.unread]);

  if (!thread) {
    return (
      <MobileShell viewport="fixed" className="items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="text-[13px] text-muted-foreground">Memuat percakapan...</p>
          <Link href="/messages" className="text-[13px] font-medium text-primary hover:underline">
            Kembali ke Pesan
          </Link>
        </div>
      </MobileShell>
    );
  }

  function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft.trim() || !thread) return;
    const text = draft;
    setDraft("");
    serambiWS.send("typing", { conversation_id: thread.id, is_typing: false });
    void sendMessage(thread.id, text);
  }

  return (
    <MobileShell viewport="fixed">
      {/* Chat Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/messages"
            aria-label="Kembali ke Pesan"
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted shrink-0 transition-colors duration-120"
          >
            <ChevronLeftIcon />
          </Link>

          <div className="relative shrink-0">
            <Avatar className="w-9 h-9 border border-border after:hidden">
              <AvatarImage src={thread.avatarUrl} alt={thread.name} />
              <AvatarFallback className="text-xs bg-muted">
                {thread.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {thread.isOnline && (
              <span
                aria-label="Aktif"
                className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-primary border-2 border-card"
              />
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <span className="text-[14px] font-semibold text-foreground truncate leading-tight">
              {thread.name}
            </span>
            <span className="text-[11px] font-medium text-primary leading-tight">
              {peerTyping
                ? "Sedang mengetik..."
                : thread.isOnline
                  ? "Aktif sekarang"
                  : `@${thread.username}`}
            </span>
          </div>
        </div>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            aria-label="Panggilan suara"
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted"
          >
            <PhoneIcon />
          </button>
          <button
            type="button"
            aria-label="Panggilan video"
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted"
          >
            <VideoCallIcon />
          </button>
        </div>
      </header>

      {/* Message Stream */}
      <main className="flex-1 min-h-0 bg-card px-4 py-3 space-y-3 overflow-y-auto">
        <div className="text-center py-1">
          <span className="font-mono text-[11px] text-muted-foreground bg-muted px-2 py-1 rounded">
            HARI INI
          </span>
        </div>

        {thread.messages.map((msg) => {
          if (msg.sender === "them" && msg.type === "text") {
            return (
              <div key={msg.id} className="flex items-end gap-2 max-w-[82%]">
                <Avatar className="w-7 h-7 shrink-0 after:hidden">
                  <AvatarImage src={thread.avatarUrl} alt="" />
                  <AvatarFallback className="text-[10px]">
                    {thread.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted text-foreground rounded-md px-3 py-2 space-y-1">
                  <p className="text-[14px] leading-[21px] text-pretty">{msg.text}</p>
                  <time className="block font-mono text-[11px] text-muted-foreground text-right tabular-nums">
                    {msg.time}
                  </time>
                </div>
              </div>
            );
          }

          if (msg.sender === "me" && msg.type === "text") {
            return (
              <div key={msg.id} className="flex flex-col items-end">
                <div className="relative max-w-[82%] bg-primary text-primary-foreground rounded-md px-3 py-2 space-y-1">
                  {msg.replyQuote && (
                    <div className="bg-foreground/15 border-l-2 border-primary-foreground rounded px-2 py-1">
                      <div className="text-[11px] font-medium text-primary-foreground">
                        Membalas {msg.replyQuote.senderName}
                      </div>
                      <div className="text-[13px] text-primary-foreground truncate">
                        {msg.replyQuote.text}
                      </div>
                    </div>
                  )}
                  <p className="text-[14px] leading-[21px] text-pretty">{msg.text}</p>
                  <time className="block font-mono text-[11px] text-primary-foreground text-right tabular-nums">
                    {msg.time}
                  </time>
                  {msg.reaction && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-card border border-border text-foreground font-mono text-[11px] -mb-3">
                      {msg.reaction}
                    </span>
                  )}
                </div>
              </div>
            );
          }

          if (msg.type === "photo" && msg.photoUrl) {
            return (
              <div key={msg.id} className="flex items-end gap-2 max-w-[72%] pt-2">
                <Avatar className="w-7 h-7 shrink-0 after:hidden">
                  <AvatarImage src={thread.avatarUrl} alt="" />
                  <AvatarFallback className="text-[10px]">
                    {thread.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted p-1 rounded-md border border-border space-y-1">
                  <div className="relative w-48 h-56 rounded overflow-hidden">
                    <Image
                      src={msg.photoUrl}
                      alt={msg.photoAlt ?? "Foto lampiran"}
                      fill
                      sizes="192px"
                      className="object-cover"
                    />
                  </div>
                  <time className="block font-mono text-[11px] text-muted-foreground px-1 text-right tabular-nums">
                    {msg.time}
                  </time>
                </div>
              </div>
            );
          }

          if (msg.type === "voice") {
            const playing = playingVoiceId === msg.id;
            return (
              <div key={msg.id} className="flex items-end gap-2 max-w-[80%]">
                <Avatar className="w-7 h-7 shrink-0 after:hidden">
                  <AvatarImage src={thread.avatarUrl} alt="" />
                  <AvatarFallback className="text-[10px]">
                    {thread.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted text-foreground rounded-md px-3 py-2 flex items-center gap-2 w-60">
                  <button
                    type="button"
                    aria-label={playing ? "Jeda pesan suara" : "Putar pesan suara"}
                    onClick={() => setPlayingVoiceId(playing ? null : msg.id)}
                    className="w-[44px] h-[44px] -ml-2 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0"
                  >
                    <PlaySolidIcon className="w-4 h-4 ml-0.5" />
                  </button>
                  <div className="flex-1 flex items-center gap-1 h-6" aria-hidden="true">
                    {WAVEFORM_BARS.map((heightClass, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          "w-1 rounded-full transition-colors",
                          heightClass,
                          idx < (playing ? 9 : 6) ? "bg-primary" : "bg-accent"
                        )}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground shrink-0 tabular-nums">
                    {msg.voiceDuration}
                  </span>
                </div>
              </div>
            );
          }

          if (msg.type === "post_share" && msg.sharedPost) {
            return (
              <div key={msg.id} className="flex flex-col items-end space-y-1">
                <Link
                  href="/"
                  className="w-56 bg-card border border-border rounded-md overflow-hidden block"
                >
                  <div className="px-2 py-1 flex items-center gap-1 border-b border-border">
                    <Avatar className="w-5 h-5 after:hidden">
                      <AvatarImage src={msg.sharedPost.authorAvatar} alt="" />
                      <AvatarFallback className="text-[8px]">SR</AvatarFallback>
                    </Avatar>
                    <span className="text-[11px] font-medium text-foreground truncate">
                      {msg.sharedPost.author}
                    </span>
                  </div>
                  <div className="relative w-full h-36 bg-muted">
                    <Image
                      src={msg.sharedPost.imageUrl}
                      alt={msg.sharedPost.caption}
                      fill
                      sizes="224px"
                      className="object-cover"
                    />
                  </div>
                  <div className="px-2 py-1">
                    <p className="text-[13px] text-foreground truncate">
                      {msg.sharedPost.caption}
                    </p>
                  </div>
                </Link>
                {msg.seen && (
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Dilihat
                  </span>
                )}
              </div>
            );
          }

          return null;
        })}
      </main>

      {/* Composer (No bottom tab bar) */}
      <footer className="sticky bottom-0 z-30 bg-card border-t border-border px-2 py-2 pb-[max(8px,env(safe-area-inset-bottom))]">
        <form onSubmit={handleSend} className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Kamera"
            className="w-[44px] h-[44px] rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center shrink-0"
          >
            <CameraIcon />
          </button>

          <Input
            type="text"
            aria-label="Tulis pesan"
            placeholder="Tulis pesan..."
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              serambiWS.send("typing", {
                conversation_id: thread.id,
                is_typing: e.target.value.trim().length > 0,
              });
            }}
            className="flex-1 min-w-0 min-h-[44px] h-11 px-3 bg-muted border border-border rounded-md text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary"
          />

          <button
            type="button"
            aria-label="Pesan suara"
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted shrink-0"
          >
            <MicIcon />
          </button>

          <button
            type="button"
            aria-label="Lampiran galeri dan stiker"
            className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted shrink-0"
          >
            <PlusCircleIcon strokeWidth={1.8} />
          </button>
        </form>
      </footer>
    </MobileShell>
  );
}
