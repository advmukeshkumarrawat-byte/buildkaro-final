import { type ActionFunctionArgs } from '@react-router/cloudflare';
import { createClient } from '@supabase/supabase-js';

export async function action({ request, context }: ActionFunctionArgs) {
  try {
    const { userId } = await request.json<{ userId?: string }>();
    if (!userId) {
      return Response.json({ allowed: false, error: 'AI का उपयोग करने के लिए पहले Login करें।' }, { status: 401 });
    }

    const env = (context as any)?.cloudflare?.env || process.env;
    const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

    const { data: remaining, error } = await supabase.rpc('deduct_user_credit', {
      target_user_id: userId,
    });

    if (error || remaining < 0) {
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
