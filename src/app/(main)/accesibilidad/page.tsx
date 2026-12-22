import type { Metadata } from "next";
import { LegalDocument, LegalSection } from "@/components/legal-document";
import { legalEntity } from "@/lib/legal-entity";

export const metadata: Metadata = {
  title: "Accesibilidad",
  description:
    "Cómo avisar de una barrera de accesibilidad en Encontrate y qué compromiso tiene el sitio.",
};

export default function AccesibilidadPage() {
  return (
    <LegalDocument title="Accesibilidad">
      <LegalSection title="1. Compromiso">
        <p>
          Queremos que Encontrate se pueda usar con teclado, lector de pantalla
          y distintos tamaños de pantalla. Esta página no declara una
          conformidad certificada con las WCAG. Si una norma de accesibilidad
          resulta aplicable al servicio, este texto se actualizará después de
          una revisión específica.
        </p>
      </LegalSection>

      <LegalSection title="2. Si encontrás una barrera">
        <p>
          Contanos qué página no pudiste usar y con qué ayuda técnica, si
          corresponde. Escribinos a{" "}
          <a
            href={`mailto:${legalEntity.email}`}
            className="underline underline-offset-2"
          >
            {legalEntity.email}
          </a>
          . Intentaremos responder y corregir el problema cuando esté a nuestro
          alcance.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
