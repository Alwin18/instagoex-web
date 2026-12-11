import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { MobileShell } from "@/components/layout/mobile-shell";

export const metadata: Metadata = {
  title: "Masuk — Serambi",
};

export default function LoginPage() {
  return (
    <MobileShell>
      <AuthForm mode="login" />
    </MobileShell>
  );
}
