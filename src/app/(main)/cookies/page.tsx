import type { Metadata } from "next";
import { CookiePreferencesButton } from "@/components/cookie-preferences-button";
import { LegalDocument, LegalSection } from "@/components/legal-document";
import { legalEntity } from "@/lib/legal-entity";

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "Qué cookies usa Encontrate, cuáles necesitan tu consentimiento y cómo cambiar tu elección.",
};

export default function CookiesPage() {
  return (
    <LegalDocument title="Política de cookies">
      <LegalSection title="1. Qué son">
        <p>
          Las cookies y tecnologías parecidas guardan o leen información en tu
          navegador. Algunas son necesarias para iniciar sesión. Otras miden el
          uso del sitio y solo se activan si las aceptás.
        </p>
      </LegalSection>

      <LegalSection title="2. Cookies técnicas">
        <p>No requieren consentimiento porque sin ellas el servicio no funciona:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Cookie de sesión de autenticación, propia. Dura hasta 30 días o
            hasta que cerrás sesión. Mantiene la sesión iniciada.
          </li>
          <li>
            La preferencia de cookies, guardada en el almacenamiento local del
            navegador. Dura hasta que la cambiás o borrás los datos del sitio.
            Recuerda si aceptaste o rechazaste la analítica.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Cookies de analítica">
        <p>
          Solo se cargan si aceptás. Sirven para entender qué páginas,
          búsquedas y acciones se usan, y para ver cómo se recorre el sitio.
          No las usamos para mostrarte publicidad.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Google Analytics 4, de Google. Puede usar cookies como{" "}
            <code>_ga</code>, que suelen durar hasta 2 años.
          </li>
          <li>
            PostHog. Puede guardar un identificador en una cookie y en el
            almacenamiento local. Si aceptás, también graba la sesión: el
            contenido visible de la página, clics, desplazamiento, mapas de
            calor, la dirección y el tiempo de las peticiones, y los registros
            de consola. Los textos escritos en campos quedan enmascarados. Las
            grabaciones se conservan 30 días. PostHog puede además mostrar
            encuestas en el sitio.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Cómo elegir">
        <p>
          En el aviso de cookies podés aceptar, rechazar o configurar la
          analítica. Rechazar es tan fácil como aceptar. También podés cambiar
          la elección más tarde:
        </p>
        <CookiePreferencesButton />
        <p>
          Si rechazás, el sitio sigue funcionando. Podés además borrar las
          cookies desde tu navegador.
        </p>
      </LegalSection>

      <LegalSection title="5. Responsable">
        <p>
          El responsable es {legalEntity.name}. Para dudas, escribinos a{" "}
          <a
            href={`mailto:${legalEntity.email}`}
            className="underline underline-offset-2"
          >
            {legalEntity.email}
          </a>
          .
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
