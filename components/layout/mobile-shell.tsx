import type { ReactNode } from "react";
import { cn } from "cn";

type MobileShellProps = {
  children: ReactNode;
  /** "scroll" untuk feed/form standar; "fixed" untuk layar imersif 100dvh (Reels, Story, Chat, Live). */
  viewport?: "scroll" | "fixed";
  className?: string;
};

/** Container mobile-first terpusat (maks 430px) di atas latar warm ivory Serambi. */
export function MobileShell({
  children,
  viewport = "scroll",
  className,
}: MobileShellProps) {
  return (
    <div
      className={cn(
        "w-full max-w-[430px] mx-auto bg-background border-x border-border flex flex-col",
        viewport === "fixed" ? "h-[100dvh] overflow-hidden" : "min-h-[100dvh]",
        className
      )}
    >
      {children}
    </div>
  );
}
