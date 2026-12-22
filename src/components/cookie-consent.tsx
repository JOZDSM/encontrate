"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_PREFERENCES_EVENT,
  clearAnalyticsStorage,
  readCookieConsent,
  writeCookieConsent,
  type CookieConsent,
} from "@/lib/cookie-consent";

type CookieConsentContextValue = {
  consent: CookieConsent | null;
  analyticsAllowed: boolean;
};

const CookieConsentContext = createContext<CookieConsentContextValue>({
  consent: null,
  analyticsAllowed: false,
});

export function useCookieConsent() {
  return useContext(CookieConsentContext);
}

export function CookieConsentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [consent, setConsent] = useState<CookieConsent | null>(null);
  const [ready, setReady] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);

  useEffect(() => {
    const sync = () => {
      const current = readCookieConsent();
      if (!current?.analytics) clearAnalyticsStorage();
      setConsent(current);
    };
    sync();
    setReady(true);
    const open = () => {
      const current = readCookieConsent();
      setAnalyticsDraft(current?.analytics ?? false);
      setPreferencesOpen(true);
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    window.addEventListener(COOKIE_PREFERENCES_EVENT, open);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
      window.removeEventListener(COOKIE_PREFERENCES_EVENT, open);
    };
  }, []);

  const value = useMemo(
    () => ({
      consent,
      analyticsAllowed: consent?.analytics === true,
    }),
    [consent],
  );

  const decide = (analytics: boolean) => {
    if (!analytics) clearAnalyticsStorage();
    setConsent(writeCookieConsent(analytics));
    setPreferencesOpen(false);
  };

  const showBanner = ready && (!consent || preferencesOpen);

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      {showBanner ? (
        <div
          className="fixed inset-x-0 bottom-0 z-[110] p-4"
          role="dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-text"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-lg md:p-5">
            <div className="space-y-2">
              <h2 id="cookie-consent-title" className="text-base font-semibold">
                Cookies
              </h2>
              <p id="cookie-consent-text" className="text-sm text-muted-foreground">
                Usamos cookies técnicas para que el sitio funcione. Las cookies
                de analítica, de Google Analytics y PostHog, solo se activan si
                las aceptás. Podés rechazarlas con la misma facilidad. Más
                detalle en la{" "}
                <Link href="/cookies" className="underline underline-offset-2">
                  política de cookies
                </Link>
                .
              </p>
            </div>

            {preferencesOpen ? (
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 size-4"
                  checked={analyticsDraft}
                  onChange={(event) => setAnalyticsDraft(event.target.checked)}
                />
                <span>
                  Analítica. Nos ayuda a entender el uso del sitio. No es
                  necesaria para navegar ni para iniciar sesión.
                </span>
              </label>
            ) : null}

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => decide(false)}
              >
                Rechazar analítica
              </Button>
              <Button
                type="button"
                className="rounded-full"
                onClick={() => decide(true)}
              >
                Aceptar analítica
              </Button>
              {preferencesOpen ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-full"
                  onClick={() => decide(analyticsDraft)}
                >
                  Guardar preferencias
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full"
                  onClick={() => {
                    setAnalyticsDraft(consent?.analytics ?? false);
                    setPreferencesOpen(true);
                  }}
                >
                  Configurar
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </CookieConsentContext.Provider>
  );
}
