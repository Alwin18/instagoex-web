"use client";

import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/components/icons/serambi-icons";

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
};

/** Input pencarian standar Serambi (bg-muted, min-h-44px, ikon kaca pembesar). */
export function SearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
}: SearchFieldProps) {
  return (
    <div
      role="search"
      className="flex items-center bg-muted border border-border rounded-md min-h-11 px-3 gap-2"
    >
      <SearchIcon className="w-4 h-4 text-muted-foreground shrink-0" />
      <Input
        type="search"
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 border-0 bg-transparent p-0 text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:ring-0 shadow-none"
      />
    </div>
  );
}
