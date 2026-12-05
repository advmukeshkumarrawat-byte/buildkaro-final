import { useState } from 'react';
import { getSupabase } from '~/lib/supabase/client';

export function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;

    setLoading(true);
    setMessage('');

    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) {
      setMessage(error.message);
    } else {
      setMessage(isSignUp ? 'अकाउंट बन गया! अब Login करें।' : 'लॉगिन सफल!');
      if (!isSignUp) {
        onClose();
        window.location.reload();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-xl bg-gray-900 border border-gray-700 p-6 text-white shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{isSignUp ? 'BUILD KARO - नया अकाउंट' : 'BUILD KARO - लॉगिन'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        <form onSubmit={handleAuth} className="space-y-4">
          <input
            type="email"
            placeholder="अपना ईमेल डालें"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg bg-gray-800 border border-gray-600 px-4 py-2.5 text-white"
          />
          <input
            type="password"
            placeholder="पासवर्ड (कम से कम 6 अक्षर)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg bg-gray-800 border border-gray-600 px-4 py-2.5 text-white"
          />
          {message && <p className="text-sm text-yellow-400">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 py-2.5 font-semibold text-white"
          >
            {loading ? 'प्रतीक्षा करें...' : isSignUp ? 'Sign Up (5 मुफ़्त क्रेडिट्स पाएं)' : 'Login करें'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-400">
          {isSignUp ? 'पहले से अकाउंट है?' : 'नया अकाउंट बनाना है?'}{' '}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-blue-400 underline ml-1"
          >
            {isSignUp ? 'Login करें' : 'Sign Up करें'}
          </button>
        </p>
      </div>
    </div>
  );
}
