import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import SiteFooter from '../components/SiteFooter.jsx';

const PRODUCTS = [
  { name: 'The everyday oxford', category: 'Shirts', price: '$68', badge: 'New season', art: 'shirt', tone: 'bg-[#e8eeea]', color: '#496a63' },
  { name: 'The weekend knit', category: 'Knitwear', price: '$84', badge: 'Best seller', art: 'knit', tone: 'bg-[#eee9df]', color: '#826b4b' },
  { name: 'The relaxed chino', category: 'Trousers', price: '$92', badge: 'Easy favourite', art: 'trousers', tone: 'bg-[#e7edf1]', color: '#415b6c' },
  { name: 'The city overshirt', category: 'Outerwear', price: '$128', badge: 'Just in', art: 'jacket', tone: 'bg-[#e9e9e1]', color: '#626b4f' },
];

function ProductArtwork({ type, color }) {
  const shared = { fill: 'currentColor', stroke: 'currentColor', strokeLinejoin: 'round', strokeLinecap: 'round' };

  if (type === 'trousers') {
    return (
      <svg viewBox="0 0 180 190" className="h-40 w-40 transition duration-500 group-hover:-translate-y-1 group-hover:scale-105 sm:h-48 sm:w-48" style={{ color }} aria-hidden="true">
        <path d="M47 24h86l-7 142-34 2-4-86-8 86-34-2-7-142Z" {...shared} />
        <path d="M48 38h84M90 28v50" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'knit') {
    return (
      <svg viewBox="0 0 180 190" className="h-40 w-40 transition duration-500 group-hover:-translate-y-1 group-hover:scale-105 sm:h-48 sm:w-48" style={{ color }} aria-hidden="true">
        <path d="m55 35 24-12h22l24 12 27 23-16 26-18-11v84H62V73L44 84 28 58l27-23Z" {...shared} />
        <path d="M80 24c1 15 19 15 20 0M63 93h54M63 102h54M63 111h54" fill="none" stroke="#fff" strokeOpacity=".48" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 190" className="h-40 w-40 transition duration-500 group-hover:-translate-y-1 group-hover:scale-105 sm:h-48 sm:w-48" style={{ color }} aria-hidden="true">
      <path d="m57 31 25-11h16l25 11 29 24-16 28-19-12v84H63V71L44 83 28 55l29-24Z" {...shared} />
      <path d={type === 'jacket' ? 'm82 22 8 18 8-18M90 40v113M70 53v25m40-25v25' : 'M82 22c1 15 17 15 18 0M90 38v115'} fill="none" stroke="#fff" strokeOpacity=".66" strokeWidth="2.5" />
      <path d="M111 99h6m-6 10h6" stroke="#fff" strokeOpacity=".65" strokeWidth="3" />
    </svg>
  );
}

export default function StorefrontPage() {
  return (
    <div className="min-h-screen bg-[#f6f5ef] text-slate-900">
      <Navbar storefront />

      <main>
        <section id="home" className="relative isolate flex min-h-[calc(100vh-4.25rem)] flex-col overflow-hidden border-b border-[#e7e4da]">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#fbfaf5] via-[#f4f2e9] to-[#e7efec]" aria-hidden="true" />
          <div className="absolute -left-32 top-20 -z-10 h-80 w-80 rounded-full bg-teal-100/35 blur-3xl" aria-hidden="true" />
          <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-2 px-5 pb-6 pt-4 sm:px-8 sm:pb-8 sm:pt-10 md:grid-cols-[1fr_0.9fr] md:gap-5 md:px-8 lg:gap-6 lg:px-10 lg:pb-10 lg:pt-8">
            <div className="relative z-10 py-2 md:py-8">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-900/10 bg-white/70 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-teal-800 shadow-sm sm:mb-5">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                A considered wardrobe
              </p>
              <h1 className="max-w-2xl font-serif text-4xl font-medium leading-[0.98] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-7xl">
                Good clothes.<br />
                <span className="text-teal-800">Better days.</span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 sm:mt-6 sm:text-base sm:leading-7">
                Easy pieces, thoughtful details, and a fit that feels like you. Meet the new-season essentials made to go wherever the day takes you.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:mt-8 sm:flex-row">
                <a href="#collections" className="inline-flex items-center justify-center gap-3 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-teal-800">
                  Explore the collection <span aria-hidden="true">&rarr;</span>
                </a>
                <Link to="/login" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white/50 px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-white">
                  Manage a return
                </Link>
              </div>
              <div className="mt-6 hidden flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-300/70 pt-5 text-xs font-medium text-slate-500 md:flex lg:mt-10">
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-teal-700" aria-hidden="true" /> Thoughtful everyday layers</span>
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-teal-700" aria-hidden="true" /> A simple returns experience</span>
              </div>
            </div>

            <div className="relative mx-auto h-[270px] w-full max-w-[540px] sm:h-[340px] md:h-[500px] lg:h-[570px]">
              <div className="absolute bottom-5 left-[10%] right-[8%] top-8 rounded-t-[13rem] rounded-b-[3rem] bg-gradient-to-br from-[#dce6df] via-[#dce7e6] to-[#b9d1d1]" aria-hidden="true" />
              <div className="absolute bottom-5 right-[5%] h-24 w-24 rounded-full border-[14px] border-[#0f766e]/15" aria-hidden="true" />
              <div className="absolute left-[3%] top-[24%] h-16 w-16 rounded-full bg-[#d8b27b]/20 blur-sm" aria-hidden="true" />
              <img
                src="/header.png"
                alt="A man wearing a crisp white shirt with a layered knit over his shoulders"
                className="absolute inset-0 h-full w-full object-contain object-bottom"
              />
              <div className="absolute bottom-8 left-0 rounded-2xl border border-white/80 bg-white/85 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:bottom-12 sm:left-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-teal-800">Wear it your way</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">Comfort, with character.</p>
              </div>
            </div>
          </div>
          <div className="h-1 w-full bg-gradient-to-r from-teal-700 via-cyan-500 to-slate-900" aria-hidden="true" />
        </section>

        <section id="collections" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-800">The edit</p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-slate-950 sm:text-5xl">Pieces for real life.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">A few sample styles to get your storefront started. Swap these placeholders for your own products whenever you are ready.</p>
            </div>
            <a href="#about" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-teal-800 transition hover:gap-3">
              Discover our approach <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCTS.map((product) => (
              <article key={product.name} className="group overflow-hidden rounded-[1.4rem] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
                <div className={`relative grid h-64 place-items-center overflow-hidden ${product.tone} sm:h-72`}>
                  <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-slate-700 backdrop-blur">
                    {product.badge}
                  </span>
                  <span className="absolute -bottom-16 -right-10 h-48 w-48 rounded-full border-[1px] border-slate-900/5" aria-hidden="true" />
                  <ProductArtwork type={product.art} color={product.color} />
                  <span className="absolute bottom-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-slate-700 shadow-sm" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M7 7h10l1 13H6L7 7Zm3 0V5a2 2 0 0 1 4 0v2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{product.category}</p>
                      <h3 className="mt-1 font-serif text-xl font-medium text-slate-900">{product.name}</h3>
                    </div>
                    <p className="pt-1 text-sm font-bold text-slate-900">{product.price}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5" aria-label={`Sample color options for ${product.name}`}>
                    {[product.color, '#d7d0c3', '#253746'].map((color) => (
                      <span key={color} className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ backgroundColor: color }} />
                    ))}
                    <span className="ml-1 text-[10px] text-slate-400">Sample colorways</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="border-y border-slate-800/10 bg-[#e8eeea]">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-16 md:grid-cols-[1fr_auto] md:items-center lg:px-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-800">The Smart Returns promise</p>
              <h2 className="mt-2 max-w-2xl font-serif text-3xl font-medium leading-tight text-slate-950 sm:text-4xl">Good service is part of a good fit.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Shop with confidence and keep track of your return in one clear place. Our customer portal makes every step easy to follow.</p>
            </div>
            <Link to="/login" className="inline-flex w-fit items-center justify-center gap-3 rounded-full bg-teal-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-teal-900">
              Visit returns portal <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
