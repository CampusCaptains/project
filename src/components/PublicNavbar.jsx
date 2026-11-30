import { useState } from 'react';
import { GraduationCap, Menu, X } from 'lucide-react';

/**
 * PublicNavbar – shown on all public pages (Home, About, Contact, Terms)
 * Props:
 *   activePage  – 'home' | 'about' | 'contact' | 'terms'
 *   onNavigate  – (page: string) => void
 *   onOpenPortal – () => void  → opens the LoginPortal view
 */
export default function PublicNavbar({ activePage, onNavigate, onOpenPortal }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'terms', label: 'Terms & Policy' },
  ];

  const linkClass = (id) =>
    `text-sm font-medium transition-colors ${
      activePage === id
        ? 'text-indigo-700 font-semibold'
        : 'text-slate-600 hover:text-indigo-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm group-hover:shadow-indigo-200 transition-shadow">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-heading text-lg font-bold text-slate-900 tracking-tight">
            Smart<span className="text-indigo-700">Campus</span>
          </span>
        </button>

        {/* Desktop nav links */}
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onNavigate(l.id)}
              className={linkClass(l.id)}
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 active:scale-95"
          >
            Portal Login / Register
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => { onNavigate(l.id); setMobileOpen(false); }}
                className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  activePage === l.id
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {l.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => { onOpenPortal(); setMobileOpen(false); }}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
            >
              Portal Login / Register
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
