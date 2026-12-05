import { useEffect, useState } from 'react';
import { supaGetCredits } from '~/lib/supabase/client';
import { AuthModal } from '~/components/auth/AuthModal';
import { BuyCreditsButton } from '~/components/billing/BuyCreditsButton';

export function CommercialControls() {
  const [session, setSession] = useState<any>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  const refreshCredits = (s: any) => {
    if (!s?.user?.id || !s?.token) return;
    supaGetCredits(s.user.id, s.token).then((c) => {
      if (c !== null) setCredits(c);
    });
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem('bk_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        setSession(parsed);
        refreshCredits(parsed);
      }
    } catch {}
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('bk_session');
    window.location.reload();
  };

  return (
    <>
      {session?.user ? (
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-600/20 border border-emerald-500 px-3 py-1 text-xs font-semibold text-emerald-300">
            Credits: {credits ?? 5}
          </span>
          <BuyCreditsButton user={session.user} token={session.token} onSuccess={() => refreshCredits(session)} />
          <button
            onClick={handleLogout}
            className="rounded-lg bg-gray-800 hover:bg-gray-700 px-3 py-1.5 text-xs text-white border border-gray-600"
          >
            Logout
          </button>
        </div>
      ) : (
        <button
          onClick={() => setAuthOpen(true)}
          className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-1.5 text-sm font-medium text-white shadow"
        >
          Login / Sign Up
        </button>
      )}
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
