import { useState, type FormEvent } from 'react';
import { ArrowLeft, Coffee, Loader2, LockKeyhole, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const ADMIN_EMAIL = 'commongrounds.cafeco@gmail.com';
type LoginMode = 'sign-in' | 'create';
type LoginStatus = 'idle' | 'submitting' | 'error' | 'created' | 'reset-sent';

function getAuthMessage(message: string, mode: LoginMode): string {
  const normalized = message.toLowerCase();
  if (normalized.includes('already registered') || normalized.includes('already been registered')) return 'This administrator account already exists. Switch to Sign in and use its password.';
  if (normalized.includes('email not confirmed')) return 'The administrator email has not been confirmed yet. Check the inbox for the confirmation message.';
  if (normalized.includes('invalid login credentials')) return 'The email or password did not match. If the account already exists, use Sign in instead of Create account.';
  if (normalized.includes('weak_password') || normalized.includes('known to be weak') || normalized.includes('pwned')) return 'That password is not accepted because it appears in known compromised-password lists. Please choose a different password with more unusual words, numbers, and symbols.';
  if (normalized.includes('signup is disabled')) return 'Administrator account creation is disabled in the database settings. Enable email/password sign-up, then try again.';
  if (mode === 'create') return 'The administrator account could not be created. Please try again or switch to Sign in if it already exists.';
  return 'We could not sign you in. Please check the password and try again.';
}

export function AdminLogin() {
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<LoginMode>('create');
  const [status, setStatus] = useState<LoginStatus>('idle');
  const [message, setMessage] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('submitting');
    setMessage('');
    try {
      const result = mode === 'sign-in'
        ? await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password })
        : await supabase.auth.signUp({ email: ADMIN_EMAIL, password });
      if (result.error) {
        setStatus('error');
        setMessage(getAuthMessage(result.error.message, mode));
        return;
      }
      if (mode === 'create' && !result.data.session) {
        setStatus('created');
        setMessage('The account was created. Check the administrator inbox for a confirmation email, then return here and sign in.');
        return;
      }
      setStatus('idle');
    } catch {
      setStatus('error');
      setMessage('We could not reach the administrator sign-in service. Please try again.');
    }
  };

  const sendPasswordReset = async () => {
    setStatus('submitting');
    setMessage('');
    const { error } = await supabase.auth.resetPasswordForEmail(ADMIN_EMAIL, { redirectTo: window.location.origin });
    if (error) {
      setStatus('error');
      setMessage('We could not send a password reset email. Please try again.');
      return;
    }
    setStatus('reset-sent');
    setMessage('If this administrator account exists, a password reset email has been sent.');
  };

  const toggleMode = () => {
    setMode((current) => current === 'sign-in' ? 'create' : 'sign-in');
    setStatus('idle');
    setMessage('');
    setPassword('');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-100 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-espresso-700 transition hover:text-espresso-950"><ArrowLeft className="h-4 w-4" /> Back to Common Grounds</a>
        <div className="mt-10 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-espresso-950 text-caramel-400"><Coffee className="h-7 w-7" /></div><h1 className="mt-5 font-serif text-3xl font-bold text-espresso-950">Event inquiries</h1><p className="mt-2 text-sm text-espresso-700/75">{mode === 'sign-in' ? 'Sign in to manage event inquiries.' : 'Create the administrator account to get started.'}</p></div>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div><label className="mb-1.5 block text-sm font-semibold text-espresso-900">Administrator email</label><input value={ADMIN_EMAIL} readOnly className="w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-espresso-700" /></div>
          <div><label className="mb-1.5 block text-sm font-semibold text-espresso-900">Password</label><div className="relative"><LockKeyhole className="absolute left-4 top-3.5 h-4 w-4 text-espresso-400" /><input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-cream-300 bg-cream-50 py-3 pl-11 pr-4 text-espresso-950 outline-none focus:border-caramel-500 focus:ring-2 focus:ring-caramel-200" /></div></div>
          {message && <p className={`rounded-xl px-4 py-3 text-sm ${status === 'created' || status === 'reset-sent' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`} role="alert">{message}</p>}
          <button type="submit" disabled={status === 'submitting'} className="flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-950 px-5 py-3.5 font-semibold text-cream-50 transition hover:bg-espresso-800 disabled:opacity-60">{status === 'submitting' && <Loader2 className="h-5 w-5 animate-spin" />}{mode === 'sign-in' ? 'Sign in' : 'Create administrator account'}</button>
        </form>
        {mode === 'sign-in' && <button type="button" onClick={() => void sendPasswordReset()} disabled={status === 'submitting'} className="mt-4 inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-espresso-600 hover:text-espresso-950 disabled:opacity-60"><Mail className="h-4 w-4" /> Forgot password?</button>}
        <button type="button" onClick={toggleMode} className="mt-5 w-full text-center text-sm font-semibold text-caramel-700 hover:text-caramel-800">{mode === 'sign-in' ? 'First time here? Create the administrator account' : 'Already have an account? Sign in'}</button>
      </div>
    </main>
  );
}
