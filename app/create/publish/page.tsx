"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { MEDIA } from "@/lib/mock-serambi";
import { buildFilterCss } from "@/lib/serambi-helpers";

const HASHTAG_SUGGESTIONS = [
  "#keramikjogja",
  "#kopipagi",
  "#serambilokal",
  "#buatanindonesia",
];

const LOCATION_SUGGESTIONS = ["Yogyakarta", "Studio Keramik", "Kopi Klotok"];

/** Screen 11 — Bagikan Postingan (Caption, tagar, lokasi, musik, audiens, & publish). */
export default function PublishPostPage() {
  const router = useRouter();
  const { createDraft, publishPost } = useSerambi();

  const [caption, setCaption] = useState(
    "Glasir sage pagi ini akhirnya matang sempurna di studio Yogyakarta."
  );
  const [location, setLocation] = useState("Yogyakarta");
  const [audience, setAudience] = useState<"all" | "close_friends">("all");
  const [hideLikes, setHideLikes] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewMedia = createDraft.media[0] ?? {
    url: MEDIA.keramik,
    alt: "Thumbnail postingan",
  };

  const previewFilter = buildFilterCss(
    createDraft.filterId,
    createDraft.filterIntensity
  );
  const titleByMode =
    createDraft.mode === "Cerita"
      ? "Cerita baru"
      : createDraft.mode === "Reels"
        ? "Reels baru"
        : "Postingan baru";

  function appendHashtag(tag: string) {
    if (caption.includes(tag)) return;
    setCaption((prev) => `${prev.trim()} ${tag}`.trim());
  }

  async function handlePublish(status: "published" | "draft" = "published") {
    setErrorMsg(null);
    setPublishing(true);
    try {
      const publishedMode = await publishPost({
        caption,
        location,
        audience,
        hideLikeCount: hideLikes,
        status,
      });
      if (status === "draft") {
        setDraftSaved(true);
        return;
      }
      router.push(publishedMode === "Reels" ? "/reels" : "/");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membagikan unggahan.");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <MobileShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center justify-between">
        <Link
          href="/create/editor"
          aria-label="Kembali ke Editor"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <ChevronLeftIcon />
        </Link>
        <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
          {titleByMode}
        </h1>
        <span className="w-[44px]" aria-hidden="true" />
      </header>

      <main className="flex-1 bg-card flex flex-col justify-between">
        <div>
          {/* Thumbnail + Caption + Hashtag Suggestions */}
          <section className="px-4 py-3 border-b border-border space-y-3">
            <div className="flex items-start gap-3">
              <div className="relative w-20 h-24 rounded-md overflow-hidden border border-border bg-muted shrink-0">
                <Image
                  src={previewMedia.url}
                  alt={previewMedia.alt}
                  fill
                  sizes="80px"
                  className="object-cover"
                  style={previewFilter !== "none" ? { filter: previewFilter } : undefined}
                />
              </div>
              <Textarea
                rows={4}
                aria-label="Tulis keterangan postingan"
                placeholder="Tulis keterangan, cerita di balik foto, atau tagar..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full min-h-[96px] bg-transparent border-0 p-0 text-[14px] leading-[21px] text-foreground placeholder:text-muted-foreground resize-none focus-visible:ring-0 shadow-none"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="Saran tagar">
              {HASHTAG_SUGGESTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => appendHashtag(tag)}
                  className="min-h-[44px] px-2 bg-muted border border-border rounded-md text-[11px] font-medium text-foreground shrink-0 hover:bg-secondary transition-colors duration-120"
                >
                  {tag}
                </button>
              ))}
            </div>
          </section>

          {/* Post Options */}
          <section aria-label="Pengaturan postingan" className="divide-y divide-border border-b border-border">
            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="text-[14px] text-foreground">Tandai orang</span>
              <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
            </button>

            <div className="px-4 py-2 space-y-2">
              <div className="w-full min-h-[44px] flex items-center justify-between">
                <span className="text-[14px] text-foreground">Tambah lokasi</span>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-muted-foreground">{location}</span>
                  <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {LOCATION_SUGGESTIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocation(loc)}
                    className={cn(
                      "min-h-[44px] px-2 border rounded-md text-[11px] font-medium shrink-0 transition-colors duration-120",
                      location === loc
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted border-border text-foreground"
                    )}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="text-[14px] text-foreground">Tambah musik</span>
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-muted-foreground">Sorai · Nadin Amizah</span>
                <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            </button>

            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="text-[14px] text-foreground">Undang kolaborator</span>
              <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
            </button>

            <div className="px-4 py-2 flex items-center justify-between gap-3">
              <span className="text-[14px] text-foreground">Audiens</span>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Pilih audiens">
                <button
                  type="button"
                  role="radio"
                  aria-checked={audience === "all"}
                  onClick={() => setAudience("all")}
                  className={cn(
                    "min-h-[44px] px-3 rounded-md text-[12px] font-medium transition-colors duration-120",
                    audience === "all"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-foreground"
                  )}
                >
                  Semua
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={audience === "close_friends"}
                  onClick={() => setAudience("close_friends")}
                  className={cn(
                    "min-h-[44px] px-3 rounded-md text-[12px] font-medium transition-colors duration-120",
                    audience === "close_friends"
                      ? "bg-clay text-primary-foreground"
                      : "bg-card border border-border text-foreground"
                  )}
                >
                  Teman dekat
                </button>
              </div>
            </div>

            <div className="px-4 py-2 flex items-center justify-between gap-3 min-h-[48px]">
              <label htmlFor="hide-likes-switch" className="text-[14px] text-foreground cursor-pointer">
                Sembunyikan jumlah suka
              </label>
              <Switch
                id="hide-likes-switch"
                checked={hideLikes}
                onCheckedChange={setHideLikes}
              />
            </div>
          </section>
        </div>

        {/* Bottom Publish Actions */}
        <footer className="px-4 py-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-card space-y-2">
          {errorMsg && (
            <p role="alert" className="text-[12px] font-medium text-destructive text-center">
              {errorMsg}
            </p>
          )}
          <Button
            type="button"
            disabled={publishing}
            onClick={() => void handlePublish("published")}
            className="w-full min-h-[44px] h-11 px-4 bg-primary text-primary-foreground rounded-md text-[14px] font-semibold hover:bg-primary/90"
          >
            {publishing ? "Mengunggah..." : "Bagikan"}
          </Button>

          <button
            type="button"
            disabled={publishing}
            onClick={() => void handlePublish("draft")}
            className="w-full min-h-[44px] rounded-md text-muted-foreground hover:text-foreground text-[12px] font-medium inline-flex items-center justify-center"
          >
            {draftSaved ? "Draf tersimpan" : "Simpan draf"}
          </button>
        </footer>
      </main>
    </MobileShell>
  );
}
