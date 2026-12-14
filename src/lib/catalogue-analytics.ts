import posthog from "posthog-js";
import { gaEvent } from "@/lib/ga";

export type ServiceContactOption =
  | "whatsapp"
  | "email"
  | "instagram"
  | "website";

export type ServiceContactSurface = "hero" | "description";

/** Shared dimensions for filtering provider reports in GA4 / Looker Studio. */
export type ServiceAnalyticsProps = {
  serviceId: string;
  slug: string;
  title?: string;
  professionalName?: string;
};

function serviceParams(service: ServiceAnalyticsProps) {
  return {
    service_id: service.serviceId,
    service_slug: service.slug,
    service_title: service.title,
    professional_name: service.professionalName,
  };
}

/** Same event name and properties in GA4 and PostHog. Undefined values are dropped. */
function captureCatalogueEvent(
  name: string,
  params: Record<string, string | undefined> = {},
) {
  gaEvent(name, params);
  const props: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) props[key] = value;
  }
  posthog.capture(name, props);
}

export function captureServiceCardClicked(
  service: ServiceAnalyticsProps,
  catalogueSurface: string,
) {
  captureCatalogueEvent("service_card_clicked", {
    ...serviceParams(service),
    catalogue_surface: catalogueSurface,
  });
}

export function captureServicePageView(service: ServiceAnalyticsProps) {
  captureCatalogueEvent("service_page_view", serviceParams(service));
}

export function captureServiceContactOpenedGa(
  service: ServiceAnalyticsProps,
  surface: ServiceContactSurface,
) {
  captureCatalogueEvent("service_contact_opened", {
    ...serviceParams(service),
    catalogue_surface: surface,
    // Older PostHog insights filter on these names.
    slug: service.slug,
    surface,
  });
}

export function captureServiceContactOptionClickedGa(
  service: ServiceAnalyticsProps,
  option: ServiceContactOption,
  surface: ServiceContactSurface,
) {
  captureCatalogueEvent("service_contact_option_clicked", {
    ...serviceParams(service),
    catalogue_surface: surface,
    contact_option: option,
    slug: service.slug,
    surface,
    option,
  });
}

export function captureServiceOutboundClicked(
  service: ServiceAnalyticsProps,
  option: Extract<ServiceContactOption, "instagram" | "website">,
  catalogueSurface: string,
) {
  captureCatalogueEvent("service_outbound_clicked", {
    ...serviceParams(service),
    catalogue_surface: catalogueSurface,
    contact_option: option,
  });
}

export function captureServiceShareClicked(service: ServiceAnalyticsProps) {
  captureCatalogueEvent("service_share_clicked", serviceParams(service));
}

export function captureCatalogueSearchOpened() {
  captureCatalogueEvent("catalogue_search_opened");
}

export function captureCatalogueSearchResultClicked(
  service: ServiceAnalyticsProps,
) {
  const params = {
    ...serviceParams(service),
    catalogue_surface: "search",
  };
  captureCatalogueEvent("catalogue_search_result_clicked", params);
  captureCatalogueEvent("service_card_clicked", params);
}

/** Contactar open, written to PostHog and GA4. */
export function captureServiceContactOpenedDual(
  service: ServiceAnalyticsProps,
  surface: ServiceContactSurface,
) {
  captureServiceContactOpenedGa(service, surface);
}

/** Contactar option click, written to PostHog and GA4. */
export function captureServiceContactOptionClickedDual(
  service: ServiceAnalyticsProps,
  option: ServiceContactOption,
  surface: ServiceContactSurface,
) {
  captureServiceContactOptionClickedGa(service, option, surface);
}
