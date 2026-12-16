"use client";

import { usePathname } from "next/navigation";
import { useSupportBannerOffset } from "@/components/support-encontrate-banner";
import { isServicesCatalogSurface } from "@/lib/service-slug";
import { cn } from "@/lib/utils";

export function SiteMainShell({ children }: { children: React.ReactNode }) {
  const catalogSurface = isServicesCatalogSurface(usePathname());
  const bannerOffset = useSupportBannerOffset();

  return (
    <main
      className={cn(
        catalogSurface
          ? "flex flex-col"
          : "flex min-h-0 flex-1 flex-col overflow-visible transition-[padding-top] duration-300 ease-out md:overflow-hidden",
        catalogSurface
          ? "pt-0"
          : bannerOffset
            ? "pt-30 md:pt-40"
            : "pt-20 md:pt-28",
      )}
    >
      {children}
    </main>
  );
}
