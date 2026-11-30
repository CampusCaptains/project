import { GraduationCap } from 'lucide-react';

/**
 * PublicFooter – appears on all public pages
 * Props:
 *   onNavigate   – (page: string) => void
 *   onOpenPortal – () => void
 */
export default function PublicFooter({ onNavigate, onOpenPortal }) {
  const quickLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'terms', label: 'Terms & Policy' },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="font-heading text-base font-bold text-slate-900">
                Smart<span className="text-indigo-700">Campus</span>
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              A unified digital campus platform connecting Students, Faculty, and Administration
              in one organised academic ecosystem.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-xs font-semibold uppercase tracking-widest text-slate-400">
              Quick Links
            </h4>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(l.id)}
                    className="text-sm text-slate-600 transition hover:text-indigo-700"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Portal */}
          <div>
            <h4 className="font-heading text-xs font-semibold uppercase tracking-widest text-slate-400">
              Campus Portal
            </h4>
            <p className="mt-3 text-xs text-slate-500">
              Existing students, faculty, and administrators can sign in to their role-specific
              dashboard.
            </p>
            <button
              type="button"
              onClick={onOpenPortal}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-800"
            >
              Go to Portal Login
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          © 2026 SmartCampus. All rights reserved. · CampusCaptains – SmartCampus Initiative
        </div>
      </div>
    </footer>
  );
}
