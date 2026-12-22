"use client";

import { Button } from "@/components/ui/button";
import { openCookiePreferences } from "@/lib/cookie-consent";

export function CookiePreferencesButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="rounded-full"
      onClick={() => openCookiePreferences()}
    >
      Cambiar preferencias de cookies
    </Button>
  );
}
