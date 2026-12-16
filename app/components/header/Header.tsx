import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ClientOnly } from 'remix-utils/client-only';
import { chatStore } from '~/lib/stores/chat';
import { classNames } from '~/utils/classNames';
import { HeaderActionButtons } from './HeaderActionButtons.client';
import { ChatDescription } from '~/lib/persistence/ChatDescription.client';
import { supabase } from '~/lib/supabase/client';
import { AuthModal } from '~/components/auth/AuthModal';
import { BuyCreditsButton } from '~/components/billing/BuyCreditsButton';

export function Header() {
  const chat = useStore(chatStore);
  const [user, setUser] = useState<any>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  const fetchCredits = (userId: string) => {
    supabase
      .from('user_credits')
      .select('credits')
      .eq('user_id', userId)
      .single()
      .then(({ data }) => {
        if (data) setCredits(data.credits);
      });
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setUser(data.user);
        fetchCredits(data.user.id);
      }
    });

    const interval = setInterval(() => {
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) fetchCredits(data.user.id);
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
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

pnpm add @supabase/supabase-js

mkdir -p app/lib/supabase app/components/auth app/components/billing

cat << 'EOF' > app/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
