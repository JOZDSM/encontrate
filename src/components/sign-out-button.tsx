"use client";

import { signOut } from "next-auth/react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export function SignOutButton({
  className,
  variant = "outline",
  size = "default",
}: Pick<ComponentProps<typeof Button>, "className" | "variant" | "size">) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={() => {
        void signOut({ redirectTo: "/" });
      }}
    >
      Cerrar sesión
    </Button>
  );
}
