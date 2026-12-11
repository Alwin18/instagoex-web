"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  ChevronLeftIcon,
  FilterLensIcon,
  MusicNoteIcon,
  SlidersIcon,
  SmileStickerIcon,
  TextTypeIcon,
} from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { EDITOR_FILTERS, MEDIA } from "@/lib/mock-serambi";

type EditorTool = "Filter" | "Edit" | "Musik" | "Teks" | "Stiker";

/** Screen 10 — Editor (Filter preset, slider intensitas, & tool bar bawah). */
export default function EditorPage() {
  const { createDraft, updateCreateDraft } = useSerambi();
  const [activeTool, setActiveTool] = useState<EditorTool>("Filter");

  const previewMedia = createDraft.media[0] ?? {
    url: MEDIA.keramik,
    alt: "Pratinjau edit foto",
  };
  const selectedFilter =
    EDITOR_FILTERS.find((f) => f.id === createDraft.filterId) ?? EDITOR_FILTERS[1];

  const intensityRatio = createDraft.filterIntensity / 100;
  const computedFilter =
    selectedFilter.id === "asli"
      ? "none"
      : selectedFilter.id === "kertas"
        ? `grayscale(${intensityRatio}) contrast(${1 + intensityRatio * 0.08})`
        : selectedFilter.id === "senja"
          ? `sepia(${intensityRatio * 0.35}) brightness(${1 + intensityRatio * 0.04})`
          : selectedFilter.id === "teduh"
            ? `saturate(${1 - intensityRatio * 0.35})`
            : selectedFilter.id === "bumi"
              ? `contrast(${1 + intensityRatio * 0.14}) saturate(${1 - intensityRatio * 0.1})`
              : `contrast(${1 + intensityRatio * 0.05}) sepia(${intensityRatio * 0.12})`;

  const tools: { id: EditorTool; icon: typeof FilterLensIcon }[] = [
    { id: "Filter", icon: FilterLensIcon },
    { id: "Edit", icon: SlidersIcon },
    { id: "Musik", icon: MusicNoteIcon },
    { id: "Teks", icon: TextTypeIcon },
    { id: "Stiker", icon: SmileStickerIcon },
  ];

  return (
    <MobileShell>
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center justify-between">
        <Link
          href="/create"
          aria-label="Kembali"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <ChevronLeftIcon />
        </Link>

        <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
          Edit
        </h1>

        <Button
          nativeButton={false}
          render={<Link href="/create/publish" />}
          className="min-h-[44px] h-11 px-4 bg-primary text-primary-foreground rounded-md text-[14px] font-semibold hover:bg-primary/90"
        >
          Lanjut
        </Button>
      </header>

      {/* Media Preview + Controls */}
      <main className="flex-1 bg-card flex flex-col justify-between">
        <div
          className={cn(
            "relative w-full bg-muted overflow-hidden border-b border-border",
            createDraft.aspect === "4:5" ? "aspect-[4/5]" : "aspect-square"
          )}
        >
          <Image
            src={previewMedia.url}
            alt={previewMedia.alt}
            fill
            sizes="430px"
            className="object-cover transition-[filter] duration-120"
            style={{ filter: computedFilter }}
            priority
          />
        </div>

        <div>
          {/* Adjustment Slider */}
          <section
            aria-label="Penyesuaian intensitas filter"
            className="px-4 py-3 border-b border-border space-y-1"
          >
            <div className="flex items-center justify-between">
              <label
                htmlFor="filter-slider"
                className="text-[12px] font-medium text-foreground"
              >
                Intensitas {activeTool} · {selectedFilter.label}
              </label>
              <span className="font-mono text-[11px] text-foreground tabular-nums">
                +{createDraft.filterIntensity}
              </span>
            </div>
            <div className="min-h-[44px] flex items-center">
              <input
                id="filter-slider"
                type="range"
                min={0}
                max={100}
                value={createDraft.filterIntensity}
                onChange={(e) =>
                  updateCreateDraft({ filterIntensity: Number(e.target.value) })
                }
                className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
              />
            </div>
          </section>

          {/* Horizontal Filter Thumbnails */}
          <section aria-label="Pilihan filter" className="py-3 border-b border-border">
            <div className="flex items-start gap-3 overflow-x-auto px-4 no-scrollbar">
              {EDITOR_FILTERS.map((preset) => {
                const selected = preset.id === selectedFilter.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateCreateDraft({ filterId: preset.id })}
                    className="flex flex-col items-center gap-1 shrink-0"
                  >
                    <div
                      className={cn(
                        "relative w-16 h-16 rounded-md overflow-hidden bg-card",
                        selected ? "border-2 border-primary p-1" : "border border-border"
                      )}
                    >
                      <div className="relative w-full h-full rounded-sm overflow-hidden">
                        <Image
                          src={previewMedia.url}
                          alt={`Filter ${preset.label}`}
                          fill
                          sizes="64px"
                          className={cn("object-cover", preset.thumbClass)}
                        />
                      </div>
                    </div>
                    <span
                      className={cn(
                        "text-[11px] leading-[14px] font-medium",
                        selected ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Tool Row (No bottom tab bar) */}
      <footer className="sticky bottom-0 z-30 bg-card border-t border-border px-1 py-1 grid grid-cols-5 items-center pb-[max(4px,env(safe-area-inset-bottom))]">
        {tools.map(({ id, icon: Icon }) => {
          const active = activeTool === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTool(id)}
              className={cn(
                "min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-md transition-colors duration-120",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] leading-[14px] font-medium">{id}</span>
            </button>
          );
        })}
      </footer>
    </MobileShell>
  );
}
