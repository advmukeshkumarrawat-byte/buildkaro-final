import { useEffect, useState } from 'react';
import { getSupabase } from '~/lib/supabase/client';
import { AuthModal } from '~/components/auth/AuthModal';
import { BuyCreditsButton } from '~/components/billing/BuyCreditsButton';

export function CommercialControls() {
  const [user, setUser] = useState<any>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  const fetchCredits = (userId: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase
      .from('user_credits')
      .select('credits')
      .eq('user_id', userId)
      .single()
      .then(({ data }: any) => {
        if (data) setCredits(data.credits);
      });
  };

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }: any) => {
      if (data?.user) {
        setUser(data.user);
        fetchCredits(data.user.id);
      }
    });

    const interval = setInterval(() => {
      supabase.auth.getUser().then(({ data }: any) => {
        if (data?.user) fetchCredits(data.user.id);
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <>
      {user ? (
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-600/20 border border-emerald-500 px-3 py-1 text-xs font-semibold text-emerald-300">
            Credits: {credits ?? 5}
          </span>
          <BuyCreditsButton user={user} onSuccess={() => fetchCredits(user.id)} />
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
