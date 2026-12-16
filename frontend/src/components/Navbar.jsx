import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_HOME, ROLE_LABEL, ROLE_LINKS } from '../utils/constants.js';

const STOREFRONT_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#collections', label: 'Collections' },
  { href: '#about', label: 'Our story' },
];

export default function Navbar({ storefront = false }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = user ? ROLE_LINKS[user.role] || [] : [];
  const customerSite = user?.role === 'CUSTOMER';
  const storefrontNavigation = storefront || customerSite;
  const storefrontLinks = customerSite
    ? [
        { to: '/shop#home', label: 'Home', anchor: true },
        { to: '/shop#collections', label: 'Collections', anchor: true },
        ...links.map((link) => ({ to: link.to, label: link.label })),
      ]
    : STOREFRONT_LINKS;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  if (!storefront && !user) return null;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const portalPath = user ? ROLE_HOME[user.role] : '/login';
  const portalLabel = user ? ROLE_LINKS[user.role]?.[0]?.label || 'Open portal' : location.pathname === '/login' ? 'Sign in' : 'Returns portal';
  const homePath = storefrontNavigation || !user ? '/shop' : ROLE_HOME[user.role];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-900/5 bg-[#f6f5ef]/95 text-slate-900 shadow-sm shadow-slate-900/[0.025] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-0 px-4 py-2.5 sm:px-7 lg:flex-nowrap lg:px-10">
        <Link to={homePath} onClick={() => setMenuOpen(false)} className="flex shrink-0 items-center gap-2" aria-label="Smart Returns home">
          <img src="/logo.png" alt="" className="h-11 w-16 object-contain" />
          <span className="text-sm font-bold tracking-tight text-slate-900">Smart Returns</span>
        </Link>

        <nav
          id="site-navigation"
          className={`${menuOpen ? 'flex' : 'hidden'} order-3 w-full flex-col gap-1 border-t border-slate-200/80 pt-3 lg:order-none lg:ml-auto lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:pt-0`}
          aria-label={storefrontNavigation ? 'Storefront' : 'Workspace'}
        >
          {storefrontNavigation ? (
            storefrontLinks.map((link) => (
              link.anchor ? (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-teal-800"
                >
                  {link.label}
                </Link>
              ) : link.to ? (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                      isActive ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-700 hover:bg-white hover:text-teal-800'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-teal-800"
                >
                  {link.label}
                </a>
              )
            ))
          ) : (
            links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-700 hover:bg-white hover:text-teal-800'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {storefrontNavigation ? (
            user ? (
              <>
                <Link to={portalPath} className="hidden items-center gap-2.5 rounded-2xl border border-slate-200 bg-white/80 px-2.5 py-1.5 shadow-sm transition hover:border-teal-600 sm:flex">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-600 to-slate-800 text-xs font-bold text-white">
                    {user.fullName?.charAt(0) || 'U'}
                  </span>
                  <span className="min-w-0">
                    <span className="block max-w-36 truncate text-xs font-bold text-slate-900">{user.fullName}</span>
                    <span className="block max-w-36 truncate text-[10px] text-slate-500">{user.email}</span>
                  </span>
                </Link>
                <Link to={portalPath} className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal-600 to-slate-800 text-xs font-bold text-white sm:hidden" aria-label={portalLabel}>
                  {user.fullName?.charAt(0) || 'U'}
                </Link>
                <button type="button" onClick={handleLogout} className="hidden rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-teal-700 hover:text-teal-800 lg:block">
                  Log out
                </button>
              </>
            ) : (
              <Link to={portalPath} className="hidden rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-teal-700 hover:text-teal-800 sm:inline-flex">
                {portalLabel}
              </Link>
            )
          ) : (
            <>
              <Link to={portalPath} className="hidden items-center gap-2.5 rounded-2xl border border-slate-200 bg-white/80 px-2.5 py-1.5 shadow-sm transition hover:border-teal-600 lg:flex">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-600 to-slate-800 text-xs font-bold text-white">
                  {user.fullName?.charAt(0) || 'U'}
                </span>
                <span className="min-w-0">
                  <span className="block max-w-36 truncate text-xs font-bold text-slate-900">{user.fullName}</span>
                  <span className="block max-w-36 truncate text-[10px] text-slate-500">{user.email}</span>
                </span>
                <span className="rounded-full bg-teal-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-teal-800">
                  {ROLE_LABEL[user.role]}
                </span>
              </Link>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal-600 to-slate-800 text-xs font-bold text-white shadow-sm lg:hidden">
                {user.fullName?.charAt(0) || 'U'}
              </span>
              <button type="button" onClick={handleLogout} className="hidden rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-teal-700 hover:text-teal-800 lg:block">
                Log out
              </button>
            </>
          )}
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 text-slate-800 transition hover:bg-white lg:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              {menuOpen ? <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="order-4 flex w-full items-center justify-between border-t border-slate-200/80 pt-3 lg:hidden">
            {storefrontNavigation ? (
              <>
                {user ? (
                  <>
                    <Link to={portalPath} onClick={() => setMenuOpen(false)} className="min-w-0">
                      <span className="block truncate text-xs font-bold text-slate-900">{user.fullName}</span>
                      <span className="block truncate text-[10px] text-slate-500">{user.email}</span>
                    </Link>
                    <Link to={portalPath} onClick={() => setMenuOpen(false)} className="text-xs font-bold text-teal-800">
                      {portalLabel} &rarr;
                    </Link>
                    <button type="button" onClick={handleLogout} className="rounded-full border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-white">
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-slate-500">Need to track a return?</span>
                    <Link to={portalPath} onClick={() => setMenuOpen(false)} className="text-xs font-bold text-teal-800">
                      Open returns portal &rarr;
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-600 to-slate-800 text-xs font-bold text-white">
                    {user.fullName?.charAt(0) || 'U'}
                  </span>
                  <Link to={portalPath} onClick={() => setMenuOpen(false)} className="min-w-0">
                    <span className="block truncate text-xs font-bold text-slate-900">{user.fullName}</span>
                    <span className="block truncate text-[10px] text-slate-500">{user.email}</span>
                  </Link>
                  <span className="rounded-full bg-teal-50 px-2 py-1 text-[9px] font-bold uppercase text-teal-800">{ROLE_LABEL[user.role]}</span>
                </span>
                <button type="button" onClick={handleLogout} className="rounded-full border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-white">
                  Log out
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
