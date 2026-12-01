import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  ChevronRight,
  Clock,
  GraduationCap,
  LayoutDashboard,
  RefreshCw,
  Smartphone,
  Users2,
} from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: LayoutDashboard,
    color: 'indigo',
    title: 'Unified Role Dashboards',
    desc: 'Tailored views for Students, Faculty, and Administrators — each sees exactly what they need.',
  },
  {
    icon: CalendarDays,
    color: 'teal',
    title: 'Digital Attendance & Grading',
    desc: 'Real-time attendance marking, assignment grading, and low-attendance alerts — no paper registers.',
  },
  {
    icon: BookOpen,
    color: 'violet',
    title: 'Cloud Study Materials',
    desc: 'Faculty upload notes, PDFs, and slides; students access them instantly from any device.',
  },
  {
    icon: Clock,
    color: 'amber',
    title: 'Live Timetable & Notices',
    desc: 'Class schedules, exam timetables, and urgent campus notices always up to date.',
  },
  {
    icon: BrainCircuit,
    color: 'rose',
    title: 'AI Study Copilot',
    desc: 'Ask questions about any uploaded note or topic; get instant AI-powered study guidance.',
  },
];

const STATS = [
  { icon: Users2, label: '3 Dedicated Portals', sub: 'Student · Faculty · Admin' },
  { icon: RefreshCw, label: 'Real-Time Sync', sub: 'MongoDB Atlas persistence' },
  { icon: Smartphone, label: 'Cross-Device Access', sub: 'Responsive on all screens' },
];

const COLOR_MAP = {
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', ring: 'ring-indigo-100' },
  teal:   { bg: 'bg-teal-50',  text: 'text-teal-700',  ring: 'ring-teal-100' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-700', ring: 'ring-violet-100' },
  amber:  { bg: 'bg-amber-50',  text: 'text-amber-700',  ring: 'ring-amber-100' },
  rose:   { bg: 'bg-rose-50',   text: 'text-rose-700',   ring: 'ring-rose-100' },
};

export default function HomePage({ onOpenPortal, onNavigate }) {
  return (
    <div className="flex flex-col">
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 py-20 sm:py-28 sm:px-6 lg:px-8">
        {/* Decorative blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 h-[480px] w-[480px] rounded-full bg-indigo-200/30 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-16 h-[400px] w-[400px] rounded-full bg-teal-200/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
            <GraduationCap className="h-3.5 w-3.5" />
            SmartCampus — Unified Academic & Campus Portal
          </span>

          <h1 className="font-heading mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Your entire campus,{' '}
            <span className="text-brand-gradient">in one place.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            SmartCampus is the all-in-one digital platform that connects{' '}
            <strong className="text-slate-800">Students</strong>,{' '}
            <strong className="text-slate-800">Faculty</strong>, and{' '}
            <strong className="text-slate-800">Administrators</strong> —
            replacing paper registers, notice boards, and scattered records with
            a live, cloud-synced academic hub.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenPortal}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-700 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-800 hover:shadow-xl hover:shadow-indigo-200 active:scale-95"
            >
              Access Campus Portal
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
            >
              Learn More
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Highlights ───────────────────────────────────────────────── */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <h2 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Everything a modern campus needs
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Five core capabilities that replace five different legacy systems.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HIGHLIGHTS.map(({ icon: Icon, color, title, desc }) => {
              const c = COLOR_MAP[color];
              return (
                <div
                  key={title}
                  className="card card-hover flex flex-col gap-4 p-6"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.bg} ${c.text} ring-1 ${c.ring}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-slate-900">{title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Stats strip ──────────────────────────────────────────────── */}
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-900 shadow-xl">
            <div className="grid divide-y divide-indigo-600/40 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {STATS.map(({ icon: Icon, label, sub }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-3 px-8 py-8 text-center"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-heading text-base font-bold text-white">{label}</p>
                    <p className="mt-0.5 text-xs font-medium text-indigo-200">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA footer strip ─────────────────────────────────────────── */}
      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold text-slate-900">
            Ready to access your campus?
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            Sign in to your role-specific portal or register as a new member awaiting admin approval.
          </p>
          <button
            type="button"
            onClick={onOpenPortal}
            className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-indigo-700 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-800 active:scale-95"
          >
            Portal Login / Register
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
