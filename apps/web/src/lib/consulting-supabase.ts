export function getConsultingSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Consulting order storage is not configured.");
  return { url, key };
}
export async function supabaseRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, key } = getConsultingSupabaseConfig();
  const response = await fetch(url + "/rest/v1/" + path, {
    ...init,
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(init.headers ?? {}) },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Supabase request failed (" + response.status + "): " + (await response.text()).slice(0, 250));
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}
export async function supabaseStorageRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, key } = getConsultingSupabaseConfig();
  const response = await fetch(url + "/storage/v1/" + path, {
    ...init,
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(init.headers ?? {}) },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Private storage request failed (" + response.status + "): " + (await response.text()).slice(0, 250));
  return await response.json() as T;
}
