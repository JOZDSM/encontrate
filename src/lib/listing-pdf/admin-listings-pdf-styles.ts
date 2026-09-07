import { StyleSheet } from "@react-pdf/renderer";
import { listingPdfTokens as t } from "@/lib/listing-pdf/listing-pdf-tokens";
import { listingPdfPageSize } from "@/lib/listing-pdf/listing-pdf-styles";

export { listingPdfPageSize as adminListingsPdfPageSize };

/** Display size of catalog thumbnails in the PDF (matches light sharp output aspect). */
export const ADMIN_CATALOG_THUMB_WIDTH = 170;
export const ADMIN_CATALOG_THUMB_HEIGHT = 106;

const basePage = {
  backgroundColor: t.background,
  color: t.foreground,
  fontFamily: t.fontFamily,
  fontSize: t.bodySize,
  paddingTop: 16,
  paddingBottom: 16,
  paddingHorizontal: t.padX,
};

export const adminListingsPdfStyles = StyleSheet.create({
  page: {
    ...basePage,
  },
  docTitle: {
    fontSize: 18,
    fontWeight: 600,
    letterSpacing: -0.2,
    color: t.foreground,
    marginBottom: 4,
  },
  docSubtitle: {
    fontSize: t.captionSize,
    color: t.mutedForeground,
    marginBottom: 14,
  },
  item: {
    marginBottom: 2,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: t.secondary,
    borderRadius: t.radiusPill,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: 600,
    color: t.secondaryForeground,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: -0.15,
    color: t.foreground,
    marginBottom: 3,
  },
  pricePrimary: {
    fontSize: 10,
    fontWeight: 600,
    color: t.foreground,
    marginBottom: 1,
  },
  priceSecondary: {
    fontSize: 9,
    color: t.mutedForeground,
    marginBottom: 4,
  },
  sectionHeading: {
    fontSize: 10,
    fontWeight: 600,
    color: t.foreground,
    marginTop: 6,
    marginBottom: 4,
  },
  description: {
    fontSize: 9,
    lineHeight: 1.35,
    color: t.mutedForeground,
    marginBottom: 2,
  },
  specRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 2,
  },
  specCol: {
    flex: 1,
  },
  specLine: {
    marginBottom: 3,
  },
  specLabel: {
    fontSize: 8,
    color: t.mutedForeground,
    marginBottom: 1,
  },
  specValue: {
    fontSize: 9,
    color: t.foreground,
    lineHeight: 1.3,
  },
  photoStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  photoFrame: {
    width: ADMIN_CATALOG_THUMB_WIDTH,
    height: ADMIN_CATALOG_THUMB_HEIGHT,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: t.border,
    backgroundColor: t.photoWell,
    overflow: "hidden",
  },
  photoImage: {
    width: ADMIN_CATALOG_THUMB_WIDTH,
    height: ADMIN_CATALOG_THUMB_HEIGHT,
  },
  photoEmpty: {
    fontSize: 8,
    color: t.mutedForeground,
    marginTop: 6,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: t.border,
    marginTop: 10,
    marginBottom: 10,
  },
});
