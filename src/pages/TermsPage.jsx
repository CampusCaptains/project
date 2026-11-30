import { FileText, Lock, Scale, Shield } from 'lucide-react';

const SECTIONS = [
  {
    icon: Scale,
    color: 'indigo',
    title: '1. Acceptable Campus Use',
    items: [
      'SmartCampus is provided exclusively for academic and administrative purposes within the institution.',
      'Users must not misuse the platform for commercial, illegal, or disruptive activities.',
      'Posting or uploading offensive, discriminatory, or copyrighted content without permission is strictly prohibited.',
      'Automated scraping, reverse engineering, or unauthorized API access of the platform is not permitted.',
      'All users are expected to maintain respectful, professional conduct in complaints, notices, and communications.',
    ],
  },
  {
    icon: Lock,
    color: 'rose',
    title: '2. Account & Credential Security',
    items: [
      'Each user is responsible for maintaining the confidentiality of their login credentials.',
      'Sharing accounts, login IDs, or passwords with others is a breach of platform policy and may result in account suspension.',
      'New registrations are placed in Pending status and must be approved by a Campus Administrator before access is granted.',
      'The platform uses secure password hashing; we do not store plaintext passwords at any stage.',
      'Report suspected unauthorized access to the campus administrator or platform team immediately.',
      'Session tokens are stored securely and expire after inactivity to protect your account.',
    ],
  },
  {
    icon: Shield,
    color: 'teal',
    title: '3. Academic Data & Privacy Policy',
    items: [
      'SmartCampus collects only the data necessary to provide its academic management features (name, email, enrollment info, attendance, grades, fees).',
      'Student academic records are visible only to the student themselves, their assigned faculty, and campus administrators.',
      'Faculty data is accessible to other faculty members and administrators for administrative coordination.',
      'Data is stored on MongoDB Atlas with encrypted connections (TLS/SSL). Backups are maintained for disaster recovery.',
      'We do not sell, rent, or share any personal academic data with third parties outside the institution.',
      'AI Copilot queries are processed through the Gemini API; do not include sensitive personal information in AI prompts.',
      'You may request deletion of your account and associated data by contacting the campus administrator.',
    ],
  },
  {
    icon: FileText,
    color: 'violet',
    title: '4. Digital Document Guidelines',
    items: [
      'Study materials uploaded must be relevant to enrolled courses and must respect copyright laws.',
      'Faculty are responsible for ensuring uploaded content (notes, PDFs, slides) does not infringe on third-party intellectual property.',
      'Maximum file upload size is determined by the platform configuration; excessively large files may be rejected.',
      'Assignment submissions must represent the student\'s own original work; plagiarism is a violation of academic integrity.',
      'Platform-generated certificates, timetables, and official documents must not be tampered with or forged.',
      'Administrators may remove any document that violates these guidelines without prior notice.',
    ],
  },
];

const COLOR_MAP = {
  indigo: { icon: 'bg-indigo-50 text-indigo-700', accent: 'border-l-indigo-400' },
  rose:   { icon: 'bg-rose-50 text-rose-700',   accent: 'border-l-rose-400' },
  teal:   { icon: 'bg-teal-50 text-teal-700',   accent: 'border-l-teal-400' },
  violet: { icon: 'bg-violet-50 text-violet-700', accent: 'border-l-violet-400' },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-600">
          <FileText className="h-3.5 w-3.5" />
          Terms & Policy
        </span>
        <h1 className="font-heading mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Terms of Use & Policy
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-500">
          By accessing SmartCampus, you agree to the following terms. Please read them carefully.
          Last updated: December 2026.
        </p>
      </div>

      {/* Intro callout */}
      <div className="mb-10 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6">
        <p className="text-sm leading-relaxed text-indigo-900">
          SmartCampus is a demonstration academic management platform developed as a project
          initiative by <strong>CampusCaptains</strong>. These terms define the expected conduct
          and rights of all users (students, faculty, and administrators) on the platform.
          For institutions deploying SmartCampus, additional institutional policies may apply.
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-8">
        {SECTIONS.map(({ icon: Icon, color, title, items }) => {
          const c = COLOR_MAP[color];
          return (
            <div key={title} className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.icon}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-base font-bold text-slate-900">{title}</h2>
              </div>
              <ul className={`divide-y divide-slate-50 border-l-4 ${c.accent}`}>
                {items.map((item, i) => (
                  <li key={i} className="px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
        These terms are subject to change. Continued use of SmartCampus after updates constitutes
        acceptance of the revised terms. For questions, contact us via the{' '}
        <strong>Contact Us</strong> page. © 2026 SmartCampus – CampusCaptains Initiative.
      </div>
    </div>
  );
}
