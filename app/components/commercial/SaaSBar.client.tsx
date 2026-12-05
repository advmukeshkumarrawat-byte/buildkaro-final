import { useEffect, useState } from 'react';

const SUPA_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPA_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export function SaaSBar() {
  const [session, setSession] = useState<any>(null);
  const [credits, setCredits] = useState<number>(5);
  const [open, setOpen] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCredits = async (s: any) => {
    if (!SUPA_URL || !SUPA_KEY || !s?.user?.id) return;
    try {
      const r = await fetch(`${SUPA_URL}/rest/v1/user_credits?user_id=eq.${s.user.id}&select=credits`, {
        headers: { apikey: SUPA_KEY, Authorization: `Bearer ${s.token}` },
      });
      const rows = await r.json();
      if (rows?.[0]?.credits !== undefined) setCredits(rows[0].credits);
    } catch {}
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem('bk_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        setSession(parsed);
        loadCredits(parsed);
      }
    } catch {}

    const origFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request)?.url || '';
      if (url.includes('/api/chat')) {
        let userId = '';
        try {
          userId = JSON.parse(localStorage.getItem('bk_session') || '{}')?.user?.id || '';
        } catch {}
        const chk = await origFetch('/api/use-credit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        });
        const resData = await chk.json();
        if (!resData.allowed) {
          alert(resData.error || 'क्रेडिट समाप्त! कृपया रिचार्ज करें।');
          return new Response(JSON.stringify({ error: resData.error }), { status: 402 });
        }
        if (typeof resData.remaining === 'number') setCredits(resData.remaining);
      }
      return origFetch(...args);
    };
    return () => { window.fetch = origFetch; };
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!SUPA_URL || !SUPA_KEY) { setMsg('Supabase Keys सेट नहीं हैं'); return; }
    setLoading(true); setMsg('');
    const ep = isSignUp ? 'signup' : 'token?grant_type=password';
    const r = await fetch(`${SUPA_URL}/auth/v1/${ep}`, {
      method: 'POST',
      headers: { apikey: SUPA_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) {
      setMsg(d.error_description || d.msg || d.message || 'त्रुटि हुई');
    } else if (d.access_token && d.user) {
      const s = { token: d.access_token, user: d.user };
      localStorage.setItem('bk_session', JSON.stringify(s));
      setSession(s);
      setOpen(false);
      loadCredits(s);
    } else {
      setMsg('अकाउंट बन गया! अब Login करें।');
      setIsSignUp(false);
    }
  };

  const handleBuy = async () => {
    if (!session?.user) return;
    setLoading(true);
    if (!(window as any).Razorpay) {
      await new Promise((res) => {
        const sc = document.createElement('script');
        sc.src = 'https://razorpay.com';
        sc.onload = res; sc.onerror = res;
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
    if (!order.id) { alert('ऑर्डर एरर: ' + (order.error || 'Razorpay Key जांचें')); return; }

    const rzp = new (window as any).Razorpay({
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: 'INR',
      name: 'BUILD KARO AI',
      description: '50 AI App Builder Credits',
      order_id: order.id,
      prefill: { email: session.user.email },
      theme: { color: '#2563eb' },
      handler: async () => {
        await fetch(`${SUPA_URL}/rest/v1/rpc/add_user_credits`, {
          method: 'POST',
          headers: { apikey: SUPA_KEY, Authorization: `Bearer ${session.token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ target_user_id: session.user.id, add_amount: 50 }),
        });
        alert('पेमेंट सफल! 50 क्रेडिट्स जोड़ दिए गए हैं।');
        loadCredits(session);
      },
    });
    rzp.open();
  };

  return (
    <>
      {session?.user ? (
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-600/20 border border-emerald-500 px-3 py-1 text-xs font-semibold text-emerald-300">
            Credits: {credits}
          </span>
          <button onClick={handleBuy} disabled={loading} className="rounded-lg bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-bold text-black shadow">
            {loading ? '...' : '+ Buy 50 Credits (₹199)'}
          </button>
          <button onClick={() => { localStorage.removeItem('bk_session'); window.location.reload(); }} className="rounded-lg bg-gray-800 px-2.5 py-1.5 text-xs text-white border border-gray-600">
            Logout
          </button>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-1.5 text-sm font-medium text-white shadow">
          Login / Sign Up
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl bg-gray-900 border border-gray-700 p-6 text-white">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{isSignUp ? 'BUILD KARO - Sign Up' : 'BUILD KARO - Login'}</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleAuth} className="space-y-4">
              <input type="email" placeholder="ईमेल डालें" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-lg bg-gray-800 border border-gray-600 px-4 py-2 text-white" />
              <input type="password" placeholder="पासवर्ड (6+ अक्षर)" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-lg bg-gray-800 border border-gray-600 px-4 py-2 text-white" />
              {msg && <p className="text-sm text-yellow-400">{msg}</p>}
              <button type="submit" disabled={loading} className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white">
                {loading ? 'प्रतीक्षा करें...' : isSignUp ? 'Sign Up (5 मुफ़्त क्रेडिट्स)' : 'Login करें'}
              </button>
            </form>
            <p className="mt-4 text-center text-sm text-gray-400">
              <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-blue-400 underline">
                {isSignUp ? 'पहले से अकाउंट है? Login करें' : 'नया अकाउंट बनाएं (Sign Up)'}
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
