"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  BanIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  KeyIcon,
  LockIcon,
  LogOutIcon,
  StarIcon,
  UserTagIcon,
} from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";

/** Screen 16B — Pengaturan Akun & Privasi sesuai Design System Serambi. */
export default function SettingsPage() {
  const router = useRouter();
  const { user, updateUser } = useSerambi();
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <MobileShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center gap-2">
        <Link
          href="/profile"
          aria-label="Kembali ke Profil"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <ChevronLeftIcon />
        </Link>
        <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
          Pengaturan
        </h1>
      </header>

      <main className="flex-1 bg-card divide-y divide-border">
        {/* Akun */}
        <section aria-label="Akun" className="py-3">
          <h2 className="px-4 pb-2 font-title text-[16px] leading-[22px] text-foreground">
            Akun
          </h2>
          <div className="divide-y divide-border">
            <Link
              href="/profile/edit"
              className="min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="flex items-center gap-3 text-[14px] text-foreground">
                <UserTagIcon className="w-5 h-5 text-muted-foreground" />
                <span>Edit profil</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground" />
            </Link>

            <div className="min-h-[48px] px-4 flex items-center justify-between gap-3">
              <label
                htmlFor="private-account-switch"
                className="flex items-center gap-3 text-[14px] text-foreground cursor-pointer"
              >
                <LockIcon className="text-muted-foreground" />
                <span>Privasi akun (Akun privat)</span>
              </label>
              <Switch
                id="private-account-switch"
                checked={user.isPrivate}
                onCheckedChange={(checked) => updateUser({ isPrivate: checked })}
              />
            </div>

            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="flex items-center gap-3 text-[14px] text-foreground">
                <StarIcon className="w-5 h-5 text-clay" />
                <span>Teman Dekat (14 orang)</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground" />
            </button>

            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="flex items-center gap-3 text-[14px] text-foreground">
                <BookmarkIcon className="w-5 h-5 text-muted-foreground" />
                <span>Postingan tersimpan</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground" />
            </button>
          </div>
        </section>

        {/* Keamanan & Aktivitas */}
        <section aria-label="Keamanan dan Aktivitas" className="py-3">
          <h2 className="px-4 pb-2 font-title text-[16px] leading-[22px] text-foreground">
            Keamanan &amp; Aktivitas
          </h2>
          <div className="divide-y divide-border">
            <Link
              href="/notifications"
              className="min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="flex items-center gap-3 text-[14px] text-foreground">
                <HeartIcon className="w-5 h-5 text-muted-foreground" />
                <span>Notifikasi</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground" />
            </Link>

            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="flex items-center gap-3 text-[14px] text-foreground">
                <KeyIcon className="text-muted-foreground" />
                <span>Ubah kata sandi</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground" />
            </button>

            <button
              type="button"
              className="w-full min-h-[48px] px-4 flex items-center justify-between hover:bg-muted/50 transition-colors duration-120"
            >
              <span className="flex items-center gap-3 text-[14px] text-foreground">
                <BanIcon className="text-muted-foreground" />
                <span>Akun diblokir</span>
              </span>
              <ChevronRightIcon className="text-muted-foreground" />
            </button>
          </div>
        </section>

        {/* Sesi */}
        <section aria-label="Sesi" className="py-3">
          <h2 className="px-4 pb-2 font-title text-[16px] leading-[22px] text-foreground">
            Sesi
          </h2>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="w-full min-h-[48px] px-4 flex items-center gap-3 text-[14px] font-semibold text-destructive hover:bg-muted/50 transition-colors duration-120"
          >
            <LogOutIcon />
            <span>Keluar</span>
          </button>
        </section>
      </main>

      {/* Dialog Konfirmasi Keluar */}
      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[360px] bg-card border border-border rounded-md p-4 gap-4"
        >
          <DialogHeader className="gap-1">
            <DialogTitle className="font-title text-[16px] leading-[22px] font-normal text-foreground">
              Keluar dari akun?
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-[19px] text-muted-foreground">
              Anda perlu masuk kembali untuk melihat beranda dan pesan Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLogoutOpen(false)}
              className="min-h-[44px] h-11 border border-border rounded-md text-[12px] font-medium"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={() => router.push("/login")}
              className="min-h-[44px] h-11 bg-destructive text-on-destructive hover:bg-destructive/90 rounded-md text-[12px] font-semibold"
            >
              Keluar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MobileShell>
  );
}
