import { useState } from 'react';
import { getSupabase } from '~/lib/supabase/client';

export function BuyCreditsButton({ user, onSuccess }: { user: any; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://razorpay.com';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!user) {
      alert('क्रेडिट खरीदने के लिए पहले Login करें!');
      return;
    }

    setLoading(true);
    const loaded = await loadRazorpay();
    if (!loaded) {
      alert('पेमेंट गेटवे लोड नहीं हो पाया।');
      setLoading(false);
      return;
    }

    const res = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 19900 }),
    });
    const order = await res.json();

    if (!order.id) {
      alert('ऑर्डर एरर: ' + (order.error || 'Razorpay Key जांचें'));
      setLoading(false);
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: 'INR',
      name: 'BUILD KARO AI',
      description: '50 AI App Builder Credits',
      order_id: order.id,
      prefill: { email: user.email },
      theme: { color: '#2563eb' },
      handler: async function () {
        const supabase = getSupabase();
        if (supabase) {
          await supabase.rpc('add_user_credits', {
            target_user_id: user.id,
            add_amount: 50,
          });
        }
        alert('पेमेंट सफल! आपके अकाउंट में 50 क्रेडिट्स जोड़ दिए गए हैं।');
        onSuccess();
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
    setLoading(false);
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="rounded-lg bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-bold text-black shadow transition"
    >
      {loading ? 'लोड हो रहा है...' : '+ Buy 50 Credits (₹199)'}
    </button>
  );
}
