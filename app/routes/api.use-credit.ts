import { type ActionFunctionArgs } from '@react-router/cloudflare';

export async function action({ request, context }: ActionFunctionArgs) {
  try {
    const { userId } = await request.json<{ userId?: string }>();
    if (!userId) {
      return Response.json({ allowed: false, error: 'AI का उपयोग करने के लिए पहले Login करें।' }, { status: 401 });
    }

    const env = (context as any)?.cloudflare?.env || process.env;
    const url = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
    const key = env.VITE_SUPABASE_ANON_KEY || '';

    const res = await fetch(`${url}/rest/v1/rpc/deduct_user_credit`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ target_user_id: userId }),
    });

    const remaining = res.ok ? await res.json() : -1;

    if (typeof remaining !== 'number' || remaining < 0) {
      return Response.json(
        { allowed: false, error: 'आपके क्रेडिट्स खत्म हो गए हैं! कृपया + Buy 50 Credits (₹199) पर क्लिक करके रिचार्ज करें।' },
        { status: 402 }
      );
    }

    return Response.json({ allowed: true, remaining });
  } catch (err: any) {
    return Response.json({ allowed: false, error: err.message }, { status: 500 });
  }
}
