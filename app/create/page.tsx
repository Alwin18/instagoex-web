"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  CameraIcon,
  CarouselStackIcon,
  ChevronDownIcon,
  CloseIcon,
  ExpandRatioIcon,
} from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import {
  useSerambi,
  type CreateContentMode,
} from "@/components/providers/serambi-state";
import { GALLERY_MEDIA_ITEMS } from "@/lib/mock-serambi";

type CreateTabMode = CreateContentMode | "Live";

/** Screen 09 — Buat Postingan (Galeri 3 kolom, multi-select bernomor, toggle rasio & mode). */
export default function CreatePage() {
  const router = useRouter();
  const { createDraft, updateCreateDraft } = useSerambi();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [gallery, setGallery] = useState(GALLERY_MEDIA_ITEMS);
  const [multiSelect, setMultiSelect] = useState(true);
  const [selectedUrls, setSelectedUrls] = useState<string[]>(() =>
    createDraft.media.map((m) => m.url)
  );
  const [mode, setMode] = useState<CreateContentMode>(createDraft.mode);
  const [filesMap, setFilesMap] = useState<Record<string, File>>(() => createDraft.files ?? {});
  const createdBlobsRef = useRef<string[]>([]);
  const keptUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const createdBlobs = createdBlobsRef;
    return () => {
      for (const url of createdBlobs.current) {
        if (!keptUrlsRef.current.includes(url)) {
          URL.revokeObjectURL(url);
        }
      }
    };
  }, []);

  const primaryPreview =
    gallery.find((g) => g.url === selectedUrls[0]) ?? gallery[0];

  function handleSelectTile(url: string) {
    if (!multiSelect) {
      setSelectedUrls([url]);
      return;
    }

    setSelectedUrls((prev) => {
      if (prev.includes(url)) {
        return prev.length > 1 ? prev.filter((item) => item !== url) : prev;
      }
      return [...prev, url];
    });
  }

  function handleLocalFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const uploaded = Array.from(files).map((file, idx) => {
      const url = URL.createObjectURL(file);
      createdBlobsRef.current.push(url);
      return {
        id: `local-${Date.now()}-${idx}`,
        url,
        alt: file.name,
        file,
      };
    });

    setFilesMap((prev) => {
      const next = { ...prev };
      for (const item of uploaded) {
        next[item.url] = item.file;
      }
      return next;
    });
    setGallery((prev) => [...uploaded.map(({ id, url, alt }) => ({ id, url, alt })), ...prev]);
    setSelectedUrls(uploaded.map((u) => u.url));
  }

  function handleNext() {
    const chosenMedia = selectedUrls
      .map((url) => gallery.find((item) => item.url === url))
      .filter((item): item is (typeof gallery)[number] => Boolean(item))
      .map(({ url, alt }) => ({ url, alt }));

    const finalMedia =
      chosenMedia.length > 0
        ? chosenMedia
        : [{ url: primaryPreview.url, alt: primaryPreview.alt }];
    keptUrlsRef.current = finalMedia.map((m) => m.url);

    updateCreateDraft({
      mode,
      media: finalMedia,
      files: filesMap,
    });
    router.push("/create/editor");
  }

  const headerTitle =
    mode === "Cerita"
      ? "Cerita baru"
      : mode === "Reels"
        ? "Reels baru"
        : "Postingan baru";

  return (
    <MobileShell>
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center justify-between">
        <Link
          href="/"
          aria-label="Tutup"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <CloseIcon />
        </Link>

        <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
          {headerTitle}
        </h1>

        <Button
          type="button"
          onClick={handleNext}
          className="min-h-[44px] h-11 px-4 bg-primary text-primary-foreground rounded-md text-[14px] font-semibold hover:bg-primary/90"
        >
          Lanjut
        </Button>
      </header>

      {/* Large Media Preview */}
      <div
        className={cn(
          "relative w-full bg-muted overflow-hidden transition-all duration-120",
          createDraft.aspect === "4:5" ? "aspect-[4/5]" : "aspect-square"
        )}
      >
        <Image
          src={primaryPreview.url}
          alt={primaryPreview.alt}
          fill
          sizes="430px"
          className="object-cover"
          priority
        />
        <button
          type="button"
          aria-label="Ubah rasio bingkai"
          onClick={() =>
            updateCreateDraft({
              aspect: createDraft.aspect === "1:1" ? "4:5" : "1:1",
            })
          }
          className="absolute bottom-3 left-3 w-[44px] h-[44px] rounded-full bg-video-scrim/75 text-on-video flex items-center justify-center hover:bg-video-scrim/90 transition-colors duration-120"
        >
          <ExpandRatioIcon />
        </button>
      </div>

      {/* Album Picker + Multi-select + Camera Shortcut */}
      <div className="bg-card border-y border-border px-4 py-1 flex items-center justify-between">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[44px] inline-flex items-center gap-1 text-foreground"
        >
          <span className="text-[14px] font-semibold">Terbaru</span>
          <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={multiSelect}
            onClick={() => {
              setMultiSelect((prev) => !prev);
              if (multiSelect && selectedUrls.length > 1) {
                setSelectedUrls([selectedUrls[0]]);
              }
            }}
            className={cn(
              "min-h-[44px] px-3 rounded-md inline-flex items-center gap-1 text-[12px] font-medium transition-colors duration-120",
              multiSelect
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground border border-border"
            )}
          >
            <CarouselStackIcon className="w-4 h-4" />
            <span>Pilih beberapa</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleLocalFiles}
            className="hidden"
          />
          <button
            type="button"
            aria-label="Buka kamera"
            onClick={() => fileInputRef.current?.click()}
            className="w-[44px] h-[44px] rounded-md bg-muted border border-border inline-flex items-center justify-center text-foreground hover:bg-secondary transition-colors duration-120"
          >
            <CameraIcon />
          </button>
        </div>
      </div>

      {/* 3-Column Gallery */}
      <main className="flex-1 bg-card p-1 grid grid-cols-3 gap-1 content-start">
        {gallery.map((item) => {
          const order = selectedUrls.indexOf(item.url);
          const isSelected = order !== -1;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTile(item.url)}
              aria-label={isSelected ? `Foto ${order + 1} dipilih` : `Pilih ${item.alt}`}
              className={cn(
                "relative aspect-square rounded-md overflow-hidden bg-muted",
                isSelected && "ring-2 ring-primary"
              )}
            >
              <Image
                src={item.url}
                alt={item.alt}
                fill
                sizes="140px"
                className="object-cover"
              />
              {isSelected && (
                <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground font-mono text-[11px] flex items-center justify-center tabular-nums">
                  {order + 1}
                </span>
              )}
            </button>
          );
        })}
      </main>

      {/* Mode Switch Footer (No bottom tab bar) */}
      <footer
        className="sticky bottom-0 z-30 bg-card border-t border-border px-4 py-1 flex items-center justify-around pb-[max(4px,env(safe-area-inset-bottom))]"
        role="tablist"
        aria-label="Mode pembuatan"
      >
        {(["Postingan", "Cerita", "Reels", "Live"] as CreateTabMode[]).map((tab) => {
          if (tab === "Live") {
            return (
              <Link
                key={tab}
                href="/live"
                role="tab"
                aria-selected={false}
                className="min-h-[44px] px-2 inline-flex flex-col items-center justify-center text-[12px] font-medium border-b-2 border-transparent text-muted-foreground hover:text-foreground transition-colors duration-120"
              >
                {tab}
              </Link>
            );
          }
          const active = mode === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(tab)}
              className={cn(
                "min-h-[44px] px-2 inline-flex flex-col items-center justify-center text-[12px] font-medium border-b-2 transition-colors duration-120",
                active
                  ? "text-primary border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              )}
            >
              {tab}
            </button>
          );
        })}
      </footer>
    </MobileShell>
  );
}
