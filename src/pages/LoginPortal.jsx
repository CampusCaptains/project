import { useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import ApproveAccountModal from '../components/ApproveAccountModal';
import { ACADEMIC_DEPARTMENTS } from '../utils/academicStructure';

function getDeptPrefix(dept) {
  const d = String(dept || '').toLowerCase();
  if (d.includes('information')) return 'IT';
  if (d.includes('electron')) return 'EC';
  if (d.includes('mechan')) return 'ME';
  if (d.includes('civil')) return 'CE';
  return 'CS';
}

function CredentialSwapModal({ user, onClose, onSave }) {
  const [instituteEmail, setInstituteEmail] = useState(user?.instituteEmail || '');
  const [enrollmentNumber, setEnrollmentNumber] = useState(user?.enrollmentNumber || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  const personalEmail = user.personalEmail || user.email || '';

  const handleAutoSuggest = () => {
    const slug = String(user.name || 'user')
      .toLowerCase()
      .replace(/^(dr\.|prof\.)\s*/i, '')
      .trim()
      .replace(/[^a-z0-9]+/g, '.');
    const prefix = getDeptPrefix(user.department);
    const suffix = String(user.id || '').replace(/\D/g, '') || '101';
    if (!instituteEmail.trim()) {
      setInstituteEmail(`${slug}@smartcampus.edu.in`);
    }
    if (!enrollmentNumber.trim()) {
      setEnrollmentNumber(
        user.role === 'Faculty' ? `FAC2026${prefix}${suffix}` : `${prefix}2026${suffix}`
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await onSave(user.id, {
        instituteEmail: instituteEmail.trim().toLowerCase(),
        enrollmentNumber: enrollmentNumber.trim(),
      });
      if (!res?.ok) {
        setError(res?.message || 'Failed to update credentials.');
        return;
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Post-Approval Credential Swap
            </h3>
            <p className="text-xs text-slate-500">
              {user.name} ({user.id}) • {user.role}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-3 text-xs">
            <p className="font-semibold text-slate-500">Registered Personal Email</p>
            <p className="mt-0.5 font-mono text-slate-800">{personalEmail}</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Institute Credentials</span>
            <button
              type="button"
              onClick={handleAutoSuggest}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <Sparkles className="h-3 w-3" />
              Auto-Suggest
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Institute Email
            </label>
            <input
              type="email"
              value={instituteEmail}
              onChange={(e) => setInstituteEmail(e.target.value)}
              placeholder="e.g. ananya.rao@smartcampus.edu.in"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Enrollment / Employee Number
            </label>
            <input
              type="text"
              value={enrollmentNumber}
              onChange={(e) => setEnrollmentNumber(e.target.value)}
              placeholder="e.g. CS2026101"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 text-[11px] text-amber-900">
            <strong>Login Enforcement:</strong> As soon as Institute Email and/or Enrollment Number are assigned, personal-email sign-in is disabled for this account. Clearing both restores personal-email sign-in.
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              {busy ? 'Saving...' : 'Save Credentials'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const DEMO_CREDENTIALS = [
  {
    role: 'Student',
    id: 'STU-101',
    email: 'aarav@campus.edu',
    pass: 'Student@123',
    note: 'Aarav Sharma • Sem 5 CS (Unit 3 / 68% alert)',
  },
  {
    role: 'Faculty',
    id: 'FAC-201',
    email: 'rajesh@campus.edu',
    pass: 'Faculty@123',
    note: 'Prof. Rajesh Mehta • Attendance & Paper Gen',
  },
];

const DEPARTMENTS = ACADEMIC_DEPARTMENTS;

export default function LoginPortal({ onNavigate }) {
  const {
    data,
    currentUser,
    activeRole,
    pendingUsers,
    backendConnected,
    loginWithCredentials,
    registerNewAccount,
    updateUserCredentials,
    rejectUserAccount,
    logout,
  } = useCampus();

  const [approvingUser, setApprovingUser] = useState(null);
  const [credentialUser, setCredentialUser] = useState(null);

  const [tab, setTab] = useState('signin'); // 'signin' | 'register'
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authFeedback, setAuthFeedback] = useState(null); // { ok, message }
  const [authLoading, setAuthLoading] = useState(false);
  const [showDemoCard, setShowDemoCard] = useState(true);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regRole, setRegRole] = useState('Student');
  const [regDepartment, setRegDepartment] = useState('Computer Science');
  const [regResult, setRegResult] = useState(null); // { ok, message, user }
  const [regLoading, setRegLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const res = await loginWithCredentials(loginId, password);
      if (!res.ok) {
        setAuthFeedback({ ok: false, message: res.message });
      } else {
        setAuthFeedback(null);
        onNavigate?.('dashboard');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleFillDemo = (cred) => {
    setTab('signin');
    setLoginId(cred.email);
    setPassword(cred.pass);
    setAuthFeedback(null);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const trimmedEmail = regEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setRegResult({
        ok: false,
        message: 'Please enter a valid personal email address (e.g. ananya.rao@gmail.com).',
      });
      return;
    }
    setRegLoading(true);
    try {
      const res = await registerNewAccount({
        name: regName,
        email: trimmedEmail,
        password: regPassword,
        role: regRole,
        department: regDepartment,
      });
      setRegResult(res);
      if (res.ok) {
        setRegName('');
        setRegEmail('');
        setRegPassword('');
      }
    } finally {
      setRegLoading(false);
    }
  };

  // ---------------- AUTHENTICATED ACCOUNT VIEW (inside app sidebar) ----------------
  if (currentUser) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{currentUser.name}</h2>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {currentUser.role}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {currentUser.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                ID: <span className="font-mono font-semibold text-slate-700">{currentUser.id}</span> •{' '}
                {currentUser.instituteEmail || currentUser.email}
                {currentUser.enrollmentNumber ? ` • Enroll: ${currentUser.enrollmentNumber}` : ''}
                {currentUser.department ? ` • ${currentUser.department}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Logout &amp; Switch Account
          </button>
        </div>

        {/* Admin User Management & Pending Approvals */}
        {activeRole === 'admin' ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Access Portal User Accounts &amp; Approvals
                </h3>
                <p className="text-xs text-slate-500">
                  {pendingUsers.length} pending registration
                  {pendingUsers.length === 1 ? '' : 's'} awaiting Main Admin review
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Credentials &amp; Login Mode</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.users || []).map((user) => {
                    const hasSwapped = Boolean(
                      (user.instituteEmail && user.instituteEmail.trim()) ||
                        (user.enrollmentNumber && user.enrollmentNumber.trim())
                    );
                    const personalEmail = user.personalEmail || user.email;
                    return (
                      <tr key={user.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">{user.name}</td>
                        <td className="px-4 py-3 text-slate-600">
                          <span className="font-mono text-[11px] font-semibold text-slate-700">
                            {user.id}
                          </span>
                          {user.enrollmentNumber && (
                            <span className="ml-1.5 rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
                              {user.enrollmentNumber}
                            </span>
                          )}
                          {user.instituteEmail ? (
                            <span className="block text-[11px] font-medium text-emerald-700">
                              Inst: {user.instituteEmail}
                            </span>
                          ) : (
                            <span className="block text-[11px] text-slate-400">
                              {personalEmail}
                            </span>
                          )}
                          {hasSwapped && personalEmail && personalEmail !== user.instituteEmail && (
                            <span className="block text-[10px] text-amber-700">
                              Personal ({personalEmail}) disabled for login
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {user.department || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              user.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : user.status === 'Pending'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {user.isMainAdmin ? (
                            <span className="text-[11px] font-medium text-slate-400">
                              Main Admin
                            </span>
                          ) : user.status === 'Pending' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setApprovingUser(user)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => rejectUserAccount(user.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                <XCircle className="h-3 w-3" />
                                Reject
                              </button>
                            </div>
                          ) : user.status === 'Approved' ? (
                            <button
                              type="button"
                              onClick={() => setCredentialUser(user)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              <KeyRound className="h-3 w-3" />
                              {hasSwapped ? 'Update IDs' : 'Assign IDs'}
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">Rejected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 shadow-2xs">
            <p className="font-semibold text-slate-800">Role-Based Access Control Active</p>
            <p className="mt-1">
              To switch accounts, click <strong>Logout</strong> and authenticate with another
              approved ID and password.
            </p>
          </div>
        )}

        {approvingUser && (
          <ApproveAccountModal
            applicant={approvingUser}
            onClose={() => setApprovingUser(null)}
          />
        )}

        {credentialUser && (
          <CredentialSwapModal
            user={credentialUser}
            onClose={() => setCredentialUser(null)}
            onSave={updateUserCredentials}
          />
        )}
      </div>
    );
  }

  // ---------------- FULL-SCREEN UNAUTHENTICATED ACCESS PORTAL ----------------
  return (
    <div className="flex min-h-[calc(100vh-11rem)] items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-4xl space-y-5">
        {/* Top University Brand Header */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            SmartCampus Access Portal
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Secure ID &amp; Password Authentication • Main Admin Approval Workflow
          </p>
          <div className="mt-2.5 flex justify-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                backendConnected
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-amber-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {backendConnected ? 'MongoDB Connected' : 'Local Demo Mode'}
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left / Main Auth Card (3 cols) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
            {/* Two Tabs */}
            <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setAuthFeedback(null);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  tab === 'signin'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setRegResult(null);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  tab === 'register'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create New Account
              </button>
            </div>

            {tab === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                {authFeedback && !authFeedback.ok && (
                  <div
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium ${
                      authFeedback.message.includes('awaiting')
                        ? 'border-amber-200 bg-amber-50 text-amber-900'
                        : 'border-rose-200 bg-rose-50 text-rose-800'
                    }`}
                  >
                    {authFeedback.message.includes('awaiting') ? (
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <span>{authFeedback.message}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    College Email / Enrollment ID / Personal Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      required
                      type="text"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder="e.g. aarav@campus.edu, CS202611, or ananya.rao@gmail.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  {authLoading ? 'Signing In...' : 'Sign In to SmartCampus'}
                </button>
              </form>
            ) : regResult?.ok ? (
              <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-emerald-950">
                    Registration Submitted (Pending Approval)
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-900">
                    {regResult.message}
                  </p>
                  {regResult.user && (
                    <p className="mt-2 font-mono text-[11px] font-semibold text-emerald-800">
                      Assigned ID: {regResult.user.id} • Role: {regResult.user.role}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signin');
                      if (regResult.user?.email) {
                        setLoginId(regResult.user.email);
                        setPassword('');
                      }
                      setRegResult(null);
                    }}
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Go to Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegResult(null)}
                    className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    Register Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                {regResult && !regResult.ok && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{regResult.message}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Personal Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. ananya.rao@gmail.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={regShowPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a secure password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-10 pl-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setRegShowPassword((v) => !v)}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                    >
                      {regShowPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Role
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                    >
                      <option value="Student">Student</option>
                      <option value="Faculty">Faculty</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Department
                    </label>
                    <select
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                  New registrations stay in <strong>Pending</strong> status until approved by
                  the Campus Administrator.
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  {regLoading ? 'Submitting...' : 'Submit Registration for Approval'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Demo & Evaluator Credentials Reference Card (2 cols) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <button
              type="button"
              onClick={() => setShowDemoCard((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-xs font-bold text-slate-900">
                    Demo &amp; Evaluator Credentials
                  </h2>
                  <p className="text-[11px] text-slate-500">Pre-approved accounts</p>
                </div>
              </div>
              {showDemoCard ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {showDemoCard && (
              <div className="mt-4 space-y-2.5">
                {DEMO_CREDENTIALS.map((cred) => (
                  <div
                    key={cred.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        <ShieldCheck className="h-3 w-3" />
                        {cred.role} ({cred.id})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFillDemo(cred)}
                        className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-200 transition hover:bg-indigo-50"
                      >
                        Fill
                      </button>
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">{cred.note}</p>
                    <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-slate-700">
                      <p>Email: {cred.email}</p>
                      <p>Pass: {cred.pass}</p>
                    </div>
                  </div>
                ))}

                {pendingUsers.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800">
                    <strong>{pendingUsers.length}</strong> pending registration
                    {pendingUsers.length === 1 ? '' : 's'} waiting for Admin sign-in &amp;
                    approval.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
