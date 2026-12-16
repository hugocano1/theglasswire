import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const GLASS_EDITORIAL_BUCKET = "glass-editorial-images";

let cachedAdmin: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdmin) return cachedAdmin;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase Cloud no está configurado (faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  cachedAdmin = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedAdmin;
}

export async function uploadEditorialImageToSupabase(
  fileName: string,
  buffer: Buffer,
  contentType = "image/jpeg"
): Promise<string | undefined> {
  if (!isSupabaseConfigured()) return undefined;

  const supabase = getSupabaseAdmin();
  const cleanName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-");

  const { error } = await supabase.storage
    .from(GLASS_EDITORIAL_BUCKET)
    .upload(cleanName, buffer, {
      contentType,
      upsert: true,
      cacheControl: "31536000",
    });

  if (error) {
    return undefined;
  }

  const { data } = supabase.storage
    .from(GLASS_EDITORIAL_BUCKET)
    .getPublicUrl(cleanName);

  return data?.publicUrl;
}
