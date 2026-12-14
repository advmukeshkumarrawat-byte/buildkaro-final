import { useEffect, useState } from 'react';

const RZP_KEY = 'rzp_test_U7qgWioD3p9wIL';

function getDeviceFingerprint() {
  try {
    const raw = [navigator.userAgent, screen.width, screen.height, Intl.DateTimeFormat().resolvedOptions().timeZone].join('|');
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(36);
  } catch {
    return 'dev0';
  }
}

export function SaaSBar() {
  const [credits, setCredits] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const fp = getDeviceFingerprint();

    fetch('/api/device-credit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actionType: 'check', fingerprint: fp }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.credits === 'number') setCredits(d.credits);
      })
      .catch(() => {});

    const origFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request)?.url || '';
      if (url.includes('/api/chat')) {
        const chk = await origFetch('/api/device-credit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actionType: 'deduct', fingerprint: fp }),
        });
        const resData = await chk.json();
        if (!resData.allowed) {
          alert(resData.error || 'क्रेडिट समाप्त! कृपया + Buy 50 Credits (₹199) से रिचार्ज करें।');
          return new Response(JSON.stringify({ error: resData.error }), { status: 402 });
        }
        if (typeof resData.credits === 'number') setCredits(resData.credits);
      }
      return origFetch(...args);
    };

    return () => {
      window.fetch = origFetch;
    };
  }, []);

  const handleBuy = async () => {
    setLoading(true);
    if (!(window as any).Razorpay) {
      await new Promise((res) => {
        const sc = document.createElement('script');
        sc.src = 'https://' + 'https://razorpay.com';
        sc.onload = res;
        sc.onerror = res;
        document.body.appendChild(sc);
      });
    }

    const r = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 19900 }),
    });
    const order = await r.json();
    setLoading(false);

    if (!order.id) {
      alert('ऑर्डर एरर: ' + (order.error || 'Razorpay Key जांचें'));
      return;
    }

    const fp = getDeviceFingerprint();
    const rzp = new (window as any).Razorpay({
      key: RZP_KEY,
      amount: order.amount,
      currency: 'INR',
      name: 'BUILD KARO AI',
      description: '50 AI App Builder Credits',
      order_id: order.id,
      theme: { color: '#2563eb' },
      handler: async () => {
        const addRes = await fetch('/api/device-credit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actionType: 'add', fingerprint: fp, addAmount: 50 }),
        });
        const addData = await addRes.json();
        if (typeof addData.credits === 'number') setCredits(addData.credits);
        alert('पेमेंट सफल! आपके डिवाइस में 50 क्रेडिट्स जोड़ दिए गए हैं।');
      },
    });
    rzp.open();
  };

  return (
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-emerald-600/20 border border-emerald-500 px-3 py-1 text-xs font-semibold text-emerald-300">
        Credits: {credits}
      </span>
      <button
        onClick={handleBuy}
        disabled={loading}
        className="rounded-lg bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-bold text-black shadow transition"
      >
        {loading ? 'लोड हो रहा है...' : '+ Buy 50 Credits (₹199)'}
      </button>
    </div>
  );
}
