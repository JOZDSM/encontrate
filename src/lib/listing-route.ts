/**
 * Plain chrome (`bg-background`) on public listing detail pages, public Señal
 * detail pages, and Mis cosas (sidebar).
 */
export function isPublicListingDetailPath(
  pathname: string | null | undefined,
): boolean {
  return Boolean(
    pathname &&
      (/^\/listings\/[^/]+/.test(pathname) ||
        /^\/signals\/[^/]+/.test(pathname) ||
        pathname.startsWith("/mis-cosas")),
  );
}

/**
 * Solid site background, the same one Mis cosas uses. Also covers the room
 * browse, new-listing, and signal-wizard entry pages.
 */
export function usesPlainSiteBackground(
  pathname: string | null | undefined,
): boolean {
  if (!pathname) return false;
  if (isPublicListingDetailPath(pathname)) return true;
  return (
    pathname === "/listings" ||
    pathname === "/host/listings/new" ||
    pathname === "/signals"
  );
}
