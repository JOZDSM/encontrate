"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { isUserApproved } from "@/lib/approval";
import { designPreviewWriteBlockedMessage } from "@/lib/design-preview";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { parseAdminEmails } from "@/lib/admin";
import { sendEmail } from "@/lib/email";

const inquirySchema = z.object({
  listingId: z.string().min(1),
  message: z.string().trim().min(5).max(4000),
  shareWhatsapp: z.boolean().optional().default(false),
  shareEmail: z.boolean().optional().default(false),
});

export async function sendHostInquiry(
  input: z.infer<typeof inquirySchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Iniciá sesión." };
  if (!isUserApproved(session)) {
    return { ok: false, error: "Tu cuenta está pendiente de aprobación." };
  }

  const previewBlock = designPreviewWriteBlockedMessage(session);
  if (previewBlock) return { ok: false, error: previewBlock };

  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Mensaje no válido." };

  // One inquiry per user per listing (hard limit).
  const alreadySent = await prisma.message.findFirst({
    where: {
      listingId: parsed.data.listingId,
      senderId: session.user.id,
      bookingId: null,
    },
    select: { id: true },
  });
  if (alreadySent) {
    return { ok: false, error: "Ya enviaste una solicitud para este anuncio." };
  }

  // Burst protection (still useful even with the one-per-listing check).
  if (!rateLimit(`host-inquiry:${session.user.id}`, 6, 60_000)) {
    return { ok: false, error: "Demasiadas solicitudes. Esperá un momento." };
  }

  const listing = await prisma.listing.findUnique({
    where: { id: parsed.data.listingId },
    include: { host: true },
  });
  if (!listing) return { ok: false, error: "Anuncio no encontrado." };
  if (listing.hostId === session.user.id) {
    return { ok: false, error: "No podés enviarte un mensaje a vos mismo." };
  }

  await prisma.message.create({
    data: {
      listingId: listing.id,
      bookingId: null,
      senderId: session.user.id,
      body: parsed.data.message,
    },
  });

  const recipientEmail = listing.host.email?.trim();
  if (recipientEmail) {
    const name = session.user.name?.trim() || "—";
    // Guest-controlled disclosure: only forward the contact channels the
    // sender explicitly opted into. Defaults are off, so a checkbox-less
    // submission shares no out-of-platform contact info.
    const sharedEmail =
      parsed.data.shareEmail ? session.user.email?.trim() || "" : "";
    const sharedWhatsapp = parsed.data.shareWhatsapp
      ? (session.user as { whatsappNumber?: string }).whatsappNumber?.trim() ||
        ""
      : "";

    const contactLines: string[] = [
      `<li><strong>Nombre</strong>: ${escapeHtml(name)}</li>`,
    ];
    if (sharedEmail) {
      contactLines.push(
        `<li><strong>Email</strong>: ${escapeHtml(sharedEmail)}</li>`,
      );
    }
    if (sharedWhatsapp) {
      contactLines.push(
        `<li><strong>WhatsApp</strong>: ${escapeHtml(sharedWhatsapp)}</li>`,
      );
    }
    const noContactNote =
      !sharedEmail && !sharedWhatsapp
        ? `<p style="color:#666;font-size:13px;">El huésped eligió no compartir email ni WhatsApp. Respondé desde la plataforma.</p>`
        : "";

    const subject = `Nueva solicitud: ${listing.title}`;
    const html = `
      <p><strong>Nueva solicitud</strong> para <strong>${escapeHtml(listing.title)}</strong>.</p>
      <ul>
        ${contactLines.join("\n        ")}
      </ul>
      ${noContactNote}
      <p><strong>Mensaje</strong>:</p>
      <pre style="white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono','Courier New',monospace;line-height:1.4;margin:0;">${escapeHtml(
        parsed.data.message,
      )}</pre>
    `;
    await sendEmail({ to: recipientEmail, subject, html }).catch(() => {});
  }

  await notifyAdminsOfListingInquiry({
    listingTitle: listing.title,
    listingNeighborhood: listing.neighborhood,
    listingCity: listing.city,
    listingId: listing.id,
    hostName: listing.host.name?.trim() || "—",
    hostEmail: recipientEmail || "—",
    guestName: session.user.name?.trim() || "—",
    guestEmail: session.user.email?.trim() || "—",
    guestWhatsapp:
      (session.user as { whatsappNumber?: string }).whatsappNumber?.trim() ||
      "—",
    shareEmail: parsed.data.shareEmail,
    shareWhatsapp: parsed.data.shareWhatsapp,
    message: parsed.data.message,
  });

  revalidatePath("/mis-cosas/mensajes");
  revalidatePath(`/mis-cosas/mensajes/inquiry/${listing.id}/${session.user.id}`);
  revalidatePath(`/mis-cosas/mensajes/inquiry/${listing.id}/${listing.hostId}`);

  return { ok: true };
}

