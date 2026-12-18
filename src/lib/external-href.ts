/** Turn a stored website or Instagram value into an absolute link. */
export function externalHref(raw: string): string {
  const value = raw.trim();
  if (!value) return value;
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  return `https://${value.replace(/^\/+/, "")}`;
}
