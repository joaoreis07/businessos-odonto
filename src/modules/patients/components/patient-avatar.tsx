"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { cn } from "@/shared/lib/utils";
import { getInitials } from "../utils/patient.utils";

export function PatientAvatar({
  name,
  photoUrl,
  className,
  initials,
  fallbackClassName,
}: {
  name: string;
  photoUrl?: string | null;
  className?: string;
  initials?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar className={cn("size-9 border-0", className)}>
      {photoUrl ? <AvatarImage src={photoUrl} alt="" /> : null}
      <AvatarFallback
        className={cn(
          initials
            ? "bg-[#F0F0EF] text-[2rem] font-medium text-[#6B635C]"
            : "bg-primary/15 text-xs font-semibold text-primary",
          fallbackClassName,
        )}
      >
        {initials ?? getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
