import { GraduationCap, Target, Users2, Zap } from 'lucide-react';

const PILLARS = [
  {
    icon: Target,
    color: 'indigo',
    title: 'Our Mission',
    desc: 'Eliminate scattered paper registers, delayed notice boards, and disconnected academic records by connecting every stakeholder — students, faculty, and administration — in one organised digital campus.',
  },
  {
    icon: Zap,
    color: 'teal',
    title: 'What We Built',
    desc: 'A full-stack React + Node.js + MongoDB platform with role-based dashboards, real-time data sync, digital attendance, grading, cloud study material uploads, AI-assisted study, and live campus notices.',
  },
  {
    icon: Users2,
    color: 'violet',
    title: 'Who We Serve',
    desc: 'Students track attendance, fees, and assignments; Faculty manage rosters, mark attendance, and grade work; Administrators oversee the entire institution with cross-department visibility and approval workflows.',
  },
];

const TEAM = [
  { initials: 'CC', name: 'CampusCaptains', role: 'SmartCampus Initiative', desc: 'The core project team behind SmartCampus — built with ♥ as a full-stack academic management platform.' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Page header */}
      <div className="mb-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
          <GraduationCap className="h-3.5 w-3.5" />
          About SmartCampus
        </span>
        <h1 className="font-heading mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Rethinking how campuses work
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600">
          SmartCampus was born out of a simple frustration: too many important academic processes
          were still happening on paper, through delayed emails, or not at all. We set out to fix
          that — one module at a time.
        </p>
      </div>

      {/* Pillars */}
      <div className="grid gap-6 sm:grid-cols-3">
        {PILLARS.map(({ icon: Icon, color, title, desc }) => {
          const bg   = { indigo: 'bg-indigo-50', teal: 'bg-teal-50', violet: 'bg-violet-50' }[color];
          const text = { indigo: 'text-indigo-700', teal: 'text-teal-700', violet: 'text-violet-700' }[color];
          return (
            <div key={title} className="card flex flex-col gap-4 p-6">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${text}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Story section */}
      <div className="mt-14 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-8">
        <h2 className="font-heading text-xl font-bold text-indigo-900">The Problem We Solved</h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-indigo-800">
          <p>
            Before SmartCampus, a faculty member had to maintain a physical attendance register,
            manually calculate percentages at semester end, and chase students via phone for submission
            confirmations. Notices were printed and pinned on boards that students rarely visited.
            Study materials lived in email threads. Fee records were in spreadsheets shared over WhatsApp.
          </p>
          <p>
            SmartCampus replaced all of that. Now attendance is marked digitally and low-attendance
            alerts fire automatically. Notes are uploaded once and accessible everywhere. Notices reach
            every enrolled student instantly. Fee status is visible in real-time. Everything is in
            one place, with role-based access, so the right people see the right data.
          </p>
        </div>
      </div>

      {/* Team */}
      <div className="mt-12">
        <h2 className="font-heading mb-6 text-xl font-bold text-slate-900">The Team</h2>
        <div className="flex flex-col gap-4 sm:flex-row">
          {TEAM.map((member) => (
            <div key={member.name} className="card flex flex-1 items-start gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-sm font-bold text-white shadow-md">
                {member.initials}
              </div>
              <div>
                <p className="font-heading font-bold text-slate-900">{member.name}</p>
                <p className="text-xs font-semibold text-indigo-600">{member.role}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{member.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech stack callout */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-heading text-sm font-bold text-slate-900">Technology Stack</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {['React 18', 'Vite', 'Tailwind CSS v4', 'Express.js', 'MongoDB Atlas', 'JWT Auth', 'Lucide Icons', 'PDF.js', 'Google Gemini AI'].map(
            (tech) => (
              <span
                key={tech}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700"
              >
                {tech}
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
