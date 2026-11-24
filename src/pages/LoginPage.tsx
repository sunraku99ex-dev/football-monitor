import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';
import { Tabs } from '../components/ui/Panel';

type Mode = 'signin' | 'signup';

const inputClass =
  'w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500';

export function LoginPage() {
  const { session } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/fan-zone" replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage({ type: 'error', text: error.message });
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username } } });
      // A failing profile insert (unique username) surfaces as a generic database error.
      if (error?.message.includes('Database error')) setMessage({ type: 'error', text: 'That username is taken. Try another one.' });
      else if (error) setMessage({ type: 'error', text: error.message });
      else if (!data.session) setMessage({ type: 'info', text: 'Check your email to confirm your account, then sign in.' });
    }
    setBusy(false);
  };

  return (
    <div className="py-16 px-4 max-w-md mx-auto">
      <form onSubmit={onSubmit} className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold font-heading text-white">{mode === 'signin' ? 'Sign in' : 'Create account'}</h1>
          <Tabs
            options={[
              { value: 'signin', label: 'SIGN IN' },
              { value: 'signup', label: 'SIGN UP' },
            ]}
            value={mode}
            onChange={(m) => {
              setMode(m);
              setMessage(null);
            }}
          />
        </div>

        {mode === 'signup' && (
          <input
            required
            minLength={3}
            maxLength={24}
            pattern="[A-Za-z0-9_]+"
            title="Letters, numbers and _ only"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        )}
        <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        <input
          required
          type="password"
          minLength={6}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />

        {message && <p className={`text-xs ${message.type === 'error' ? 'text-red-300' : 'text-emerald-300'}`}>{message.text}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm font-heading"
        >
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>
    </div>
  );
}
