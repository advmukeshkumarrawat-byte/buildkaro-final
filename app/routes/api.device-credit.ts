import { type ActionFunctionArgs } from '@react-router/cloudflare';

const SUPA_URL = 'https://' + 'rkhxnccqnxjgqyolulyy' + '.supabase.co';
const SUPA_KEY = 'sb_publishable_-buzzE2VfFdBxCP1fSPP_A_lMy3zfqD';

export async function action({ request }: ActionFunctionArgs) {
  try {
    const { actionType, fingerprint = '', addAmount = 0 } = await request.json<{
      actionType: 'check' | 'deduct' | 'add';
      fingerprint?: string;
      addAmount?: number;
    }>();

    const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown_ip';
    const deviceKey = `${ip}_${fingerprint}`.slice(0, 120);

    const getRes = await fetch(`${SUPA_URL}/rest/v1/device_credits?device_key=eq.${encodeURIComponent(deviceKey)}&select=credits`, {
      headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` },
    });
    const rows = getRes.ok ? await getRes.json() : [];

    let credits = 5;
    if (!rows || rows.length === 0) {
      await fetch(`${SUPA_URL}/rest/v1/device_credits`, {
        method: 'POST',
        headers: {
          apikey: SUPA_KEY,
          Authorization: `Bearer ${SUPA_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ device_key: deviceKey, credits: 5 }),
      });
    } else {
      credits = rows[0].credits;
    }

    if (actionType === 'deduct') {
      if (credits <= 0) {
        return Response.json({ allowed: false, credits: 0, error: 'आपके 5 मुफ़्त क्रेडिट्स समाप्त हो गए हैं! कृपया + Buy 50 Credits (₹199) से रिचार्ज करें।' }, { status: 402 });
      }
      credits -= 1;
      await fetch(`${SUPA_URL}/rest/v1/device_credits?device_key=eq.${encodeURIComponent(deviceKey)}`, {
        method: 'PATCH',
        headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ credits, updated_at: new Date().toISOString() }),
      });
    } else if (actionType === 'add') {
      credits += addAmount;
      await fetch(`${SUPA_URL}/rest/v1/device_credits?device_key=eq.${encodeURIComponent(deviceKey)}`, {
        method: 'PATCH',
        headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ credits, updated_at: new Date().toISOString() }),
      });
    }

    return Response.json({ allowed: true, credits });
  } catch (err: any) {
    return Response.json({ allowed: true, credits: 5, error: err.message });
  }
}
