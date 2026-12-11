import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { MobileShell } from "@/components/layout/mobile-shell";

export const metadata: Metadata = {
  title: "Daftar — Serambi",
};

export default function RegisterPage() {
  return (
    <MobileShell>
      <AuthForm mode="register" />
    </MobileShell>
  );
}
