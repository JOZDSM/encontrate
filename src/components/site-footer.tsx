"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCookiePreferences } from "@/lib/cookie-consent";
import { HOME_PAGE_GUTTER_CLASS } from "@/lib/home-catalog-layout";
import { usesPlainSiteBackground } from "@/lib/listing-route";
import { isServicesCatalogSurface } from "@/lib/service-slug";
import { cn } from "@/lib/utils";

function legalLinkClass(catalogSurface: boolean, plainBackground: boolean) {
  return cn(
    "underline underline-offset-2",
    catalogSurface
      ? "text-white hover:text-white/80"
      : plainBackground
        ? "text-foreground hover:text-foreground/80"
        : "hover:text-primary-foreground dark:text-foreground",
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const catalogSurface = isServicesCatalogSurface(pathname);
  const plainBackground =
    usesPlainSiteBackground(pathname) || catalogSurface;
  const isMisCosas = Boolean(pathname && pathname.startsWith("/mis-cosas"));

  return (
    <footer
      className={cn(
        "flex shrink-0 flex-col items-center justify-center gap-1 border-t py-6 text-center text-sm",
        catalogSurface && HOME_PAGE_GUTTER_CLASS,
        catalogSurface
          ? "border-transparent bg-background text-white/70"
          : plainBackground
            ? "border-border bg-background px-4 text-muted-foreground"
            : "border-transparent px-4 text-primary-foreground/80 dark:text-foreground",
        "transition-[border-color] duration-300 ease-out",
        isMisCosas
          ? "md:border-transparent"
          : "md:border-transparent md:hover:border-border md:focus-within:border-border",
      )}
    >
      <p
        className={cn(
          "w-full leading-snug",
          !catalogSurface && "px-4",
        )}
      >
        Encontrate solamente genera encuentros entre personas.{" "}
        <Link href="/aviso" className={legalLinkClass(catalogSurface, plainBackground)}>
          Aviso legal
        </Link>
        {" · "}
        <Link
          href="/privacidad"
          className={legalLinkClass(catalogSurface, plainBackground)}
        >
          Privacidad
        </Link>
        {" · "}
        <Link
          href="/cookies"
          className={legalLinkClass(catalogSurface, plainBackground)}
        >
          Cookies
        </Link>
        {" · "}
        <Link
          href="/accesibilidad"
          className={legalLinkClass(catalogSurface, plainBackground)}
        >
          Accesibilidad
        </Link>
        {" · "}
        <button
          type="button"
          className={cn(
            "underline underline-offset-2",
            legalLinkClass(catalogSurface, plainBackground),
          )}
          onClick={() => openCookiePreferences()}
        >
          Configurar cookies
        </button>
      </p>
    </footer>
  );
}
