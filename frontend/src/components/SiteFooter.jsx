import { Link } from 'react-router-dom';

export default function SiteFooter() {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-10">
        <Link to="/shop" className="flex items-center gap-3">
          <img src="/logo.png" alt="" className="h-14 w-20 object-contain" />
          <span>
            <span className="block font-bold tracking-tight">Smart Returns</span>
            <span className="mt-1 block max-w-sm text-xs leading-5 text-slate-400">Style for today. Service that stays with you.</span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-300" aria-label="Footer">
          <Link to="/shop" className="transition hover:text-teal-300">Home</Link>
          <Link to="/shop#collections" className="transition hover:text-teal-300">Collections</Link>
          <Link to="/shop#about" className="transition hover:text-teal-300">Our story</Link>
          <Link to="/login" className="transition hover:text-teal-300">Returns portal</Link>
        </nav>
        <p className="border-t border-white/10 pt-5 text-[11px] text-slate-500 md:col-span-2">
          &copy; {new Date().getFullYear()} Smart Returns. Thoughtful style, clear service.
        </p>
      </div>
    </footer>
  );
}
