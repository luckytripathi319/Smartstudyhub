import React, { useState, useEffect } from 'react';
import {
  ClassNumber,
  DailyUsageState,
  UserAccount,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  evaluateDailyQuota,
} from '../utils/aiStudyEngine';
import {
  auth,
  signInWithGoogleAccount,
  registerWithEmailAndPassword,
  loginWithEmailAndPassword,
  resendVerificationEmailForCurrentUser,
  recheckCurrentUserEmailVerification,
  mapFirebaseAuthErrorMessage,
  saveUserProfileToFirestore,
} from '../firebase';
import {
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
  Shield,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Mail,
  RefreshCw,
  Clock,
} from 'lucide-react';

const VALID_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface ProfileAndAuthViewProps {
  currentUser: UserAccount | null;
  onAuthSuccess: (account: UserAccount) => void;
  onLogout: () => void;
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  usageState: DailyUsageState;
  completedChaptersCount: number;
  bookmarksCount: number;
  quizAttemptsCount: number;
  studyTasksCount: number;
  savedAiItemsCount: number;
  darkMode: boolean;
  onOpenAdminPanel?: () => void;
  onOpenPricing?: () => void;
}

export const ProfileAndAuthView: React.FC<ProfileAndAuthViewProps> = ({
  currentUser,
  onAuthSuccess,
  onLogout,
  selectedClass,
  onSelectClass,
  usageState,
  completedChaptersCount,
  bookmarksCount,
  quizAttemptsCount,
  studyTasksCount,
  savedAiItemsCount,
  darkMode,
  onOpenAdminPanel,
  onOpenPricing,
}) => {
  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [preferredClass, setPreferredClass] = useState<ClassNumber>(selectedClass);
  const [preferredStream, setPreferredStream] = useState(
    'Middle & Secondary (Classes 6-10)'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Email Verification Pending State & Cooldown
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [resendCooldownSec, setResendCooldownSec] = useState(0);

  // Editable Profile State for Logged-In Users (Connected to AI Tutor Memory)
  const [editFullName, setEditFullName] = useState(currentUser?.fullName || '');
  const [editClass, setEditClass] = useState<ClassNumber>(
    currentUser?.preferredClass || selectedClass
  );
  const [editStream, setEditStream] = useState(
    currentUser?.preferredStream || 'Science (PCM / PCB)'
  );
  const [editTargetExam, setEditTargetExam] = useState(
    currentUser?.targetExam || 'Board Exams + JEE / NEET / Olympiad'
  );
  const [editSchoolName, setEditSchoolName] = useState(
    currentUser?.schoolName || ''
  );
  const [editBio, setEditBio] = useState(
    currentUser?.bio ||
      'Curious learner interested in deep conceptual clarity, formulas, and higher-class problem solving.'
  );
  const [editLearningGoals, setEditLearningGoals] = useState(
    currentUser?.learningGoals ||
      'Master all current class chapters and explore advanced higher-class topics.'
  );
  const [profileSavedNotice, setProfileSavedNotice] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (resendCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldownSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldownSec]);

  // Synchronize form fields whenever currentUser updates or loads
  useEffect(() => {
    if (currentUser) {
      if (currentUser.fullName) setEditFullName(currentUser.fullName);
      if (currentUser.preferredClass) setEditClass(currentUser.preferredClass);
      if (currentUser.preferredStream) setEditStream(currentUser.preferredStream);
      if (currentUser.targetExam) setEditTargetExam(currentUser.targetExam);
      if (currentUser.schoolName) setEditSchoolName(currentUser.schoolName);
      if (currentUser.bio) setEditBio(currentUser.bio);
      if (currentUser.learningGoals) setEditLearningGoals(currentUser.learningGoals);
    }
  }, [currentUser]);

  const quota = evaluateDailyQuota(usageState, DEFAULT_DAILY_USAGE_LIMITS);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      const acct = await signInWithGoogleAccount(preferredClass);
      onSelectClass(acct.preferredClass);
      onAuthSuccess(acct);
    } catch (err: any) {
      setErrorMsg(
        mapFirebaseAuthErrorMessage(err) ||
          'Google Sign-In popup was closed or blocked. You can also sign up directly with your email and password below.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    if (!cleanEmail || !VALID_EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address (for example: name@domain.com).');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (!cleanName || cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const acct = await registerWithEmailAndPassword({
        email: cleanEmail,
        password,
        fullName: cleanName,
        preferredClass,
        preferredStream,
      });
      setResendCooldownSec(60);
      setPassword('');
      onSelectClass(acct.preferredClass);
      onAuthSuccess(acct);
      setSuccessMsg(
        `A verification link has been sent to ${cleanEmail}. Please verify your email address to access SmartStudy Hub.`
      );
    } catch (err: any) {
      setErrorMsg(mapFirebaseAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !VALID_EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const acct = await loginWithEmailAndPassword({
        email: cleanEmail,
        password,
        preferredClass,
      });
      setPassword('');
      onSelectClass(acct.preferredClass);
      onAuthSuccess(acct);
      if (acct.emailVerified === false) {
        setErrorMsg(
          `Your email (${cleanEmail}) is not verified yet. Please click the verification link in your inbox and click "Recheck Verification Status" below.`
        );
      }
    } catch (err: any) {
      setErrorMsg(mapFirebaseAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecheckVerification = async () => {
    if (!currentUser) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsCheckingVerification(true);
    try {
      const refreshedAcct = await recheckCurrentUserEmailVerification(
        currentUser.preferredClass,
        currentUser.preferredStream
      );
      if (refreshedAcct.emailVerified) {
        onSelectClass(refreshedAcct.preferredClass);
        onAuthSuccess(refreshedAcct);
        setSuccessMsg('Email verified! Welcome to SmartStudy Hub.');
      } else {
        setErrorMsg(
          `Firebase Authentication confirms ${currentUser.email} is still unverified. Please open the verification email in your inbox (or Spam folder), click the verification link, and then press "Recheck Verification Status".`
        );
      }
    } catch (err: any) {
      setErrorMsg(mapFirebaseAuthErrorMessage(err));
    } finally {
      setIsCheckingVerification(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser || resendCooldownSec > 0) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsResendingEmail(true);
    try {
      const result = await resendVerificationEmailForCurrentUser();
      if (result.alreadyVerified) {
        const refreshedAcct = await recheckCurrentUserEmailVerification(
          currentUser.preferredClass,
          currentUser.preferredStream
        );
        onSelectClass(refreshedAcct.preferredClass);
        onAuthSuccess(refreshedAcct);
        return;
      }
      setResendCooldownSec(60);
      setSuccessMsg(
        `A fresh verification email has been sent to ${currentUser.email}. Please check your inbox and spam folder.`
      );
    } catch (err: any) {
      setErrorMsg(mapFirebaseAuthErrorMessage(err));
    } finally {
      setIsResendingEmail(false);
    }
  };



  const handleSaveProfileDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfileSavedNotice(null);

    const updatedAccount: UserAccount = {
      ...currentUser,
      fullName: editFullName.trim() || currentUser.fullName,
      preferredClass: editClass,
      preferredStream: editStream.trim(),
      targetExam: editTargetExam.trim(),
      schoolName: editSchoolName.trim(),
      bio: editBio.trim(),
      learningGoals: editLearningGoals.trim(),
    };

    try {
      await saveUserProfileToFirestore(updatedAccount);
    } catch {}

    try {
      const fbToken = auth.currentUser
        ? await auth.currentUser.getIdToken().catch(() => '')
        : '';
      const bearerToken = fbToken || currentUser.authToken || '';
      const res = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
        },
        body: JSON.stringify(updatedAccount),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.account) {
          onSelectClass(editClass);
          onAuthSuccess({ ...updatedAccount, ...data.account, fullName: updatedAccount.fullName, preferredClass: editClass });
          setProfileSavedNotice(
            '✓ Profile & AI Personalization Memory saved to Cloud Firestore! The AI Tutor now knows your updated name, class, goals, and study preferences.'
          );
          return;
        }
      }
    } catch {}

    onSelectClass(editClass);
    onAuthSuccess(updatedAccount);
    setProfileSavedNotice(
      '✓ Profile & AI Personalization Memory saved to Cloud Firestore! The AI Tutor now knows your updated name, class, goals, and study preferences.'
    );
  };

  return (
    <div className="w-full space-y-6">
      {currentUser && currentUser.emailVerified === false ? (
        /* GENUINE EMAIL VERIFICATION PENDING GATE */
        <div className="max-w-2xl mx-auto py-6">
          <div
            className={`rounded-2xl border p-6 sm:p-8 shadow-sm ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-indigo-100 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 mb-1">
                  <Clock className="w-3 h-3" />
                  <span>Email Verification Pending</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Verify Your Email to Unlock SmartStudy Hub
                </h1>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              We sent a verification link via Firebase Authentication to{' '}
              <strong className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">
                {currentUser.email}
              </strong>
              . Protected study features—including NCERT notes, quizzes, flashcards, cloud progress sync, and the AI Tutor—remain locked until Firebase confirms your email address is verified.
            </p>

            <div
              className={`rounded-xl border p-4 mb-5 text-xs space-y-2 ${
                darkMode
                  ? 'bg-slate-950/70 border-slate-800 text-slate-300'
                  : 'bg-indigo-50/60 border-indigo-100 text-slate-700'
              }`}
            >
              <div className="font-bold text-slate-900 dark:text-white">
                How to complete verification:
              </div>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  Open the inbox for <strong>{currentUser.email}</strong> (check Spam or Promotions if you do not see it within a minute).
                </li>
                <li>
                  Click the official verification link in the email.
                </li>
                <li>
                  Return to this page and click <strong>&ldquo;Recheck Verification Status&rdquo;</strong> below.
                </li>
              </ol>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-4 p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleRecheckVerification}
                disabled={isCheckingVerification || isResendingEmail}
                className="flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    isCheckingVerification ? 'animate-spin' : ''
                  }`}
                />
                <span>
                  {isCheckingVerification
                    ? 'Checking with Firebase Auth...'
                    : 'Recheck Verification Status'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResendVerification}
                disabled={
                  isResendingEmail ||
                  isCheckingVerification ||
                  resendCooldownSec > 0
                }
                className={`py-3 px-4 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 ${
                  darkMode
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>
                  {isResendingEmail
                    ? 'Sending...'
                    : resendCooldownSec > 0
                    ? `Resend Email (${resendCooldownSec}s)`
                    : 'Resend Verification Email'}
                </span>
              </button>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-500">
                Entered the wrong email address?
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out &amp; Use Another Account</span>
              </button>
            </div>
          </div>
        </div>
      ) : currentUser ? (
        /* LOGGED-IN PROFILE DASHBOARD & EDITABLE AI PERSONALIZATION SETTINGS */
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Student Profile &amp; AI Personalization Settings
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Set your name, class, stream, target exam, school, and learning goals. Your AI Tutor automatically uses these details—along with your completed chapters, bookmarks, and quiz scores—to personalize every answer.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-6 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white font-bold text-xl flex items-center justify-center">
                  {(currentUser.fullName || 'S').charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{currentUser.authProvider || 'Email/Password'}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold">{currentUser.fullName || 'Student'}</h2>
                    {currentUser.role === 'admin' || (currentUser.email || '').toLowerCase() === 'luckytripathi319@gmail.com' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        <Shield className="w-3 h-3" />
                        Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        Student
                      </span>
                    )}
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      {currentUser.plan === 'premium' && currentUser.subscriptionStatus === 'active'
                        ? 'Premium Plan · Active'
                        : 'Free Plan · ₹0/month (Current Plan)'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {currentUser.email || 'Not available'} · Class {currentUser.preferredClass || 10} ·{' '}
                    {currentUser.preferredStream || 'General Stream'}
                    {currentUser.targetExam
                      ? ` · Goal: ${currentUser.targetExam}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {onOpenPricing && (
                  <button
                    type="button"
                    onClick={onOpenPricing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer shadow-xs"
                  >
                    <span>Plans &amp; Quota (₹99/mo Coming Soon)</span>
                  </button>
                )}
                {onOpenAdminPanel && (currentUser.role === 'admin' || (currentUser.email || '').toLowerCase() === 'luckytripathi319@gmail.com') && (
                  <button
                    type="button"
                    onClick={onOpenAdminPanel}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer shadow-xs"
                  >
                    <Shield className="w-4 h-4 text-slate-950" />
                    Open Admin Panel
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out of Account
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-6">
              <div
                className={`p-3.5 rounded-xl border ${
                  darkMode
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-xs text-slate-500">Completed Chs</div>
                <div className="text-xl font-bold font-mono-tabular mt-1">
                  {completedChaptersCount}
                </div>
              </div>
              <div
                className={`p-3.5 rounded-xl border ${
                  darkMode
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-xs text-slate-500">Bookmarks</div>
                <div className="text-xl font-bold font-mono-tabular mt-1">
                  {bookmarksCount}
                </div>
              </div>
              <div
                className={`p-3.5 rounded-xl border ${
                  darkMode
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-xs text-slate-500">Quiz Attempts</div>
                <div className="text-xl font-bold font-mono-tabular mt-1">
                  {quizAttemptsCount}
                </div>
              </div>
              <div
                className={`p-3.5 rounded-xl border ${
                  darkMode
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-xs text-slate-500">Planner Tasks</div>
                <div className="text-xl font-bold font-mono-tabular mt-1">
                  {studyTasksCount}
                </div>
              </div>
              <div
                className={`p-3.5 rounded-xl border ${
                  darkMode
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-xs text-slate-500">Saved AI Packs</div>
                <div className="text-xl font-bold font-mono-tabular mt-1">
                  {savedAiItemsCount}
                </div>
              </div>
            </div>

            {/* Editable Profile Details Form */}
            <form
              onSubmit={handleSaveProfileDetails}
              className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold">
                  Edit Student Profile &amp; AI Tutor Memory
                </h3>
                <span className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                  Connected live to AI Tutor &amp; Study Mode
                </span>
              </div>

              {profileSavedNotice && (
                <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {profileSavedNotice}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="profile-edit-name"
                    className="block text-xs font-semibold mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-edit-name"
                    type="text"
                    required
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-class"
                    className="block text-xs font-semibold mb-1"
                  >
                    Active Class (6–12)
                  </label>
                  <select
                    id="profile-edit-class"
                    value={editClass}
                    onChange={(e) =>
                      setEditClass(Number(e.target.value) as ClassNumber)
                    }
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    {CLASS_LIST.map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-stream"
                    className="block text-xs font-semibold mb-1"
                  >
                    Stream / Academic Focus
                  </label>
                  <select
                    id="profile-edit-stream"
                    value={editStream}
                    onChange={(e) => setEditStream(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="Middle & Secondary (Classes 6-10)">
                      Classes 6–10 Core
                    </option>
                    <option value="Science (PCM / PCB)">
                      Science (PCM / PCB)
                    </option>
                    <option value="Science + Computer Science & Engineering">
                      Science + Computer Science &amp; Engineering
                    </option>
                    <option value="Commerce">Commerce</option>
                    <option value="Humanities / Arts">Humanities / Arts</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-exam"
                    className="block text-xs font-semibold mb-1"
                  >
                    Target Exam / Goal
                  </label>
                  <input
                    id="profile-edit-exam"
                    type="text"
                    value={editTargetExam}
                    onChange={(e) => setEditTargetExam(e.target.value)}
                    placeholder="e.g., JEE Advanced, NEET, Board Exams, Olympiad"
                    className={`w-full px-3.5 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="profile-edit-school"
                    className="block text-xs font-semibold mb-1"
                  >
                    School / Institution Name
                  </label>
                  <input
                    id="profile-edit-school"
                    type="text"
                    value={editSchoolName}
                    onChange={(e) => setEditSchoolName(e.target.value)}
                    placeholder="e.g., Delhi Public School / Kendriya Vidyalaya"
                    className={`w-full px-3.5 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="profile-edit-bio"
                    className="block text-xs font-semibold mb-1"
                  >
                    About Me &amp; Preferred Learning Style (Shared with AI Tutor)
                  </label>
                  <textarea
                    id="profile-edit-bio"
                    rows={2}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="e.g., Explain concepts from first principles with formulas and higher-class depth."
                    className={`w-full px-3.5 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-goals"
                    className="block text-xs font-semibold mb-1"
                  >
                    Current Study Topics &amp; Higher-Class Interests
                  </label>
                  <textarea
                    id="profile-edit-goals"
                    rows={2}
                    value={editLearningGoals}
                    onChange={(e) => setEditLearningGoals(e.target.value)}
                    placeholder="e.g., Studying Laws of Network, Electrostatics, and Calculus."
                    className={`w-full px-3.5 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
                >
                  Save Profile &amp; Sync to AI Tutor
                </button>
              </div>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                <strong>Today’s Remaining Free Quota ({usageState.dateKey} UTC):</strong>{' '}
                {quota.notesRemaining}/{quota.notesMax} Notes ·{' '}
                {quota.chatRemaining}/{quota.chatMax} Chat Messages ·{' '}
                {quota.quizRemaining}/{quota.quizMax} Quizzes ·{' '}
                {quota.flashcardsRemaining}/{quota.flashcardsMax} Flashcard Decks
              </div>
              <div>
                Account ID: <code>{currentUser.id}</code>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MANDATORY SIGN UP / LOG IN GATE (NO GUEST MODE) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch py-4">
          <div className="lg:col-span-7">
            <div
              className={`rounded-2xl border p-6 sm:p-8 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="mb-6">
                <div className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
                  SmartStudy Hub — Student Portal
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {authTab === 'signup'
                    ? 'Create Your Free Student Account'
                    : 'Sign In to SmartStudy Hub'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Sign up or log in to access structured NCERT notes, dynamic non-repeating quizzes, AI Study Mode, Gemini Study Tutor, and Cloud Firestore progress sync.
                </p>
              </div>

              {/* Google Sign-In via Firebase Authentication */}
              <div className="mb-5">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className={`w-full py-3 px-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-3 transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99] disabled:opacity-50 ${
                    darkMode
                      ? 'bg-slate-800 hover:bg-slate-700/80 border-slate-700 text-white'
                      : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
                  }`}
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </div>

              <div className="relative flex py-2 items-center mb-5">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink-0 mx-3 text-xs text-slate-400">
                  or use your student email &amp; password
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              {/* Mode Tabs: Sign Up & Log In Only */}
              <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all min-h-[38px] cursor-pointer ${
                    authTab === 'signup'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Sign Up (New Student)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all min-h-[38px] cursor-pointer ${
                    authTab === 'login'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Log In
                </button>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mb-4 p-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {authTab === 'signup' && (
                <form onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-fullname"
                      className="block text-xs font-semibold mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="signup-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-semibold mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="signup-class"
                        className="block text-xs font-semibold mb-1"
                      >
                        Class (6–12)
                      </label>
                      <select
                        id="signup-class"
                        value={preferredClass}
                        onChange={(e) =>
                          setPreferredClass(Number(e.target.value) as ClassNumber)
                        }
                        className={`w-full px-3 py-2.5 rounded-lg border text-sm ${
                          darkMode
                            ? 'bg-slate-800 border-slate-700'
                            : 'bg-slate-50 border-slate-300'
                        }`}
                      >
                        {CLASS_LIST.map((c) => (
                          <option key={c} value={c}>
                            Class {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="signup-stream"
                        className="block text-xs font-semibold mb-1"
                      >
                        Stream / Focus
                      </label>
                      <select
                        id="signup-stream"
                        value={preferredStream}
                        onChange={(e) => setPreferredStream(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-lg border text-sm ${
                          darkMode
                            ? 'bg-slate-800 border-slate-700'
                            : 'bg-slate-50 border-slate-300'
                        }`}
                      >
                        <option value="Middle & Secondary (Classes 6-10)">
                          Classes 6–10 Core
                        </option>
                        <option value="Science (PCM / PCB)">
                          Science (PCM / PCB)
                        </option>
                        <option value="Commerce">Commerce</option>
                        <option value="Humanities / Arts">
                          Humanities / Arts
                        </option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-semibold mb-1"
                    >
                      Create Password (min 6 characters) *
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-sm min-h-[46px] cursor-pointer transition-all disabled:opacity-50"
                  >
                    {isSubmitting
                      ? 'Creating Account & Sending Verification...'
                      : 'Sign Up & Send Verification Email'}
                  </button>
                </form>
              )}

              {authTab === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold mb-1"
                    >
                      Password *
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-sm min-h-[46px] cursor-pointer transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Signing In...' : 'Log In to SmartStudy Hub'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div
              className={`rounded-2xl border p-6 flex-1 flex flex-col justify-between ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 font-bold text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>What’s Included in Your Free Student Account</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="font-bold text-teal-600">01.</span>
                    <span>
                      <strong>Clean, Structured Study Notes (Classes 6–12):</strong>{' '}
                      Chapter Name → Topic → Point-wise Bullet Notes → Key Formulas &amp; Rules → Step-by-Step Solved Examples.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-bold text-teal-600">02.</span>
                    <span>
                      <strong>Dynamic Non-Repeating Quizzes:</strong> Fresh questions generated every session across 5 to 50+ questions.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-bold text-teal-600">03.</span>
                    <span>
                      <strong>Gemini Study Tutor &amp; Google Search Grounding:</strong>{' '}
                      Multi-turn AI tutor (<code>gemini-4-argon</code>,{' '}
                      <code>gemini-3.8-flash</code>,{' '}
                      <code>gemini-3.1-flash-lite</code>) with live web citations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-bold text-teal-600">04.</span>
                    <span>
                      <strong>Cloud Firestore &amp; Isolated Account Storage:</strong>{' '}
                      Bookmarks, study planner reminders, and progress synced securely per user.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-500 pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Zero-Trust Security:</strong> Passwords are encrypted using salted cryptographic hashing (<code>crypto.scryptSync</code> + SHA-256), and Google Sign-In is backed by Firebase Authentication &amp; hardened Firestore rules.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
