import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import { DEMO_ACCOUNTS, ROLE_HOME } from '../utils/constants.js';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const response = await login(email.trim(), password);
      navigate(ROLE_HOME[response.role], { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f5ef]">
      <main className="mx-auto grid min-h-screen w-full max-w-7xl items-center gap-8 px-4 py-8 sm:px-7 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
        <section className="relative hidden min-h-[540px] overflow-hidden rounded-[2rem] border border-teal-900/10 bg-gradient-to-br from-[#eef2e8] via-[#e3ece8] to-[#d6e5e5] p-8 lg:flex lg:flex-col lg:justify-between xl:p-10">
          <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-white/50 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-900/10 bg-white/70 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-800">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-700" aria-hidden="true" />
              The Smart Returns portal
            </p>
            <h2 className="mt-7 font-serif text-5xl font-medium leading-[1.04] tracking-tight text-slate-950">
              Style with<br /><span className="text-teal-800">peace of mind.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-600">
              Follow your order, start a return, and see every update in one thoughtfully designed place.
            </p>
          </div>
          <div className="absolute bottom-0 right-0 top-24 w-[62%]" aria-hidden="true">
            <div className="absolute bottom-5 left-8 right-5 top-6 rounded-t-full bg-white/35" />
            <img src="/header.png" alt="" className="absolute inset-0 h-full w-full object-contain object-bottom" />
          </div>
          <p className="relative z-10 text-xs font-medium text-slate-500">A clear, considered returns experience.</p>
        </section>

        <section className="card mx-auto w-full max-w-xl p-6 sm:p-8 lg:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">Welcome back</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Sign in to your account</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">Use your account to manage orders and returns.</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
              <input id="email" type="email" className="input h-12" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
              <input
                id="password"
                type="password"
                className="input h-12"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn-primary h-12 w-full" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign in'}
              {!busy && <span aria-hidden="true">&rarr;</span>}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500">
            Looking for the store? <Link to="/shop" className="font-bold text-teal-800 hover:text-teal-950">Back to the storefront</Link>
          </p>

          <details className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm">
            <summary className="cursor-pointer font-bold text-slate-800">Explore with a demo account</summary>
            <p className="mt-3 text-xs text-slate-500">Password for all accounts: <span className="font-semibold text-slate-700">Demo123!</span></p>
            <ul className="mt-3 divide-y divide-slate-200/80">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.email} className="flex items-center justify-between gap-3 py-2.5 first:pt-1">
                  <span className="text-xs font-semibold text-slate-500">{account.role}</span>
                  <button type="button" className="rounded-lg px-2 py-1 text-xs font-semibold text-teal-800 transition hover:bg-teal-50" onClick={() => { setEmail(account.email); setPassword('Demo123!'); }}>
                    {account.email}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </section>
      </main>
    </div>
  );
}
