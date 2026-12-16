"use client";

import { useSession } from "next-auth/react";

/** True only for the local DESIGN_PREVIEW session. Production never sets this flag. */
export function useDesignPreview() {
  const { data: session } = useSession();
  return Boolean(session?.user?.designPreview);
}

/**
 * Local-only slot for screens that a real action can reach only once
 * (a sent confirmation, a published state, and so on).
 */
export function DesignPreviewOnly({
  children,
}: {
  children: React.ReactNode;
}) {
  const designPreview = useDesignPreview();
  if (!designPreview) return null;
  return children;
}