async function notifyAdminsOfListingInquiry(input: {
  listingTitle: string;
  listingNeighborhood: string;
  listingCity: string;
  listingId: string;
  hostName: string;
  hostEmail: string;
  guestName: string;
  guestEmail: string;
  guestWhatsapp: string;
  shareEmail: boolean;
  shareWhatsapp: boolean;
  message: string;
}) {
  const adminEmails = parseAdminEmails();
  if (adminEmails.length === 0) {
    console.warn("[admin notify skipped] ADMIN_EMAILS is empty", {
      listingId: input.listingId,
    });
    return;
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "https://www.encontrate.es"
  ).replace(/\/$/, "");
  const listingUrl = `${appUrl}/listings/${input.listingId}`;
  const subject = `Contactar: ${input.listingTitle}`;
  const html = `
    <p>Alguien usó <strong>Contactar</strong> en un anuncio.</p>
    <ul>
      <li><strong>Anuncio</strong>: ${escapeHtml(input.listingTitle)}</li>
      <li><strong>Barrio</strong>: ${escapeHtml(input.listingNeighborhood)}</li>
      <li><strong>Ciudad</strong>: ${escapeHtml(input.listingCity)}</li>
      <li><strong>Ficha</strong>: <a href="${escapeHtml(listingUrl)}">${escapeHtml(listingUrl)}</a></li>
      <li><strong>Anfitrión</strong>: ${escapeHtml(input.hostName)} (${escapeHtml(input.hostEmail)})</li>
      <li><strong>Huésped</strong>: ${escapeHtml(input.guestName)}</li>
      <li><strong>Email del huésped</strong>: ${escapeHtml(input.guestEmail)}</li>
      <li><strong>WhatsApp del huésped</strong>: ${escapeHtml(input.guestWhatsapp)}</li>
      <li><strong>Compartió el email con el anfitrión</strong>: ${input.shareEmail ? "sí" : "no"}</li>
      <li><strong>Compartió el WhatsApp con el anfitrión</strong>: ${input.shareWhatsapp ? "sí" : "no"}</li>
    </ul>
    <p><strong>Mensaje</strong>:</p>
    <pre style="white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono','Courier New',monospace;line-height:1.4;margin:0;">${escapeHtml(
      input.message,
    )}</pre>
  `;

  await Promise.all(
    adminEmails.map((to) =>
      sendEmail({ to, subject, html }).catch((err) => {
        console.error("[admin notify failed]", { to, subject, err });
      }),
    ),
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const signalInquirySchema = z.object({
  signalId: z.string().min(1),
  message: z.string().trim().min(5).max(4000),
  shareWhatsapp: z.boolean().optional().default(false),
  shareEmail: z.boolean().optional().default(false),
});

/**
 * Symmetric counterpart of `sendHostInquiry` — used when a host (or any other
 * approved user) wants to contact the author of a Señal. The created Message
 * row carries `signalId` set and `listingId` left null so the inbox can route
 * it to the Señal-anchored thread.
 */
export async function sendSignalInquiry(
  input: z.infer<typeof signalInquirySchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Iniciá sesión." };
  if (!isUserApproved(session)) {
    return { ok: false, error: "Tu cuenta está pendiente de aprobación." };
  }

  const previewBlock = designPreviewWriteBlockedMessage(session);
  if (previewBlock) return { ok: false, error: previewBlock };

  const parsed = signalInquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Mensaje no válido." };

  const alreadySent = await prisma.message.findFirst({
    where: {
      signalId: parsed.data.signalId,
      senderId: session.user.id,
      bookingId: null,
    },
    select: { id: true },
  });
  if (alreadySent) {
    return { ok: false, error: "Ya enviaste una solicitud para esta señal." };
  }

  if (!rateLimit(`signal-inquiry:${session.user.id}`, 6, 60_000)) {
    return { ok: false, error: "Demasiadas solicitudes. Esperá un momento." };
  }

  const signal = await prisma.signal.findUnique({
    where: { id: parsed.data.signalId },
    include: { user: true },
  });
  if (!signal) return { ok: false, error: "Señal no encontrada." };
  if (signal.status === "DRAFT") {
    return { ok: false, error: "Esta señal todavía no está publicada." };
  }
  if (signal.userId === session.user.id) {
    return { ok: false, error: "No podés enviarte un mensaje a vos mismo." };
  }

  await prisma.message.create({
    data: {
      signalId: signal.id,
      listingId: null,
      bookingId: null,
      senderId: session.user.id,
      body: parsed.data.message,
    },
  });

  const recipientEmail = signal.user.email?.trim();
  if (recipientEmail) {
    const name = session.user.name?.trim() || "—";
    const sharedEmail = parsed.data.shareEmail ? session.user.email?.trim() || "" : "";
    const sharedWhatsapp = parsed.data.shareWhatsapp
      ? (session.user as { whatsappNumber?: string }).whatsappNumber?.trim() || ""
      : "";

    const contactLines: string[] = [
      `<li><strong>Nombre</strong>: ${escapeHtml(name)}</li>`,
    ];
    if (sharedEmail) {
      contactLines.push(
        `<li><strong>Email</strong>: ${escapeHtml(sharedEmail)}</li>`,
      );
    }
    if (sharedWhatsapp) {
      contactLines.push(
        `<li><strong>WhatsApp</strong>: ${escapeHtml(sharedWhatsapp)}</li>`,
      );
    }
    const noContactNote =
      !sharedEmail && !sharedWhatsapp
        ? `<p style="color:#666;font-size:13px;">Esta persona eligió no compartir email ni WhatsApp. Respondé desde la plataforma.</p>`
        : "";

    const subject = `Nueva consulta sobre tu señal`;
    const html = `
      <p><strong>Te escribieron por tu señal en encontrate.es</strong>.</p>
      <ul>
        ${contactLines.join("\n        ")}
      </ul>
      ${noContactNote}
      <p><strong>Mensaje</strong>:</p>
      <pre style="white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono','Courier New',monospace;line-height:1.4;margin:0;">${escapeHtml(
        parsed.data.message,
      )}</pre>
    `;
    await sendEmail({ to: recipientEmail, subject, html }).catch(() => {});
  }

  revalidatePath("/mis-cosas/mensajes");
  revalidatePath(`/signals/${signal.id}`);

  return { ok: true };
}

