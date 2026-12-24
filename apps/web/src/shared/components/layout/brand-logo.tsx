import Image from "next/image";
import { cn } from "@/shared/lib/utils";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 18, className }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg bg-primary p-1.5 shadow-2xs",
        className
      )}
    >
      <Image
        src="/logo.svg"
        alt="YoTools"
        width={size}
        height={size}
        className="block shrink-0 dark:hidden"
      />
      <Image
        src="/logo-black.svg"
        alt="YoTools"
        width={size}
        height={size}
        className="hidden shrink-0 dark:block"
      />
    </span>
  );
}
