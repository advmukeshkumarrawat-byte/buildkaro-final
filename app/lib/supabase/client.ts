const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_URL = rawUrl.startsWith('http') ? rawUrl.replace(/\/$/, '') : '';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export async function supaAuth(endpoint: string, body: any) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return { error: { message: 'Supabase Keys सेट नहीं हैं' } };
  const res = await fetch(`${SUPABASE_URL}/auth/v1/${endpoint}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) return { error: { message: data.error_description || data.msg || data.message || 'Auth Error' } };
  return { data };
}

export async function supaRpc(fnName: string, params: any, token?: string) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token || SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  return res.ok ? await res.json() : null;
}

export async function supaGetCredits(userId: string, token: string) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/user_credits?user_id=eq.${userId}&select=credits`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  const rows = res.ok ? await res.json() : [];
  return rows?.[0]?.credits ?? null;
}
