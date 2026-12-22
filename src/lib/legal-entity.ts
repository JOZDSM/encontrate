/** Fill these before treating the legal pages as final. */
export const LEGAL_UPDATED = "22 de diciembre de 2026";

export const legalEntity = {
  name: "[NOMBRE Y APELLIDOS o RAZÓN SOCIAL]",
  taxId: "[NIF o CIF]",
  address:
    "[dirección completa, código postal, localidad, provincia, España]",
  registry: "[Registro Mercantil u otro registro, si corresponde]",
  email: "hola@encontrate.es",
  site: "https://encontrate.es",
} as const;

export function legalIdentityIncomplete(): boolean {
  return [legalEntity.name, legalEntity.taxId, legalEntity.address].some(
    (value) => value.startsWith("["),
  );
}
