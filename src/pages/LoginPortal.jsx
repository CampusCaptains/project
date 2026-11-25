import { useState } from 'react';
import { ArrowRight, GraduationCap, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const PORTAL_CARDS = [
  {
    role: 'student',
    title: 'Student Portal',
    subtitle: 'View attendance alerts, timetable, study notes, fees & submit tickets.',
    icon: GraduationCap,
    accent: 'indigo',
    demoUser: 'Aarav Sharma (CS202401)',
  },
  {
    role: 'faculty',
    title: 'Faculty Portal',
    subtitle: 'Mark daily class attendance, manage student records & coursework.',
    icon: Users,
    accent: 'violet',
    demoUser: 'Dr. Meera Krishnan (HOD - CS)',
  },
  {
    role: 'admin',
    title: 'Admin Portal',
    subtitle: 'Full university control: add faculty, edit timetables & manage campus ops.',
    icon: ShieldCheck,
    accent: 'emerald',
    demoUser: 'Dr. Arvind Deshpande (Campus Dean)',
  },
];

export default function LoginPortal({ onNavigate }) {
  const {
    data,
    activeRole,
    setActiveRole,
    activeStudentId,
    setActiveStudentId,
  } = useCampus();

  const [selectedStudent, setSelectedStudent] = useState(activeStudentId);

  const handleSignIn = (role) => {
    if (role === 'student') {
      setActiveStudentId(selectedStudent);
    }
    setActiveRole(role);
    onNavigate('dashboard');
  };

  const accentClasses = {
    indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    violet: 'bg-violet-50 text-violet-600 ring-violet-100',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <UserCheck className="h-3.5 w-3.5" />
          SmartCampus Unified Authentication
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          Choose Your Campus Role
        </h2>
        <p className="mx-auto mt-1.5 max-w-xl text-sm text-slate-500">
          Switch seamlessly between Student, Faculty, and Admin views to test permissions,
          attendance workflows, and timetable management.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {PORTAL_CARDS.map((card) => {
          const Icon = card.icon;
          const isActive = activeRole === card.role;
          return (
            <div
              key={card.role}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-2xs transition ${
                isActive
                  ? 'border-indigo-400 ring-2 ring-indigo-100'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${
                      accentClasses[card.accent]
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  {isActive && (
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      Active
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {card.subtitle}
                </p>

                {card.role === 'student' ? (
                  <div className="mt-4">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Select Demo Student
                    </label>
                    <select
                      value={selectedStudent}
                      onChange={(e) => setSelectedStudent(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                    >
                      {data.students.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} ({st.roll})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <span className="block text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Signed-in Persona
                    </span>
                    <span className="mt-0.5 block font-semibold text-slate-800">
                      {card.demoUser}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleSignIn(card.role)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <span>Sign in as {card.role.charAt(0).toUpperCase() + card.role.slice(1)}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
