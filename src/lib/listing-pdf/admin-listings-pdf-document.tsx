import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import {
  listingBedSizeLabel,
  listingPriceDisplayLines,
  listingWindowTypesLabel,
} from "@/lib/listing-detail-format";
import {
  adminListingsPdfPageSize,
  adminListingsPdfStyles as s,
} from "@/lib/listing-pdf/admin-listings-pdf-styles";
import type { ListingPdfPhotoSource } from "@/lib/listing-pdf/fetch-listing-photo-src";
import { listingDescriptionPlainText } from "@/lib/listing-pdf/listing-description-plain";
import type { ListingWindowValue } from "@/lib/listing-window-options";

export type AdminListingsPdfListing = {
  title: string;
  neighborhood: string;
  description: string;
  priceMonthlyEur: number | null;
  priceNote: string | null;
  bedSize: "INDIVIDUAL" | "DOBLE";
  windowTypes: ListingWindowValue[];
  roomSizeSqm: number;
  furnished: boolean;
  apartmentRooms: number;
  apartmentBaths: number;
  apartmentSizeSqm: number;
  wifi: boolean;
  photos: ListingPdfPhotoSource[];
};

export type AdminListingsPdfProps = {
  listings: AdminListingsPdfListing[];
  generatedAtLabel: string;
};

function SpecLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.specLine}>
      <Text style={s.specLabel}>{label}</Text>
      <Text style={s.specValue}>{value}</Text>
    </View>
  );
}

export function AdminListingsPdfDocument({
  listings,
  generatedAtLabel,
}: AdminListingsPdfProps) {
  const countLabel =
    listings.length === 1 ? "1 habitación" : `${listings.length} habitaciones`;

  return (
    <Document title="Todos los anuncios" subject="Listado de anuncios">
      <Page size={adminListingsPdfPageSize} style={s.page} wrap>
        <Text style={s.docTitle}>Todos los anuncios</Text>
        <Text style={s.docSubtitle}>
          {countLabel} · {generatedAtLabel}
        </Text>

        {listings.length === 0 ? (
          <Text style={s.description}>No hay anuncios cargados.</Text>
        ) : (
          listings.map((listing, index) => {
            const priceLines = listingPriceDisplayLines(
              listing.priceNote,
              listing.priceMonthlyEur,
            );
            const description = listingDescriptionPlainText(listing.description);

            return (
              <View
                key={`${listing.neighborhood}-${listing.title}-${index}`}
                style={s.item}
              >
                <View style={s.badge}>
                  <Text style={s.badgeText}>{listing.neighborhood}</Text>
                </View>
                <Text style={s.itemTitle}>{listing.title}</Text>
                {priceLines.primary ? (
                  <Text style={s.pricePrimary}>{priceLines.primary}</Text>
                ) : null}
                {priceLines.secondary ? (
                  <Text style={s.priceSecondary}>{priceLines.secondary}</Text>
                ) : null}

                <Text style={s.sectionHeading}>Características</Text>
                <View style={s.specRow}>
                  <View style={s.specCol}>
                    <SpecLine
                      label="Tamaño de cama"
                      value={listingBedSizeLabel(listing.bedSize)}
                    />
                    <SpecLine
                      label="Ventana"
                      value={listingWindowTypesLabel(listing.windowTypes)}
                    />
                    <SpecLine
                      label="Tamaño habitación"
                      value={`${listing.roomSizeSqm} m² aprox.`}
                    />
                    <SpecLine
                      label="Amueblada"
                      value={listing.furnished ? "Sí" : "No"}
                    />
                  </View>
                  <View style={s.specCol}>
                    <SpecLine
                      label="Nº habitaciones"
                      value={String(listing.apartmentRooms)}
                    />
                    <SpecLine
                      label="Nº baños"
                      value={String(listing.apartmentBaths)}
                    />
                    <SpecLine
                      label="Tamaño piso"
                      value={`${listing.apartmentSizeSqm} m² aprox.`}
                    />
                    <SpecLine
                      label="WIFI"
                      value={listing.wifi ? "Sí" : "No"}
                    />
                  </View>
                </View>

                {description ? (
                  <>
                    <Text style={s.sectionHeading}>Descripción</Text>
                    <Text style={s.description}>{description}</Text>
                  </>
                ) : null}

                <Text style={s.sectionHeading}>Fotos</Text>
                {listing.photos.length > 0 ? (
                  <View style={s.photoStrip}>
                    {listing.photos.map((photo, photoIndex) => (
                      <View
                        key={`photo-${index}-${photoIndex}`}
                        style={s.photoFrame}
                      >
                        {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image */}
                        <Image src={photo.src} style={s.photoImage} />
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={s.photoEmpty}>
                    Este anuncio no tiene fotos cargadas.
                  </Text>
                )}

                {index < listings.length - 1 ? (
                  <View style={s.separator} />
                ) : null}
              </View>
            );
          })
        )}
      </Page>
    </Document>
  );
}
