"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import {
  CarouselStackIcon,
  PlaySolidIcon,
  SearchIcon,
} from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import {
  EXPLORE_CATEGORIES,
  EXPLORE_TILES,
  type ExploreTile,
} from "@/lib/mock-serambi";

function ExploreTileCard({
  tile,
  large = false,
}: {
  tile: ExploreTile;
  large?: boolean;
}) {
  return (
    <Link
      href={tile.kind === "reel" ? "/reels" : `/stories/${tile.creator}`}
      className={cn(
        "relative bg-muted rounded-md overflow-hidden block",
        large ? "col-span-2 row-span-2" : "aspect-square"
      )}
    >
      <Image
        src={tile.imageUrl}
        alt={tile.alt}
        fill
        sizes={large ? "280px" : "140px"}
        className="object-cover"
      />
      {tile.kind === "reel" && (
        <span
          aria-label="Video Reels"
          className={cn(
            "absolute top-2 right-2 rounded bg-video-scrim/70 text-on-video flex items-center justify-center",
            large ? "w-7 h-7" : "w-6 h-6"
          )}
        >
          <PlaySolidIcon className={large ? "w-4 h-4" : "w-3.5 h-3.5"} />
        </span>
      )}
      {tile.kind === "carousel" && (
        <span
          aria-label="Karusel foto"
          className="absolute top-2 right-2 w-6 h-6 rounded bg-video-scrim/70 text-on-video flex items-center justify-center"
        >
          <CarouselStackIcon />
        </span>
      )}
    </Link>
  );
}

/** Screen 04 — Cari (Explore Grid Mosaik & Pencarian). */
export default function ExplorePage() {
  const { user } = useSerambi();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Untuk Anda");

  const trimmedQuery = query.trim().toLowerCase();
  const isDefaultMosaic = activeCategory === "Untuk Anda" && trimmedQuery === "";

  const filteredTiles = EXPLORE_TILES.filter((tile) => {
    const matchCategory =
      activeCategory === "Untuk Anda" || tile.category === activeCategory;
    const matchQuery =
      !trimmedQuery ||
      tile.alt.toLowerCase().includes(trimmedQuery) ||
      tile.creator.toLowerCase().includes(trimmedQuery) ||
      tile.category.toLowerCase().includes(trimmedQuery);
    return matchCategory && matchQuery;
  });

  return (
    <MobileShell>
      {/* Search Header + Category Chips */}
      <header className="sticky top-0 z-30 bg-card border-b border-border pt-3 pb-2 space-y-2">
        <div className="px-4">
          <div
            role="search"
            className="flex items-center bg-muted border border-border rounded-md min-h-[44px] px-3 gap-2"
          >
            <SearchIcon className="w-4 h-4 text-muted-foreground shrink-0" />
            <Input
              type="search"
              aria-label="Cari foto, reels, atau kreator"
              placeholder="Cari foto, reels, atau kreator..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 border-0 bg-transparent p-0 text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:ring-0 shadow-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto px-4 no-scrollbar">
          {EXPLORE_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "min-h-[44px] px-4 rounded-md text-[12px] font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-120",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground border border-border hover:bg-muted"
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </header>

      {/* Mosaic Grid */}
      <main className="flex-1 bg-card p-1 space-y-1">
        {isDefaultMosaic ? (
          <>
            {/* Block 1: Large tile on Right */}
            <section aria-label="Blok eksplorasi 1" className="grid grid-cols-3 gap-1">
              <ExploreTileCard tile={EXPLORE_TILES[0]} />
              <ExploreTileCard tile={EXPLORE_TILES[1]} large />
              <ExploreTileCard tile={EXPLORE_TILES[2]} />
            </section>

            {/* Block 2: 3 Standard Tiles */}
            <section aria-label="Blok eksplorasi 2" className="grid grid-cols-3 gap-1">
              <ExploreTileCard tile={EXPLORE_TILES[3]} />
              <ExploreTileCard tile={EXPLORE_TILES[4]} />
              <ExploreTileCard tile={EXPLORE_TILES[5]} />
            </section>

            {/* Block 3: Large tile on Left */}
            <section aria-label="Blok eksplorasi 3" className="grid grid-cols-3 gap-1">
              <ExploreTileCard tile={EXPLORE_TILES[6]} large />
              <ExploreTileCard tile={EXPLORE_TILES[7]} />
              <ExploreTileCard tile={EXPLORE_TILES[8]} />
            </section>

            {/* Block 4: 3 Standard Tiles */}
            <section aria-label="Blok eksplorasi 4" className="grid grid-cols-3 gap-1 pb-2">
              <ExploreTileCard tile={EXPLORE_TILES[9]} />
              <ExploreTileCard tile={EXPLORE_TILES[10]} />
              <ExploreTileCard tile={EXPLORE_TILES[11]} />
            </section>
          </>
        ) : filteredTiles.length > 0 ? (
          <section aria-label="Hasil eksplorasi" className="grid grid-cols-3 gap-1 pb-2">
            {filteredTiles.map((tile) => (
              <ExploreTileCard key={tile.id} tile={tile} />
            ))}
          </section>
        ) : (
          <div className="p-8 text-center">
            <p className="text-[13px] text-muted-foreground">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
            </p>
          </div>
        )}
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />
    </MobileShell>
  );
}
