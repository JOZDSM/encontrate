"use client";

import { useMemo, useState } from "react";
import { AnimatedIcon } from "@lottiefiles/generative-icons-react";
import { Phone, Mail } from "lucide-react";
import { sendHostInquiry } from "@/app/actions/host-inquiry";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import messageSentIcon, {
  src as messageSentSrc,
} from "@/generative-icons/message-sent.mjs";
import { captureListingContactEvent } from "@/lib/listing-contact-analytics";

function InquirySentConfirmation() {
  const [iconState, setIconState] = useState("Pending");

  return (
    <div
      className="flex flex-col items-center gap-4 px-2 py-10 text-center"
      role="status"
    >
      <AnimatedIcon
        icon={messageSentIcon}
        src={messageSentSrc}
        size={96}
        color="#bbf451"
        variant="outline"
        weight={2}
        motion="strong"
        theme="dark"
        state={iconState}
        onReady={() => setIconState("Sent")}
      />
      <DialogTitle>Tu mensaje fue enviado con éxito</DialogTitle>
    </div>
  );
}

export function ListingHostContact({
  listingId,
  hostEmail,
  hostWhatsappNumber,
  showWhatsappOnListing,
  showEmailOnListing,
}: {
  listingId: string;
  hostEmail: string | null;
  hostWhatsappNumber: string | null;
  showWhatsappOnListing: boolean;
  showEmailOnListing: boolean;
}) {
  const [message, setMessage] = useState("");
  const [shareWhatsapp, setShareWhatsapp] = useState(false);
  const [shareEmail, setShareEmail] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const canSubmit = useMemo(() => message.trim().length >= 5, [message]);

  const phoneDisabled =
    !showWhatsappOnListing || !hostWhatsappNumber?.trim();
  const emailDisabled = !showEmailOnListing || !hostEmail?.trim();
  // Phone and email stay in the component so they can come back without
  // rebuilding the dialogs. They are not shown on the listing for now.
  const showPhoneAndEmail = false;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {showPhoneAndEmail ? (
            <>
          {phoneDisabled ? (
            <Button
              type="button"
              className="rounded-full"
              disabled
              title={
                !showWhatsappOnListing
                  ? "El anfitrión eligió no mostrar el teléfono en esta ficha."
                  : "El anfitrión no cargó teléfono."
              }
            >
              <Phone className="size-4" aria-hidden />
              Teléfono
            </Button>
          ) : (
            <Dialog
              onOpenChange={(open) => {
                if (open) {
                  captureListingContactEvent(
                    "listing_contact_phone_clicked",
                    listingId,
                  );
                }
              }}
            >
              <DialogTrigger
                render={
                  <Button type="button" className="rounded-full">
                    <Phone className="size-4" aria-hidden />
                    Teléfono
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Teléfono</DialogTitle>
                </DialogHeader>
                <div className="text-sm text-muted-foreground">
                  <p className="text-foreground">{hostWhatsappNumber}</p>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {emailDisabled ? (
            <Button
              type="button"
              className="rounded-full"
              disabled
              title={
                !showEmailOnListing
                  ? "El anfitrión eligió no mostrar el email en esta ficha."
                  : "El anfitrión no cargó email."
              }
            >
              <Mail className="size-4" aria-hidden />
              Email
            </Button>
          ) : (
            <Dialog
              onOpenChange={(open) => {
                if (open) {
                  captureListingContactEvent(
                    "listing_contact_email_clicked",
                    listingId,
                  );
                }
              }}
            >
              <DialogTrigger
                render={
                  <Button type="button" className="rounded-full">
                    <Mail className="size-4" aria-hidden />
                    Email
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Email</DialogTitle>
                </DialogHeader>
                <div className="text-sm text-muted-foreground">
                  <p className="text-foreground">{hostEmail}</p>
                </div>
              </DialogContent>
            </Dialog>
          )}
            </>
          ) : null}

          <Dialog
            onOpenChange={(open) => {
              if (open) {
                captureListingContactEvent(
                  "listing_contact_inquiry_opened",
                  listingId,
                );
              }
              setError(null);
              setSent(false);
              // Reset opt-in toggles whenever the dialog opens or closes so
              // each new inquiry starts from a no-share default.
              if (!open) {
                setShareWhatsapp(false);
                setShareEmail(false);
              }
            }}
          >
            <DialogTrigger
              render={
                <Button type="button" className="rounded-full">
                  Contactar
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md">
              {sent ? (
                <InquirySentConfirmation />
              ) : (
                <>
              <DialogHeader>
                <DialogTitle>Contactar</DialogTitle>
                <DialogDescription>
                  Le haremos llegar tu mensaje al anfitrión. Podés elegir si
                  también le compartimos tu número de WhatsApp y/o email para
                  que se comunique con vos.
                </DialogDescription>
              </DialogHeader>
              <form
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!canSubmit || sending) return;
                  setSending(true);
                  setError(null);
                  const res = await sendHostInquiry({
                    listingId,
                    message,
                    shareWhatsapp,
                    shareEmail,
                  });
                  setSending(false);
                  if (!res.ok) {
                    setError(res.error);
                    captureListingContactEvent(
                      "listing_host_inquiry_error",
                      listingId,
                    );
                    return;
                  }
                  captureListingContactEvent(
                    "listing_host_inquiry_submitted",
                    listingId,
                    {
                      share_whatsapp: shareWhatsapp,
                      share_email: shareEmail,
                    },
                  );
                  setMessage("");
                  setShareWhatsapp(false);
                  setShareEmail(false);
                  setSent(true);
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="host-inquiry-message" className="sr-only">
                    Mensaje
                  </Label>
                  <Textarea
                    id="host-inquiry-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    placeholder="Escribí tu mensaje para el anfitrión…"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex cursor-pointer gap-3 rounded-2xl border border-border bg-muted/5 p-4 transition-colors hover:bg-muted/15">
                    <Checkbox
                      checked={shareWhatsapp}
                      onCheckedChange={(v) => setShareWhatsapp(v === true)}
                      className="mt-1 shrink-0"
                      id="host-inquiry-share-wa"
                    />
                    <div className="min-w-0 space-y-1">
                      <span className="block text-sm font-semibold text-foreground">
                        Compartir mi número de WhatsApp con el anfitrión
                      </span>
                      <span className="block text-sm leading-5 text-muted-foreground">
                        Si lo marcás, el anfitrión podrá escribirte directo a
                        WhatsApp.
                      </span>
                    </div>
                  </label>

                  <label className="flex cursor-pointer gap-3 rounded-2xl border border-border bg-muted/5 p-4 transition-colors hover:bg-muted/15">
                    <Checkbox
                      checked={shareEmail}
                      onCheckedChange={(v) => setShareEmail(v === true)}
                      className="mt-1 shrink-0"
                      id="host-inquiry-share-email"
                    />
                    <div className="min-w-0 space-y-1">
                      <span className="block text-sm font-semibold text-foreground">
                        Compartir mi email con el anfitrión
                      </span>
                      <span className="block text-sm leading-5 text-muted-foreground">
                        Si lo marcás, el anfitrión podrá responderte por email
                        fuera de la plataforma.
                      </span>
                    </div>
                  </label>
                </div>

                {error ? (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                ) : null}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    className="rounded-full"
                    disabled={sending || !canSubmit}
                  >
                    {sending ? "Enviando…" : "Enviar"}
                  </Button>
                </div>
              </form>
              </>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
