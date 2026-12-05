import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ClientOnly } from 'remix-utils/client-only';
import { chatStore } from '~/lib/stores/chat';
import { classNames } from '~/utils/classNames';
import { HeaderActionButtons } from './HeaderActionButtons.client';
import { ChatDescription } from '~/lib/persistence/ChatDescription.client';
import { getSupabase } from '~/lib/supabase/client';
import { AuthModal } from '~/components/auth/AuthModal';
import { BuyCreditsButton } from '~/components/billing/BuyCreditsButton';

export function Header() {
  const chat = useStore(chatStore);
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
      <header
        className={classNames('flex items-center justify-between px-4 border-b h-[var(--header-height)]', {
          'border-transparent': !chat.started,
          'border-bolt-elements-borderColor': chat.started,
        })}
      >
        <div className="flex items-center gap-2 z-logo text-bolt-elements-textPrimary cursor-pointer">
          <div className="i-ph:sidebar-simple-duotone text-xl" />
          <a href="/" className="text-2xl font-bold text-accent flex items-center tracking-wide">
            BUILD KARO
          </a>
        </div>

        {chat.started && (
          <span className="flex-1 px-4 truncate text-center text-bolt-elements-textPrimary">
            <ClientOnly>{() => <ChatDescription />}</ClientOnly>
          </span>
        )}

        <div className="flex items-center gap-2 z-logo">
          {chat.started && (
            <ClientOnly>
              {() => <HeaderActionButtons chatStarted={chat.started} />}
            </ClientOnly>
          )}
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
        </div>
      </header>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
