import { useState } from 'react';
import { CheckCircle2, Mail, MessageSquare, Send, Users2 } from 'lucide-react';

const TEAM_INFO = [
  {
    icon: Mail,
    label: 'Support Email',
    value: 'support@smartcampus.dev',
    sub: 'Avg. response within 24 hours on weekdays',
  },
  {
    icon: Users2,
    label: 'Project Team',
    value: 'CampusCaptains',
    sub: 'SmartCampus Initiative · Academic Year 2026',
  },
  {
    icon: MessageSquare,
    label: 'Response Hours',
    value: 'Mon – Fri, 9 AM – 6 PM IST',
    sub: 'We reply to all serious inquiries',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate a short delay then show confirmation
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    }, 900);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Page header */}
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-xs font-semibold text-teal-700">
          <MessageSquare className="h-3.5 w-3.5" />
          Contact Us
        </span>
        <h1 className="font-heading mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Get in touch with our team
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600">
          Questions about SmartCampus, feature requests, or bug reports? We'd love to hear from you.
          This is the platform team contact — not the internal university student helpdesk.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Contact info */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          {TEAM_INFO.map(({ icon: Icon, label, value, sub }) => (
            <div key={label} className="card flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{value}</p>
                <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-gradient-to-br from-indigo-700 to-indigo-900 p-6 text-white shadow-lg">
            <h3 className="font-heading text-sm font-bold">About this contact</h3>
            <p className="mt-2 text-xs leading-relaxed text-indigo-200">
              This form reaches the SmartCampus development and operations team —
              the people who built and maintain the platform itself. For institution-specific
              queries (hostel, library, exams), contact your university administration directly.
            </p>
          </div>
        </div>

        {/* Contact form */}
        <div className="lg:col-span-3">
          <div className="card p-6 shadow-md">
            {submitted ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-slate-900">Message Received!</h3>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Thanks for reaching out. Our team will review your inquiry and respond
                    to your email within one business day.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 rounded-xl border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-heading mb-5 text-base font-bold text-slate-900">
                  Contact Inquiry Form
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Priya Nair"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Subject *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="e.g. Feature request / Bug report / General inquiry"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Describe your query in detail…"
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {loading ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
