import { useState } from 'react';
import { ArrowLeft, Coffee, Loader2, LockKeyhole } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function AdminLogin() {
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'sign-in' | 'create'>('sign-in');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error' | 'created'>('idle');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('submitting');
    const result = mode === 'sign-in'
      ? await supabase.auth.signInWithPassword({ email: 'commongrounds.cafeco@gmail.com', password })
      : await supabase.auth.signUp({ email: 'commongrounds.cafeco@gmail.com', password });
    if (result.error) setStatus('error');
    else setStatus(mode === 'create' ? 'created' : 'idle');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-100 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-espresso-700 transition hover:text-espresso-950"><ArrowLeft className="h-4 w-4" /> Back to Common Grounds</a>
        <div className="mt-10 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-espresso-950 text-caramel-400"><Coffee className="h-7 w-7" /></div><h1 className="mt-5 font-serif text-3xl font-bold text-espresso-950">Event inquiries</h1><p className="mt-2 text-sm text-espresso-700/75">Administrator access for Common Grounds</p></div>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div><label className="mb-1.5 block text-sm font-semibold text-espresso-900">Administrator email</label><input value="commongrounds.cafeco@gmail.com" readOnly className="w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-espresso-700" /></div>
          <div><label className="mb-1.5 block text-sm font-semibold text-espresso-900">Password</label><div className="relative"><LockKeyhole className="absolute left-4 top-3.5 h-4 w-4 text-espresso-400" /><input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-cream-300 bg-cream-50 py-3 pl-11 pr-4 text-espresso-950 outline-none focus:border-caramel-500 focus:ring-2 focus:ring-caramel-200" /></div></div>
          {status === 'error' && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">We couldn't sign you in. Check the password or create the administrator account first.</p>}
          {status === 'created' && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">Administrator account created. You can now sign in.</p>}
          <button disabled={status === 'submitting'} className="flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-950 px-5 py-3.5 font-semibold text-cream-50 transition hover:bg-espresso-800 disabled:opacity-60">{status === 'submitting' && <Loader2 className="h-5 w-5 animate-spin" />}{mode === 'sign-in' ? 'Sign in' : 'Create administrator account'}</button>
        </form>
        <button type="button" onClick={() => { setMode(mode === 'sign-in' ? 'create' : 'sign-in'); setStatus('idle'); }} className="mt-5 w-full text-center text-sm font-semibold text-caramel-700 hover:text-caramel-800">{mode === 'sign-in' ? 'First time here? Create the administrator account' : 'Already have an account? Sign in'}</button>
      </div>
    </main>
  );
}
