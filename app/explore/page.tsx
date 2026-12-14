"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { SearchField } from "@/components/ui/search-field";
import {
  CarouselStackIcon,
  PlaySolidIcon,
} from "@/components/icons/serambi-icons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { apiFetch } from "@/lib/api-client";
import type { ExploreTileDTO, SearchResponseDTO } from "@/lib/api-types";
import { EXPLORE_CATEGORIES } from "@/lib/mock-serambi";

type ExploreTileView = {
  id: string;
  imageUrl: string;
  alt: string;
  kind: "photo" | "carousel" | "reel";
  href: string;
};

const CATEGORY_PARAM_MAP: Record<string, string> = {
  "Untuk Anda": "all",
  Fotografi: "fotografi",
  Kuliner: "kuliner",
  Arsitektur: "arsitektur",
  Kerajinan: "kerajinan",
  Wisata: "wisata",
};

function ExploreTileCard({
  tile,
  large = false,
}: {
  tile: ExploreTileView;
  large?: boolean;
}) {
  return (
    <Link
      href={tile.href}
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
  const { user, isAuthenticated } = useSerambi();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Untuk Anda");
  const [tiles, setTiles] = useState<ExploreTileView[]>([]);
  const [searchUsers, setSearchUsers] = useState<SearchResponseDTO["users"]>([]);
  const [searchTags, setSearchTags] = useState<SearchResponseDTO["tags"]>([]);

  const trimmedQuery = query.trim();

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const catParam = CATEGORY_PARAM_MAP[activeCategory] ?? "all";
    const timer = setTimeout(async () => {
      try {
        if (trimmedQuery) {
          const res = await apiFetch<SearchResponseDTO>(
            `/search?q=${encodeURIComponent(trimmedQuery)}&type=all&limit=24`
          );
          if (cancelled) return;
          setSearchUsers(res.users ?? []);
          setSearchTags(res.tags ?? []);
          setTiles(
            (res.posts ?? []).map((p) => ({
              id: p.id,
              imageUrl: p.thumbnail_url,
              alt: `Hasil pencarian ${trimmedQuery}`,
              kind: (p.tile_kind as ExploreTileView["kind"]) || "photo",
              href: p.tile_kind === "reel" ? "/reels" : "/",
            }))
          );
        } else {
          setSearchUsers([]);
          setSearchTags([]);
          const rows = await apiFetch<ExploreTileDTO[]>(
            `/explore?category=${catParam}&limit=24`
          );
          if (cancelled) return;
          setTiles(
            rows.map((t) => ({
              id: t.target_id,
              imageUrl: t.thumbnail_url,
              alt: `${t.tile_kind} Serambi`,
              kind: t.tile_kind,
              href: t.target_type === "reel" ? "/reels" : "/",
            }))
          );
        }
      } catch {
        // retain current view on transient fetch failure
      }
    }, trimmedQuery ? 200 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeCategory, trimmedQuery, isAuthenticated]);

  const isDefaultMosaic = activeCategory === "Untuk Anda" && trimmedQuery === "" && tiles.length >= 6;

  return (
    <MobileShell>
      {/* Search Header + Category Chips */}
      <header className="sticky top-0 z-30 bg-card border-b border-border pt-3 pb-2 space-y-2">
        <div className="px-4">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Cari foto, reels, atau kreator..."
            ariaLabel="Cari foto, reels, atau kreator"
          />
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
      <main className="flex-1 bg-card p-1 space-y-2">
        {trimmedQuery !== "" && (searchUsers.length > 0 || searchTags.length > 0) && (
          <div className="px-3 py-2 space-y-2 border-b border-border">
            {searchUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-1">
                <div>
                  <div className="text-[13px] font-semibold text-foreground">{u.username}</div>
                  <div className="text-[11px] text-muted-foreground">{u.full_name}</div>
                </div>
              </div>
            ))}
            {searchTags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {searchTags.map((t) => (
                  <button
                    key={t.tag}
                    type="button"
                    onClick={() => setQuery(t.tag)}
                    className="px-2 py-1 rounded bg-muted text-[11px] font-medium text-foreground"
                  >
                    #{t.tag} ({t.posts_count})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {isDefaultMosaic ? (
          <>
            <section aria-label="Blok eksplorasi 1" className="grid grid-cols-3 gap-1">
              {tiles[0] && <ExploreTileCard tile={tiles[0]} />}
              {tiles[1] && <ExploreTileCard tile={tiles[1]} large />}
              {tiles[2] && <ExploreTileCard tile={tiles[2]} />}
            </section>
            <section aria-label="Blok eksplorasi 2" className="grid grid-cols-3 gap-1 pb-2">
              {tiles.slice(3).map((tile) => (
                <ExploreTileCard key={tile.id} tile={tile} />
              ))}
            </section>
          </>
        ) : tiles.length > 0 ? (
          <section aria-label="Hasil eksplorasi" className="grid grid-cols-3 gap-1 pb-2">
            {tiles.map((tile) => (
              <ExploreTileCard key={tile.id} tile={tile} />
            ))}
          </section>
        ) : (
          <div className="p-8 text-center">
            <p className="text-[13px] text-muted-foreground">
              {trimmedQuery
                ? `Tidak ditemukan hasil untuk “${query}”.`
                : "Belum ada konten pada kategori ini."}
            </p>
          </div>
        )}
      </main>

      <BottomNav userAvatarUrl={user.avatarUrl} />
    </MobileShell>
  );
}
