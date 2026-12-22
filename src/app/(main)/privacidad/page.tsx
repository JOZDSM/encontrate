import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, LegalSection } from "@/components/legal-document";
import { legalEntity } from "@/lib/legal-entity";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Cómo Encontrate trata los datos personales, con qué fines y cómo ejercer tus derechos.",
};

export default function PrivacidadPage() {
  return (
    <LegalDocument title="Política de privacidad">
      <LegalSection title="1. Responsable">
        <p>
          El responsable del tratamiento es {legalEntity.name}, NIF/CIF{" "}
          {legalEntity.taxId}, con domicilio en {legalEntity.address}. Contacto:{" "}
          <a
            href={`mailto:${legalEntity.email}`}
            className="underline underline-offset-2"
          >
            {legalEntity.email}
          </a>
          .
        </p>
        <p>
          Esta política completa la información del{" "}
          <Link href="/aviso" className="underline underline-offset-2">
            aviso legal
          </Link>{" "}
          y se aplica al sitio {legalEntity.site}.
        </p>
      </LegalSection>

      <LegalSection title="2. Datos que tratamos">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Datos de cuenta: nombre, email, número de WhatsApp y, si entrás con
            Google, los datos básicos que Google comparte para identificar la
            cuenta. El WhatsApp se pide en el alta.
          </li>
          <li>
            Datos de anuncios, señales de búsqueda, fotos, mensajes, solicitudes
            de estancia y formularios de contacto.
          </li>
          <li>
            Datos técnicos necesarios: dirección IP, tipo de navegador, páginas
            visitadas y cookies de sesión.
          </li>
          <li>
            Datos de uso, solo si aceptás la analítica: páginas, búsquedas,
            clics, mapas de calor y, en PostHog, una grabación de la sesión
            con el contenido visible de la pantalla, el desplazamiento y los
            registros de consola del navegador. Los valores escritos en los
            campos del formulario se enmascaran antes de salir del navegador.
            PostHog también puede mostrar encuestas dentro del sitio.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Fines y bases jurídicas">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Crear y mantener la cuenta, publicar anuncios, enviar mensajes y
            gestionar solicitudes. Base: ejecución del servicio que pedís.
          </li>
          <li>
            Seguridad, prevención de abuso y moderación de contenidos. Base:
            interés legítimo y, cuando corresponda, obligación legal.
          </li>
          <li>
            Responder consultas. Base: tu solicitud y, si hay una relación de
            servicio, su ejecución.
          </li>
          <li>
            Analítica del sitio, incluida la grabación de sesiones. Base: tu
            consentimiento, que podés retirar en cualquier momento desde{" "}
            <Link href="/cookies" className="underline underline-offset-2">
              Cookies
            </Link>
            .
          </li>
          <li>
            Comunicaciones comerciales, solo si hay una base válida, como tu
            consentimiento. Hoy el sitio no envía una newsletter propia.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Destinatarios">
        <p>
          No vendemos datos personales. Pueden acceder a ellos, solo para
          prestar el servicio:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Vercel, para alojar el sitio y las imágenes.</li>
          <li>Supabase, para la base de datos.</li>
          <li>Resend, para enlaces de acceso y avisos del servicio.</li>
          <li>Google, si elegís entrar con Google.</li>
          <li>
            Google Analytics y PostHog, solo si aceptás las cookies de
            analítica. PostHog mide páginas, búsquedas y acciones, puede
            mostrar encuestas y mapas de calor, y graba la sesión. Las
            grabaciones se conservan 30 días. Los campos de texto se
            enmascaran.
          </li>
          <li>
            Otros usuarios, únicamente los datos que hacen falta para la
            conversación o que vos decidís compartir, como el WhatsApp o el
            email en una solicitud.
          </li>
          <li>
            Administraciones públicas, cuando una norma lo exija.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Transferencias internacionales">
        <p>
          Google y PostHog pueden tratar datos en Estados Unidos. Vercel,
          Supabase y Resend también pueden hacerlo según la región contratada.
          Cuando los datos salen del Espacio Económico Europeo, la
          transferencia se apoya en una decisión de adecuación, como el marco
          de privacidad de datos UE-EE. UU. si el proveedor está adherido, o
          en las cláusulas contractuales tipo del RGPD.
        </p>
      </LegalSection>

      <LegalSection title="6. Conservación">
        <p>
          Conservamos los datos de la cuenta mientras la cuenta siga activa.
          Podés eliminarla desde Mis cosas, en Configuración. Si la eliminás,
          borramos o anonimizamos los datos que ya no hagan falta, salvo los
          que debamos guardar para atender responsabilidades legales. Los
          mensajes y anuncios se conservan mientras estén publicados o sean
          necesarios para la conversación y la seguridad del servicio. La
          analítica se conserva según la configuración de cada herramienta y
          solo mientras el consentimiento siga vigente. Las grabaciones de
          sesión de PostHog se conservan 30 días.
        </p>
      </LegalSection>

      <LegalSection title="7. Derechos">
        <p>
          Podés pedir acceso, rectificación, supresión, oposición, limitación
          y portabilidad cuando correspondan, escribiendo a{" "}
          <a
            href={`mailto:${legalEntity.email}`}
            className="underline underline-offset-2"
          >
            {legalEntity.email}
          </a>
          . También podés reclamar ante la Agencia Española de Protección de
          Datos (
          <a
            href="https://www.aepd.es"
            className="underline underline-offset-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.aepd.es
          </a>
          ).
        </p>
      </LegalSection>

      <LegalSection title="8. Menores">
        <p>
          El servicio está pensado para personas mayores de 18 años. No
          recogemos a sabiendas datos de menores. Si detectamos una cuenta de
          un menor, podremos cerrarla.
        </p>
      </LegalSection>

      <LegalSection title="9. Cambios">
        <p>
          Si cambia el tratamiento, actualizaremos esta página y la fecha del
          encabezado.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
