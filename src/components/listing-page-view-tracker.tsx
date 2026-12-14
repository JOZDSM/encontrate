"use client";

import { useEffect } from "react";
import { captureListingViewed } from "@/lib/listing-search-analytics";

/** Fires `listing_viewed` once when a guest opens a listing. */
export function ListingPageViewTracker({
  listingId,
  title,
  neighborhood,
  city,
  bedSize,
}: {
  listingId: string;
  title: string;
  neighborhood: string;
  city: string;
  bedSize: "INDIVIDUAL" | "DOBLE";
}) {
  useEffect(() => {
    captureListingViewed({ listingId, title, neighborhood, city, bedSize });
  }, [listingId, title, neighborhood, city, bedSize]);

  return null;
}
