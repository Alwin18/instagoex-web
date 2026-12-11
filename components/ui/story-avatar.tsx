import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlusIcon, StarIcon } from "@/components/icons/serambi-icons";

export type StoryRingVariant = "primary" | "clay" | "border" | "none";

type StoryAvatarProps = {
  src: string;
  alt: string;
  fallback?: string;
  sizeClass?: string;
  ring?: StoryRingVariant;
  badge?: "add" | "close-friend" | "none";
  className?: string;
};

const RING_CLASS: Record<StoryRingVariant, string> = {
  primary: "p-1 border-2 border-primary bg-card",
  clay: "p-1 border-2 border-clay bg-card",
  border: "p-1 border-2 border-border bg-card",
  none: "p-0.5 border border-border bg-card",
};

/** Avatar melingkar dengan cincin status Story (primary / clay / border) dan badge opsional. */
export function StoryAvatar({
  src,
  alt,
  fallback = "SR",
  sizeClass = "w-14 h-14",
  ring = "none",
  badge = "none",
  className,
}: StoryAvatarProps) {
  return (
    <div className={cn("relative rounded-full shrink-0", RING_CLASS[ring], className)}>
      <Avatar className={cn(sizeClass, "after:hidden")}>
        <AvatarImage src={src} alt={alt} />
        <AvatarFallback className="text-xs bg-muted text-muted-foreground">
          {fallback}
        </AvatarFallback>
      </Avatar>

      {badge === "add" && (
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary text-primary-foreground border-2 border-card flex items-center justify-center"
        >
          <PlusIcon className="w-3 h-3" strokeWidth={2.5} />
        </span>
      )}

      {badge === "close-friend" && (
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-clay text-primary-foreground border-2 border-card flex items-center justify-center"
        >
          <StarIcon />
        </span>
      )}
    </div>
  );
}
