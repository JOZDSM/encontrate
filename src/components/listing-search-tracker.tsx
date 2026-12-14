"use client";

import { useEffect } from "react";
import {
  captureListingSearchPerformed,
  type ListingSearchInput,
} from "@/lib/listing-search-analytics";

/** Fires `listing_search_performed` when a filtered room search is shown. */
export function ListingSearchTracker(props: ListingSearchInput) {
  const key = JSON.stringify(props);

  useEffect(() => {
    captureListingSearchPerformed(JSON.parse(key) as ListingSearchInput);
  }, [key]);

  return null;
}
