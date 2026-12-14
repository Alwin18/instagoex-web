"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeftIcon } from "@/components/icons/serambi-icons";
import { MobileShell } from "@/components/layout/mobile-shell";
import { useSerambi } from "@/components/providers/serambi-state";
import { StoryAvatar } from "@/components/ui/story-avatar";

const MAX_BIO = 150;

/** Screen 16A — Edit Profil sesuai Design System Serambi. */
export default function EditProfilePage() {
  const router = useRouter();
  const { user, updateUser } = useSerambi();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [draftFullName, setDraftFullName] = useState<string | null>(null);
  const [draftUsername, setDraftUsername] = useState<string | null>(null);
  const [draftBio, setDraftBio] = useState<string | null>(null);
  const [draftWebsite, setDraftWebsite] = useState<string | null>(null);
  const [draftAvatarUrl, setDraftAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fullName = draftFullName ?? user.fullName;
  const username = draftUsername ?? user.username;
  const bio = draftBio ?? user.bio;
  const website = draftWebsite ?? user.website;
  const avatarUrl = draftAvatarUrl ?? user.avatarUrl;

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!fullName.trim() || !username.trim()) {
      setError("Nama dan nama pengguna wajib diisi.");
      return;
    }

    const rawWeb = website.trim();
    const formattedWebsite =
      rawWeb === ""
        ? ""
        : /^https?:\/\//i.test(rawWeb)
          ? rawWeb
          : `https://${rawWeb}`;

    setError(null);
    setSaving(true);
    try {
      await updateUser({
        fullName: fullName.trim(),
        username: username.trim().toLowerCase(),
        bio: bio.slice(0, MAX_BIO),
        website: formattedWebsite,
        avatarFile,
      });
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <MobileShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-2 h-[56px] flex items-center justify-between">
        <Link
          href="/profile"
          aria-label="Kembali ke Profil"
          className="w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120"
        >
          <ChevronLeftIcon />
        </Link>

        <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
          Edit profil
        </h1>

        <Button
          type="submit"
          form="edit-profile-form"
          disabled={saving}
          className="min-h-[44px] h-11 px-4 bg-primary text-primary-foreground rounded-md text-[14px] font-semibold hover:bg-primary/90"
        >
          {saving ? "Menyimpan..." : "Simpan"}
        </Button>
      </header>

      <main className="flex-1 bg-card px-4 py-6 space-y-6">
        {/* Photo Picker */}
        <div className="flex flex-col items-center gap-2">
          <StoryAvatar
            src={avatarUrl}
            alt={fullName}
            sizeClass="w-20 h-20"
            ring="primary"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-3 text-[12px] font-medium text-primary hover:underline"
          >
            Ubah foto profil
          </button>
        </div>

        {/* Form Fields */}
        <form id="edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name" className="text-[12px] font-medium text-muted-foreground">
              Nama
            </Label>
            <Input
              id="edit-name"
              value={fullName}
              onChange={(e) => setDraftFullName(e.target.value)}
              className="min-h-[44px] h-11 bg-muted border border-border rounded-md px-3 text-[14px] text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="edit-username"
              className="text-[12px] font-medium text-muted-foreground"
            >
              Nama pengguna
            </Label>
            <Input
              id="edit-username"
              value={username}
              onChange={(e) => setDraftUsername(e.target.value.toLowerCase())}
              className="min-h-[44px] h-11 bg-muted border border-border rounded-md px-3 text-[14px] text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="edit-bio" className="text-[12px] font-medium text-muted-foreground">
                Bio
              </Label>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {bio.length}/{MAX_BIO}
              </span>
            </div>
            <Textarea
              id="edit-bio"
              rows={3}
              maxLength={MAX_BIO}
              value={bio}
              onChange={(e) => setDraftBio(e.target.value)}
              className="bg-muted border border-border rounded-md px-3 py-2 text-[14px] leading-[21px] text-foreground resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="edit-website"
              className="text-[12px] font-medium text-muted-foreground"
            >
              Tautan
            </Label>
            <Input
              id="edit-website"
              value={website}
              onChange={(e) => setDraftWebsite(e.target.value)}
              className="min-h-[44px] h-11 bg-muted border border-border rounded-md px-3 text-[14px] text-foreground"
            />
          </div>

          {error && <p className="text-[12px] font-medium text-destructive">{error}</p>}
        </form>
      </main>
    </MobileShell>
  );
}
