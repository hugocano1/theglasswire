export const GLASS_CLOUD_API_BASE =
  process.env.NEXT_PUBLIC_GLASS_API_URL ||
  "https://trahnjzjojepabkpkbdo.supabase.co/functions/v1/glass-api";

export function glassApiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${GLASS_CLOUD_API_BASE}${normalized}`;
}
