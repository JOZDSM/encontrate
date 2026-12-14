import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listingSearchEventProps } from "@/lib/listing-search-analytics";
import { normalizeSearchQuery } from "@/lib/catalogue-analytics";

describe("listing search analytics", () => {
  it("skips an unfiltered results page", () => {
    assert.equal(
      listingSearchEventProps({
        city: "Barcelona",
        country: "España",
        dateMode: "exact",
        flexDays: "0",
        resultCount: 12,
      }),
      null,
    );
  });

  it("summarizes the filters people actually set", () => {
    const props = listingSearchEventProps({
      city: "Barcelona",
      country: "España",
      zones: "gracia,eixample",
      dateMode: "exact",
      checkIn: "2026-06-01",
      checkOut: "2026-06-15",
      bedSize: "DOBLE",
      resultCount: 3,
    });

    assert.equal(
      props?.search_summary,
      "Gràcia, Eixample · 1/6/2026 – 15/6/2026 · Cama doble",
    );
    assert.equal(props?.zones, "Gràcia, Eixample");
    assert.equal(props?.result_count, 3);
    assert.equal(props?.bed_size, "Cama doble");
  });
});

describe("catalogue search query", () => {
  it("groups the same words regardless of case and spacing", () => {
    assert.equal(normalizeSearchQuery("  Masaje   Thai "), "masaje thai");
  });
});
