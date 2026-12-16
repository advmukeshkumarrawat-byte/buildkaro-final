import { type ActionFunctionArgs } from '@react-router/cloudflare';

export async function action({ request, context }: ActionFunctionArgs) {
  try {
    const { amount = 19900 } = await request.json<{ amount?: number }>();
    const env = (context as any)?.cloudflare?.env || process.env;
    const keyId = env.VITE_RAZORPAY_KEY_ID;
    const keySecret = env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return Response.json({ error: 'Razorpay API Keys सेट नहीं हैं' }, { status: 500 });
    }

    const auth = btoa(`${keyId}:${keySecret}`);
    const response = await fetch('https://razorpay.com', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`,
      }),
    });

    const order = await response.json();
    return Response.json(order);
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
