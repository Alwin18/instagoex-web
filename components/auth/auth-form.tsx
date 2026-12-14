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
import { useSerambi } from "@/components/providers/serambi-state";
import { ApiError, apiFetch, setStoredTokens } from "@/lib/api-client";
import type { AuthPayload } from "@/lib/api-types";
import { validateAuthFields, type AuthErrors } from "@/lib/serambi-helpers";

type AuthMode = "login" | "register";

type AuthFormProps = {
  mode: AuthMode;
};

const FIELD_CLASS =
  "min-h-[44px] h-11 bg-muted border border-border rounded-md px-3 text-[14px] leading-[21px] text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary";

/** Form masuk & daftar akun Serambi sesuai token Design System Serambi. */
export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { refreshSession } = useSerambi();
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  async function submitAuth(payload: {
    mode: AuthMode;
    fullName: string;
    username: string;
    email: string;
    identifier: string;
    password: string;
  }) {
    setErrors({});
    setServerError(null);
    setSubmitting(true);
    try {
      const authRes =
        payload.mode === "register"
          ? await apiFetch<AuthPayload>("/auth/register", {
              method: "POST",
              skipAuth: true,
              body: JSON.stringify({
                full_name: payload.fullName.trim(),
                username: payload.username.trim().toLowerCase(),
                email: payload.email.trim().toLowerCase(),
                password: payload.password,
              }),
            })
          : await apiFetch<AuthPayload>("/auth/login", {
              method: "POST",
              skipAuth: true,
              body: JSON.stringify({
                identifier: payload.identifier.trim(),
                password: payload.password,
              }),
            });

      setStoredTokens(authRes.access_token, authRes.refresh_token);
      await refreshSession();
      router.push("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) {
          setErrors({
            fullName: err.errors.full_name?.[0],
            username: err.errors.username?.[0],
            email: err.errors.email?.[0],
            identifier: err.errors.identifier?.[0],
            password: err.errors.password?.[0],
          });
        }
      } else {
        setServerError("Gagal terhubung ke server Serambi.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validateAuthFields({
      mode,
      fullName,
      username,
      email,
      identifier,
      password,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    void submitAuth({ mode, fullName, username, email, identifier, password });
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

          {serverError && (
            <p role="alert" className="text-[12px] font-medium text-destructive">
              {serverError}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] h-11 rounded-md bg-primary text-primary-foreground text-[14px] font-semibold hover:bg-primary/90 transition-colors duration-120 ease-out"
          >
            {submitting ? "Memproses..." : isRegister ? "Buat Akun" : "Masuk"}
          </Button>

          {!isRegister && (
            <Button
              type="button"
              variant="secondary"
              disabled={submitting}
              onClick={() => {
                setIdentifier("nadiaputri.id");
                setPassword("Serambi123!");
                void submitAuth({
                  mode: "login",
                  fullName: "",
                  username: "",
                  email: "",
                  identifier: "nadiaputri.id",
                  password: "Serambi123!",
                });
              }}
              className="w-full min-h-[44px] h-11 rounded-md border border-border text-[12px] font-medium"
            >
              Masuk Akun Demo (nadiaputri.id)
            </Button>
          )}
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
