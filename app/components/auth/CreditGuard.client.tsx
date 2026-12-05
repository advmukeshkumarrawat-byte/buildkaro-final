import { useEffect } from 'react';
import { supabase } from '~/lib/supabase/client';

export function CreditGuard() {
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request)?.url || '';
      if (url.includes('/api/chat')) {
        const { data } = await supabase.auth.getUser();
        const userId = data?.user?.id;
        const checkRes = await originalFetch('/api/use-credit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        });
        const checkData = await checkRes.json();
        if (!checkData.allowed) {
          alert(checkData.error || 'क्रेडिट समाप्त!');
          return new Response(JSON.stringify({ error: checkData.error }), { status: 402 });
        }
      }
      return originalFetch(...args);
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}
