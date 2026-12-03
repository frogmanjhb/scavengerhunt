import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  }

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return client;
}

export function getBucketName() {
  return process.env.SUPABASE_BUCKET || "hunt-photos";
}

export async function uploadPhoto(
  buffer: Buffer,
  path: string,
  contentType: string,
): Promise<string> {
  const supabase = getSupabase();
  const bucket = getBucketName();

  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new Error(`Supabase upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export function storagePathFromPublicUrl(photoUrl: string): string | null {
  const marker = `/object/public/${getBucketName()}/`;
  const index = photoUrl.indexOf(marker);
  if (index === -1) return null;
  const path = photoUrl.slice(index + marker.length).split("?")[0];
  if (!path) return null;
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

export async function deleteStoredPhotos(paths: string[]): Promise<void> {
  if (paths.length === 0) return;

  const supabase = getSupabase();
  const bucket = getBucketName();

  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    const { error } = await supabase.storage.from(bucket).remove(batch);
    if (error) {
      throw new Error(`Supabase delete failed: ${error.message}`);
    }
  }
}
