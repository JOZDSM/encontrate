import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ServiceHeroMobileBackButton } from "@/components/service-hero-mobile-controls";
import { Card, CardContent } from "@/components/ui/card";
import { HOME_PAGE_GUTTER_CLASS } from "@/lib/home-catalog-layout";
import { LEGAL_UPDATED, legalIdentityIncomplete } from "@/lib/legal-entity";
import { cn } from "@/lib/utils";

export function LegalDocument({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full pb-12">
      <div
        className={cn(
          "flex items-center pt-4 md:pt-6",
          HOME_PAGE_GUTTER_CLASS,
        )}
      >
        <ServiceHeroMobileBackButton className="md:hidden" />
        <Link
          href="/"
          className="hidden items-center gap-1.5 text-sm font-medium text-white/90 transition-colors hover:text-white md:inline-flex"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver
        </Link>
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:pt-8">
        <Card className="border border-border bg-card shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardContent className="space-y-8 p-6 text-sm leading-relaxed text-card-foreground md:p-8">
            <header className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="text-muted-foreground">
                Última actualización: {LEGAL_UPDATED}
              </p>
              {legalIdentityIncomplete() ? (
                <p className="rounded-xl border border-border bg-muted/40 p-3 text-muted-foreground">
                  Faltan los datos identificativos del titular: nombre o razón
                  social, NIF y domicilio. Hay que completarlos antes de
                  publicar estas páginas como texto definitivo.
                </p>
              ) : null}
            </header>
            {children}
            <nav className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-6 text-sm">
              <Link href="/aviso" className="underline underline-offset-2">
                Aviso legal
              </Link>
              <Link href="/privacidad" className="underline underline-offset-2">
                Privacidad
              </Link>
              <Link href="/cookies" className="underline underline-offset-2">
                Cookies
              </Link>
              <Link
                href="/accesibilidad"
                className="underline underline-offset-2"
              >
                Accesibilidad
              </Link>
            </nav>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}
