"use client";

import type { Session } from "next-auth";
import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { isDesignPreviewSession } from "@/lib/design-preview";
import { CookieConsentProvider, useCookieConsent } from "@/components/cookie-consent";
import { GoogleAnalytics } from "@/components/google-analytics";
import { PosthogProvider } from "@/components/posthog-provider";
import { isServicesCatalogSurface } from "@/lib/service-slug";
import { cn } from "@/lib/utils";

export function Providers({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  const designPreview = isDesignPreviewSession(session);
  const catalogSurface = isServicesCatalogSurface(usePathname());

  return (
    <SessionProvider
      key={session?.user?.id ?? "signed-out"}
      session={session ?? undefined}
      refetchOnWindowFocus={!designPreview}
      refetchInterval={designPreview ? 0 : undefined}
    >
      <CookieConsentProvider>
        <ConsentGatedAnalytics session={session} designPreview={designPreview}>
          <div
            data-app-root
            className={cn(
              "flex flex-col",
              catalogSurface ? "min-h-svh" : "h-full min-h-0 flex-1",
            )}
          >
            {children}
          </div>
        </ConsentGatedAnalytics>
      </CookieConsentProvider>
    </SessionProvider>
  );
}

function ConsentGatedAnalytics({
  children,
  session,
  designPreview,
}: {
  children: React.ReactNode;
  session: Session | null;
  designPreview: boolean;
}) {
  const { analyticsAllowed } = useCookieConsent();

  return (
    <PosthogProvider
      session={session}
      enabled={!designPreview && analyticsAllowed}
    >
      <GoogleAnalytics enabled={analyticsAllowed} />
      {children}
    </PosthogProvider>
  );
}
