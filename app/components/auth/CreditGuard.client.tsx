import { useEffect } from 'react';

export function CreditGuard() {
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request)?.url || '';
      if (url.includes('/api/chat')) {
        let userId = '';
        try {
          const raw = localStorage.getItem('bk_session');
          if (raw) userId = JSON.parse(raw)?.user?.id || '';
        } catch {}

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
