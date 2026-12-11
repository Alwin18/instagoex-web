"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ChevronLeftIcon,
  EyeIcon,
  EyeOffIcon,
  SerambiLogoIcon,
} from "@/components/icons/serambi-icons";

type AuthMode = "login" | "register";

type AuthErrors = Partial<
  Record<"fullName" | "username" | "email" | "identifier" | "password", string>
>;

type AuthFormProps = {
  mode: AuthMode;
};

const FIELD_CLASS =
  "min-h-[44px] h-11 bg-muted border border-border rounded-md px-3 text-[14px] leading-[21px] text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary";

/** Form masuk & daftar akun Serambi sesuai token Design System Serambi. */
export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});

  function validate(): AuthErrors {
    const next: AuthErrors = {};

    if (isRegister) {
      if (!fullName.trim()) {
        next.fullName = "Nama lengkap wajib diisi.";
      }
      const cleanUsername = username.trim();
      if (!cleanUsername) {
        next.username = "Nama pengguna wajib diisi.";
      } else if (!/^[a-z0-9._]{3,30}$/.test(cleanUsername)) {
        next.username = "Gunakan 3–30 huruf kecil, angka, titik, atau garis bawah.";
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        next.email = "Masukkan alamat email yang valid.";
      }
    } else if (!identifier.trim()) {
      next.identifier = "Masukkan nama pengguna atau email Anda.";
    }

    if (password.length < 8) {
      next.password = "Kata sandi minimal 8 karakter.";
    }

    return next;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    // shortcut: mock auth redirect di Fase 0 sebelum integrasi API autentikasi
    router.push("/");
  }

  return (
    <div className="flex-1 flex flex-col justify-between px-4 py-6">
      <div>
        {isRegister ? (
          <div className="mb-6 space-y-2">
            <Link
              href="/login"
              aria-label="Kembali ke Masuk"
              className="-ml-2 w-[44px] h-[44px] rounded-md inline-flex items-center justify-center text-foreground hover:bg-muted transition-colors duration-120 ease-out"
            >
              <ChevronLeftIcon />
            </Link>
            <h1 className="font-headline text-[20px] leading-[26px] tracking-[-0.1px] text-foreground">
              Buat akun Serambi
            </h1>
            <p className="text-[13px] leading-[19px] text-muted-foreground">
              Bagikan foto, reels, dan cerita harian
            </p>
          </div>
        ) : (
          <div className="pt-8 pb-6 flex flex-col items-center text-center space-y-2">
            <SerambiLogoIcon className="w-8 h-8 text-primary" />
            <h1 className="font-display text-[24px] leading-[30px] tracking-[-0.2px] text-foreground">
              Serambi
            </h1>
            <p className="text-[13px] leading-[19px] text-muted-foreground">
              Cerita visual hangat dari sekitarmu
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-card border border-border rounded-md p-4 space-y-4"
        >
          {isRegister ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="full-name" className="text-[12px] font-medium text-foreground">
                  Nama lengkap
                </Label>
                <Input
                  id="full-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Nadia Putri"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                  className={FIELD_CLASS}
                />
                {errors.fullName && (
                  <p className="text-[11px] font-medium text-destructive">{errors.fullName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-[12px] font-medium text-foreground">
                  Nama pengguna
                </Label>
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="nadiaputri.id"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  aria-invalid={Boolean(errors.username)}
                  className={FIELD_CLASS}
                />
                {errors.username && (
                  <p className="text-[11px] font-medium text-destructive">{errors.username}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[12px] font-medium text-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nadia@serambi.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  className={FIELD_CLASS}
                />
                {errors.email && (
                  <p className="text-[11px] font-medium text-destructive">{errors.email}</p>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="identifier" className="text-[12px] font-medium text-foreground">
                Nama pengguna atau email
              </Label>
              <Input
                id="identifier"
                type="text"
                autoComplete="username"
                placeholder="nadiaputri.id"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                aria-invalid={Boolean(errors.identifier)}
                className={FIELD_CLASS}
              />
              {errors.identifier && (
                <p className="text-[11px] font-medium text-destructive">{errors.identifier}</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-[12px] font-medium text-foreground">
              Kata sandi
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password)}
                className={`${FIELD_CLASS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute inset-y-0 right-0 w-[44px] h-[44px] inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors duration-120 ease-out"
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] font-medium text-destructive">{errors.password}</p>
            )}
            {!isRegister && (
              <div className="flex justify-end pt-0.5">
                <Link
                  href="/login"
                  className="text-[12px] font-medium text-primary hover:underline py-1"
                >
                  Lupa kata sandi?
                </Link>
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] h-11 rounded-md bg-primary text-primary-foreground text-[14px] font-semibold hover:bg-primary/90 transition-colors duration-120 ease-out"
          >
            {submitting ? "Memproses..." : isRegister ? "Buat Akun" : "Masuk"}
          </Button>
        </form>
      </div>

      <footer className="pt-6 text-center">
        <p className="text-[13px] leading-[19px] text-muted-foreground">
          {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="inline-flex items-center min-h-[44px] font-semibold text-primary hover:underline"
          >
            {isRegister ? "Masuk" : "Daftar sekarang"}
          </Link>
        </p>
      </footer>
    </div>
  );
}
