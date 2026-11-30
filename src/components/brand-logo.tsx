import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 28, className }: BrandLogoProps) {
  return (
    <>
      <Image
        src="/logo-black.svg"
        alt="YoTools"
        width={size}
        height={size}
        className={cn("block shrink-0 dark:hidden", className)}
      />
      <Image
        src="/logo.svg"
        alt="YoTools"
        width={size}
        height={size}
        className={cn("hidden shrink-0 dark:block", className)}
      />
    </>
  );
}
