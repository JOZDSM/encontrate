"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { CatalogSearchProvider } from "@/components/catalog-search-provider";
import { HomeCatalogNavbar } from "@/components/home-catalog-navbar";
import { HomeNavbar } from "@/components/home-navbar";
import { RotatingSiteBackground } from "@/components/rotating-site-background";
import {
  SupportBannerOffsetProvider,
  SupportEncontrateBanner,
} from "@/components/support-encontrate-banner";
import { usesPlainSiteBackground } from "@/lib/listing-route";
import { isServicesCatalogSurface } from "@/lib/service-slug";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const catalogSurface = isServicesCatalogSurface(pathname);
  const plainBackground =
    usesPlainSiteBackground(pathname) || catalogSurface;
  const [bannerVisible, setBannerVisible] = useState(false);

  const chrome = (
    <SupportBannerOffsetProvider visible={!catalogSurface && bannerVisible}>
      <RotatingSiteBackground isHome={catalogSurface} disabled={plainBackground}>
        {catalogSurface ? null : (
          <SupportEncontrateBanner onVisibleChange={setBannerVisible} />
        )}
        {catalogSurface ? (
          <HomeCatalogNavbar />
        ) : (
          <HomeNavbar topOffset={bannerVisible ? "banner" : "none"} />
        )}
        {children}
      </RotatingSiteBackground>
    </SupportBannerOffsetProvider>
  );

  if (!catalogSurface) return chrome;

  // Search index loads published services from /api/catalog/services (and
  // homepage HomeServicesCatalog can still push a fresher list). Do not seed
  // with MOCK catalog — that hid newly added DB services from search.
  return <CatalogSearchProvider>{chrome}</CatalogSearchProvider>;
}
