import posthog from "posthog-js";
import {
  BARCELONA_ZONE_LABELS,
  BARCELONA_ZONE_ORDER,
  parseBarcelonaZonesParam,
} from "@/lib/barcelona-zones";
import { listingBedSizeLabel } from "@/lib/listing-detail-format";
import { LISTING_WINDOW_OPTIONS } from "@/lib/listing-window-options";

/** Filters from the listings results URL. Empty strings mean "not set". */
export type ListingSearchInput = {
  city?: string;
  country?: string;
  zones?: string;
  dateMode?: string;
  checkIn?: string;
  checkOut?: string;
  flexDays?: string;
  flexStay?: string;
  flexMonths?: string;
  bedSize?: string;
  windowType?: string;
  roomSizeSqm?: string;
  furnished?: string;
  apartmentRooms?: string;
  apartmentBaths?: string;
  apartmentSizeSqm?: string;
  wifi?: string;
  resultCount: number;
};

const FLEX_STAY_LABELS: Record<string, string> = {
  weekend: "Fin de semana",
  week: "Una semana",
  month: "Un mes",
};

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function zoneLabel(raw: string | undefined): string | undefined {
  const slugs = parseBarcelonaZonesParam(raw);
  if (!slugs.length) return undefined;
  const selected = new Set(slugs);
  const labels = BARCELONA_ZONE_ORDER.filter((slug) => selected.has(slug)).map(
    (slug) => BARCELONA_ZONE_LABELS[slug],
  );
  return labels.length ? labels.join(", ") : undefined;
}

function bedLabel(raw: string | undefined): string | undefined {
  if (raw === "INDIVIDUAL" || raw === "DOBLE") return listingBedSizeLabel(raw);
  return undefined;
}

function windowLabel(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  return LISTING_WINDOW_OPTIONS.find((option) => option.value === raw)?.title;
}

function roomSizeLabel(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  if (raw === "21") return "+20 m²";
  const size = Number(raw);
  if (!Number.isFinite(size) || size <= 0) return undefined;
  return `${size} m²`;
}

function yesNoLabel(
  raw: string | undefined,
  yes: string,
  no: string,
): string | undefined {
  if (raw === "yes") return yes;
  if (raw === "no") return no;
  return undefined;
}

function flexStayLabel(raw: string | undefined): string | undefined {
  const labels = (raw ?? "")
    .split(",")
    .map((part) => FLEX_STAY_LABELS[part.trim()])
    .filter(Boolean);
  return labels.length ? labels.join(", ") : undefined;
}

function shortDate(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${Number(day)}/${Number(month)}/${year}`;
}

function flexDaysLabel(raw: string | undefined): string | undefined {
  const days = Number(raw);
  if (!Number.isFinite(days) || days <= 0) return undefined;
  return days === 1 ? "±1 día" : `±${days} días`;
}

/** Properties for `listing_search_performed`, or null when no real filter is set. */
export function listingSearchEventProps(
  input: ListingSearchInput,
): Record<string, string | number> | null {
  const zones = zoneLabel(input.zones);
  const checkIn = shortDate(clean(input.checkIn));
  const checkOut = shortDate(clean(input.checkOut));
  const flexDays = flexDaysLabel(input.flexDays);
  const flexStay = flexStayLabel(input.flexStay);
  const flexMonths = clean(input.flexMonths);
  const bedSize = bedLabel(clean(input.bedSize));
  const windowType = windowLabel(clean(input.windowType));
  const roomSize = roomSizeLabel(clean(input.roomSizeSqm));
  const furnished = yesNoLabel(input.furnished, "Amueblada", "Sin amueblar");
  const apartmentRooms = clean(input.apartmentRooms);
  const apartmentBaths = clean(input.apartmentBaths);
  const apartmentSize = roomSizeLabel(clean(input.apartmentSizeSqm));
  const wifi = yesNoLabel(input.wifi, "Con wifi", "Sin wifi");

  const summary = [
    zones,
    checkIn && checkOut ? `${checkIn} – ${checkOut}` : undefined,
    flexDays,
    flexStay,
    flexMonths,
    bedSize,
    windowType,
    roomSize ? `Habitación ${roomSize}` : undefined,
    furnished,
    apartmentRooms
      ? `${apartmentRooms} ${apartmentRooms === "1" ? "habitación" : "habitaciones"}`
      : undefined,
    apartmentBaths
      ? `${apartmentBaths} ${apartmentBaths === "1" ? "baño" : "baños"}`
      : undefined,
    apartmentSize ? `Piso ${apartmentSize}` : undefined,
    wifi,
  ].filter(Boolean);

  if (!summary.length) return null;

  return {
    search_summary: summary.join(" · "),
    result_count: input.resultCount,
    ...(clean(input.city) ? { city: clean(input.city) } : {}),
    ...(clean(input.country) ? { country: clean(input.country) } : {}),
    ...(zones ? { zones } : {}),
    ...(input.dateMode === "flex" ? { date_mode: "flexible" } : {}),
    ...(checkIn ? { check_in: checkIn } : {}),
    ...(checkOut ? { check_out: checkOut } : {}),
    ...(flexDays ? { flex_days: flexDays } : {}),
    ...(flexStay ? { flex_stay: flexStay } : {}),
    ...(flexMonths ? { flex_months: flexMonths } : {}),
    ...(bedSize ? { bed_size: bedSize } : {}),
    ...(windowType ? { window_type: windowType } : {}),
    ...(roomSize ? { room_size: roomSize } : {}),
    ...(furnished ? { furnished } : {}),
    ...(apartmentRooms ? { apartment_rooms: apartmentRooms } : {}),
    ...(apartmentBaths ? { apartment_baths: apartmentBaths } : {}),
    ...(apartmentSize ? { apartment_size: apartmentSize } : {}),
    ...(wifi ? { wifi } : {}),
  };
}

/**
 * Records the room search that produced the current results.
 * Unfiltered visits to /listings are skipped; those already show up as pageviews.
 */
export function captureListingSearchPerformed(input: ListingSearchInput) {
  const props = listingSearchEventProps(input);
  if (!props) return;
  posthog.capture("listing_search_performed", props);
}

export function captureListingViewed(listing: {
  listingId: string;
  title: string;
  neighborhood: string;
  city: string;
  bedSize: "INDIVIDUAL" | "DOBLE";
}) {
  posthog.capture("listing_viewed", {
    listing_id: listing.listingId,
    listing_title: listing.title.slice(0, 120),
    neighborhood: listing.neighborhood,
    city: listing.city,
    bed_size: listingBedSizeLabel(listing.bedSize),
  });
}
