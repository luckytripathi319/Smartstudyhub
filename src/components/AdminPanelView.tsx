import React, { useState, useMemo } from 'react';
import {
  AppActivityItem,
  ClassNumber,
  UserAccount,
  UserRole,
  ActivityCategory,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import { isAccountPremium } from '../firebase';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  Activity,
  Search,
  CheckCircle2,
  Clock,
  BookOpen,
  Sparkles,
  RefreshCw,
  Download,
  AlertTriangle,
  ArrowRight,
  Mail,
  GraduationCap,
  Eye,
  X,
  KeyRound,
  Fingerprint,
  Crown,
} from 'lucide-react';

interface AdminPanelViewProps {
  currentUser: UserAccount | null;
  allAccounts: UserAccount[];
  isLoadingUsers?: boolean;
  usersError?: string | null;
  onUpdateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  onUpdateUserPlan?: (
    userId: string,
    targetPlan: 'free' | 'premium',
    durationDays?: number
  ) => Promise<void>;
  activities: AppActivityItem[];
  onLogActivity: (
    activity: Omit<AppActivityItem, 'id' | 'timestamp'>
  ) => Promise<void>;
  onRefreshData?: () => Promise<void> | void;
  onNavigateHome: () => void;
  darkMode: boolean;
}

function formatValidTimestamp(iso?: string, includeTime = false): string {
  if (!iso || typeof iso !== 'string') return 'Not available';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Not available';
  if (includeTime) {
    return parsed.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatAuthProviderLabel(
  provider?: UserAccount['authProvider'] | string
): 'Google' | 'Email/Password' | 'Not available' {
  if (!provider) return 'Not available';
  const lower = provider.toLowerCase();
  if (lower.includes('google')) return 'Google';
  if (
    lower.includes('email') ||
    lower.includes('password') ||
    lower.includes('server')
  ) {
    return 'Email/Password';
  }
  return 'Not available';
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  currentUser,
  allAccounts,
  isLoadingUsers = false,
  usersError = null,
  onUpdateUserRole,
  onUpdateUserPlan,
  activities,
  onLogActivity,
  onRefreshData,
  onNavigateHome,
  darkMode,
}) => {
  const [activeTab, setActiveTab] = useState<
    'users' | 'activities' | 'analytics'
  >('users');

  // Filters for Users
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'admin' | 'user'>('ALL');
  const [providerFilter, setProviderFilter] = useState<
    'ALL' | 'Google' | 'Email/Password'
  >('ALL');
  const [classFilter, setClassFilter] = useState<ClassNumber | 'ALL'>('ALL');

  // Selected User Detail Modal
  const [selectedUserDetail, setSelectedUserDetail] =
    useState<UserAccount | null>(null);

  // Filters for Activities
  const [activitySearchQuery, setActivitySearchQuery] = useState('');
  const [activityCategoryFilter, setActivityCategoryFilter] = useState<
    'ALL' | ActivityCategory
  >('ALL');
  const [activityUserFilter, setActivityUserFilter] = useState<string>('ALL');

  // Role update & refresh state
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionSuccessToast, setActionSuccessToast] = useState<string | null>(
    null
  );
  const [actionErrorToast, setActionErrorToast] = useState<string | null>(null);
  const [pendingPlanModalUser, setPendingPlanModalUser] = useState<{
    user: UserAccount;
    targetPlan: 'free' | 'premium';
  } | null>(null);
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);

  // Check if current user is an authorized admin
  const isSuperAdminEmail =
    currentUser?.email?.trim().toLowerCase() === 'luckytripathi319@gmail.com';
  const isAdmin =
    Boolean(currentUser) &&
    (currentUser?.role === 'admin' || isSuperAdminEmail);

  // Filtered accounts list
  const filteredUsers = useMemo(() => {
    return allAccounts.filter((u) => {
      const q = userSearchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.id || '').toLowerCase().includes(q);

      const userEffectiveRole =
        (u.email || '').trim().toLowerCase() === 'luckytripathi319@gmail.com'
          ? 'admin'
          : u.role || 'user';

      const matchRole =
        roleFilter === 'ALL' ? true : userEffectiveRole === roleFilter;

      const normalizedProvider = formatAuthProviderLabel(u.authProvider);
      const matchProvider =
        providerFilter === 'ALL'
          ? true
          : normalizedProvider === providerFilter;

      const matchClass =
        classFilter === 'ALL' ? true : u.preferredClass === classFilter;

      return matchSearch && matchRole && matchProvider && matchClass;
    });
  }, [allAccounts, userSearchQuery, roleFilter, providerFilter, classFilter]);

  // Filtered activities list
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const q = activitySearchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        (act.details || '').toLowerCase().includes(q) ||
        (act.action || '').toLowerCase().includes(q) ||
        (act.userEmail || '').toLowerCase().includes(q) ||
        (act.userName || '').toLowerCase().includes(q);

      const matchCategory =
        activityCategoryFilter === 'ALL'
          ? true
          : act.category === activityCategoryFilter;

      const matchUser =
        activityUserFilter === 'ALL'
          ? true
          : (act.userEmail || '').toLowerCase() ===
              activityUserFilter.toLowerCase() ||
            act.userId === activityUserFilter;

      return matchSearch && matchCategory && matchUser;
    });
  }, [
    activities,
    activitySearchQuery,
    activityCategoryFilter,
    activityUserFilter,
  ]);

  const handleTriggerRefresh = async () => {
    if (!onRefreshData) return;
    setIsRefreshing(true);
    setActionErrorToast(null);
    try {
      await onRefreshData();
      setActionSuccessToast(
        'Refreshed registered user list from authentication & database records.'
      );
      setTimeout(() => setActionSuccessToast(null), 3500);
    } catch {
      setActionErrorToast('Unable to refresh user directory.');
      setTimeout(() => setActionErrorToast(null), 4000);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRoleChange = async (
    targetUser: UserAccount,
    newRole: UserRole
  ) => {
    if (!currentUser) return;
    if (
      (targetUser.email || '').trim().toLowerCase() === 'luckytripathi319@gmail.com' &&
      newRole === 'user'
    ) {
      setActionErrorToast(
        'The primary system owner (luckytripathi319@gmail.com) cannot be demoted.'
      );
      setTimeout(() => setActionErrorToast(null), 4000);
      return;
    }

    setUpdatingUserId(targetUser.id);
    setActionErrorToast(null);
    try {
      await onUpdateUserRole(targetUser.id, newRole);

      await onLogActivity({
        userId: currentUser.id,
        userEmail: currentUser.email,
        userName: currentUser.fullName,
        userRole: 'admin',
        category: 'Admin Action',
        action: `Changed Role to ${newRole.toUpperCase()}`,
        details: `Admin ${currentUser.fullName} changed role of ${targetUser.fullName} (${targetUser.email}) from ${
          targetUser.role || 'user'
        } to ${newRole}.`,
      });

      setActionSuccessToast(
        `Successfully changed role of ${targetUser.fullName} to ${newRole.toUpperCase()}`
      );
      setTimeout(() => setActionSuccessToast(null), 4000);
    } catch {
      setActionErrorToast(
        'Failed to update role. Ensure your administrator session is valid.'
      );
      setTimeout(() => setActionErrorToast(null), 4000);
    } finally {
      setUpdatingUserId(null);
    }
  };



  const handleConfirmPlanChange = async () => {
    if (!pendingPlanModalUser || !onUpdateUserPlan || !currentUser) return;
    const { user: targetUser, targetPlan } = pendingPlanModalUser;
    setIsUpdatingPlan(true);
    setActionErrorToast(null);
    try {
      await onUpdateUserPlan(targetUser.id, targetPlan, 30);
      setSelectedUserDetail((prev) =>
        prev && prev.id === targetUser.id
          ? {
              ...prev,
              plan: targetPlan,
              subscriptionPlan: targetPlan,
              subscriptionStatus: targetPlan === 'premium' ? 'active' : 'inactive',
              subscriptionEndAt:
                targetPlan === 'premium'
                  ? new Date(Date.now() + 30 * 86400000).toISOString()
                  : null,
            }
          : prev
      );
      setPendingPlanModalUser(null);
      setActionSuccessToast(
        `Successfully updated ${targetUser.fullName}'s plan to ${targetPlan === 'premium' ? 'Premium (30 Days)' : 'Free Tier'}.`
      );
      setTimeout(() => setActionSuccessToast(null), 4000);
      Promise.resolve(
        onLogActivity({
          userId: currentUser.id,
          userEmail: currentUser.email,
          userName: currentUser.fullName,
          userRole: 'admin',
          category: 'Admin Action',
          action:
            targetPlan === 'premium'
              ? 'Granted Premium Access'
              : 'Revoked Premium Access',
          details: `Admin ${currentUser.fullName} (${currentUser.email}) set subscription for ${targetUser.fullName} (${targetUser.email}) to ${targetPlan.toUpperCase()}.`,
        })
      ).catch(() => {});
    } catch (err: any) {
      setActionErrorToast(
        err?.message || 'Failed to update user plan. Ensure admin session is valid.'
      );
      setTimeout(() => setActionErrorToast(null), 4000);
    } finally {
      setIsUpdatingPlan(false);
    }
  };

  const handleExportActivitiesJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(activities, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `smartstudy_activities_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // If user is not an authorized admin, show Access Denied
  if (!isAdmin || !currentUser) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="inline-flex p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 mb-4">
          <ShieldAlert className="w-12 h-12" />
        </div>
        <h1 className="text-2xl font-extrabold mb-2">Admin Access Required</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          The Admin Panel is restricted to verified administrators.
          {currentUser ? (
            <>
              {' '}
              You are currently signed in as{' '}
              <strong>{currentUser.email}</strong> with regular student
              permissions.
            </>
          ) : (
            <> Please sign in with an authorized administrator account.</>
          )}
        </p>
        <button
          type="button"
          onClick={onNavigateHome}
          className="px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
        >
          Return to Student Dashboard
        </button>
      </div>
    );
  }

  // Analytics Metrics
  const adminCount = allAccounts.filter(
    (u) =>
      u.role === 'admin' ||
      (u.email || '').trim().toLowerCase() === 'luckytripathi319@gmail.com'
  ).length;
  const userCount = Math.max(0, allAccounts.length - adminCount);
  const googleCount = allAccounts.filter(
    (u) => formatAuthProviderLabel(u.authProvider) === 'Google'
  ).length;
  const emailPasswordCount = allAccounts.filter(
    (u) => formatAuthProviderLabel(u.authProvider) === 'Email/Password'
  ).length;

  return (
    <div className="w-full space-y-6">
      {/* Toast Notifications */}
      {actionSuccessToast && (
        <div className="fixed top-20 right-6 z-50 p-4 rounded-xl shadow-xl bg-indigo-900 text-white text-xs font-semibold flex items-center gap-2 border border-indigo-600">
          <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>{actionSuccessToast}</span>
        </div>
      )}
      {actionErrorToast && (
        <div className="fixed top-20 right-6 z-50 p-4 rounded-xl shadow-xl bg-rose-900 text-white text-xs font-semibold flex items-center gap-2 border border-rose-600">
          <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
          <span>{actionErrorToast}</span>
        </div>
      )}

      {/* Admin Panel Header */}
      <header
        className={`rounded-2xl border p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 ${
          darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-indigo-100 text-slate-900 shadow-xs'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>SmartStudy Hub · Verified Administrator Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Registered Users &amp; Authentication Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Signed in as{' '}
            <strong className="text-slate-900 dark:text-white">
              {currentUser.fullName}
            </strong>{' '}
            ({currentUser.email}) ·{' '}
            <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 font-bold text-xs uppercase">
              {isSuperAdminEmail ? 'Super Admin' : 'Admin'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onRefreshData && (
            <button
              type="button"
              disabled={isRefreshing || isLoadingUsers}
              onClick={handleTriggerRefresh}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-xs cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshing || isLoadingUsers ? 'animate-spin' : ''
                }`}
              />
              <span>
                {isRefreshing || isLoadingUsers
                  ? 'Syncing Real Users...'
                  : 'Refresh Live Users'}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Error Banner if Backend Verification / Fetch Failed */}
      {usersError && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-xs sm:text-sm ${
            darkMode
              ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
          role="alert"
        >
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold">
              Error Retrieving Registered User List
            </div>
            <p className="mt-0.5 opacity-90">{usersError}</p>
          </div>
          {onRefreshData && (
            <button
              type="button"
              onClick={handleTriggerRefresh}
              className="px-3 py-1.5 rounded-lg font-bold bg-rose-600 text-white hover:bg-rose-700 text-xs shrink-0"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Quick KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Total Real Registered Users</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-2">
            {allAccounts.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {adminCount} Admin(s) · {userCount} Student(s)
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Auth Providers Breakdown</span>
            <KeyRound className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-2">
            {googleCount} / {emailPasswordCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {googleCount} Google · {emailPasswordCount} Email/Password
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>Audit Activities Logged</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-2">
            {activities.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Verified application events
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            <span>AI Tutor Consultations</span>
            <Sparkles className="w-4 h-4 text-violet-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mt-2">
            {activities.filter((a) => a.category === 'AI Tutor').length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Logged AI study interactions
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 sm:gap-4 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered Users ({allAccounts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('activities')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'activities'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Activity &amp; Audit Logs ({activities.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'analytics'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Class &amp; Auth Distribution</span>
        </button>
      </div>

      {/* TAB 1: REGISTERED USERS */}
      {activeTab === 'users' && (
        <section className="space-y-4" aria-label="Registered Users Directory">
          {/* Filters Bar */}
          <div
            className={`p-4 rounded-xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Search by email address, full name, or immutable UID..."
                className={`w-full pl-9 pr-4 py-2 rounded-lg border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={providerFilter}
                onChange={(e) => setProviderFilter(e.target.value as any)}
                aria-label="Filter users by authentication provider"
                className={`px-3 py-2 rounded-lg border font-semibold ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="ALL">All Auth Providers</option>
                <option value="Google">Google Sign-In ({googleCount})</option>
                <option value="Email/Password">
                  Email/Password ({emailPasswordCount})
                </option>
              </select>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                aria-label="Filter users by role"
                className={`px-3 py-2 rounded-lg border font-semibold ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="ALL">All Roles ({allAccounts.length})</option>
                <option value="admin">Admins Only ({adminCount})</option>
                <option value="user">Students Only ({userCount})</option>
              </select>

              <select
                value={classFilter}
                onChange={(e) =>
                  setClassFilter(
                    e.target.value === 'ALL'
                      ? 'ALL'
                      : (Number(e.target.value) as ClassNumber)
                  )
                }
                aria-label="Filter users by class"
                className={`px-3 py-2 rounded-lg border font-semibold ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="ALL">All Classes (6–12)</option>
                {CLASS_LIST.map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Loading State */}
          {isLoadingUsers && allAccounts.length === 0 ? (
            <div
              className={`p-12 text-center rounded-2xl border ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <RefreshCw className="w-8 h-8 mx-auto text-indigo-600 animate-spin mb-3" />
              <h3 className="font-bold text-base mb-1">
                Loading Registered Accounts...
              </h3>
              <p className="text-xs text-slate-500">
                Fetching verified user records from authentication server and
                Firestore.
              </p>
            </div>
          ) : allAccounts.length === 0 ? (
            /* Honest Empty State when no real accounts exist */
            <div
              className={`p-12 text-center rounded-2xl border ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Users className="w-10 h-10 mx-auto text-slate-400 mb-3" />
              <h3 className="font-bold text-base mb-1">
                No Registered Users Yet
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No real accounts have been registered yet. Once a user signs up
                or signs in via Email/Password or Google Sign-In, their genuine
                account record will appear here automatically.
              </p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div
              className={`p-12 text-center rounded-2xl border ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Users className="w-10 h-10 mx-auto text-slate-400 mb-3" />
              <h3 className="font-bold text-base mb-1">
                No Matching Accounts Found
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                No registered user accounts match your current search or filter
                criteria.
              </p>
              <button
                type="button"
                onClick={() => {
                  setUserSearchQuery('');
                  setRoleFilter('ALL');
                  setProviderFilter('ALL');
                  setClassFilter('ALL');
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 underline"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border overflow-hidden ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead
                    className={`border-b font-bold uppercase tracking-wider text-[11px] ${
                      darkMode
                        ? 'bg-slate-950/60 border-slate-800 text-slate-400'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <tr>
                      <th className="py-3.5 px-4">User &amp; Email Address</th>
                      <th className="py-3.5 px-4">Auth Provider</th>
                      <th className="py-3.5 px-4">Account UID</th>
                      <th className="py-3.5 px-4">Class</th>
                      <th className="py-3.5 px-4">Account Created</th>
                      <th className="py-3.5 px-4">Last Sign-In</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">Plan / Status</th>
                      <th className="py-3.5 px-4 text-right">
                        Details &amp; Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.map((u) => {
                      const isSuper =
                        (u.email || '').trim().toLowerCase() ===
                        'luckytripathi319@gmail.com';
                      const effectiveRole: UserRole = isSuper
                        ? 'admin'
                        : u.role || 'user';
                      const isCurrentUser = u.id === currentUser.id;
                      const providerLabel = formatAuthProviderLabel(
                        u.authProvider
                      );
                      const createdDisplay = formatValidTimestamp(
                        u.createdAt,
                        true
                      );
                      const lastSignInDisplay = formatValidTimestamp(
                        u.lastActiveAt,
                        true
                      );

                      return (
                        <tr
                          key={u.id}
                          className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                            isCurrentUser
                              ? darkMode
                                ? 'bg-indigo-950/20'
                                : 'bg-indigo-50/40'
                              : ''
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              {u.photoURL ? (
                                <img
                                  src={u.photoURL}
                                  alt={u.fullName || 'User'}
                                  referrerPolicy="no-referrer"
                                  className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                                />
                              ) : (
                                <div
                                  className={`w-9 h-9 rounded-full font-bold flex items-center justify-center shrink-0 text-xs ${
                                    effectiveRole === 'admin'
                                      ? 'bg-violet-600 text-white shadow-xs'
                                      : 'bg-indigo-600 text-white'
                                  }`}
                                >
                                  {(u.fullName || u.email || 'U')
                                    .split(' ')
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join('')
                                    .toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                  <span>{u.fullName || 'Not available'}</span>
                                  {isCurrentUser && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold">
                                      You
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono text-[11px] mt-0.5">
                                  <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="truncate">
                                    {u.email || 'Not available'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex flex-col items-start gap-1">
                              {providerLabel === 'Google' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                                  <span>Google</span>
                                </span>
                              ) : providerLabel === 'Email/Password' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                                  <span>Email/Password</span>
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">
                                  Not available
                                </span>
                              )}
                              {u.emailVerified === false ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                                  <Clock className="w-2.5 h-2.5" />
                                  Pending Verification
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  Email Verified
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800"
                              title={u.id}
                            >
                              <Fingerprint className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{u.id || 'Not available'}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4 font-semibold">
                            {u.preferredClass
                              ? `Class ${u.preferredClass}`
                              : 'Not available'}
                          </td>

                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono-tabular whitespace-nowrap">
                            {createdDisplay}
                          </td>

                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono-tabular whitespace-nowrap">
                            {lastSignInDisplay}
                          </td>

                          <td className="py-3.5 px-4">
                            {effectiveRole === 'admin' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20">
                                <Shield className="w-3 h-3" />
                                Admin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/20">
                                Student
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                            {isAccountPremium(u) ? (
                              <span
                                data-testid={`admin-user-plan-badge-${u.id}`}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                              >
                                <Crown className="w-3 h-3 text-amber-500" />
                                <span>Premium (Active)</span>
                              </span>
                            ) : (
                              <span
                                data-testid={`admin-user-plan-badge-${u.id}`}
                                className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                              >
                                Free Tier
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 sm:gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setSelectedUserDetail(u)}
                                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                  darkMode
                                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <Eye className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>Inspect</span>
                              </button>

                              {onUpdateUserPlan && (
                                isAccountPremium(u) ? (
                                  <button
                                    type="button"
                                    data-testid={`admin-plan-action-${u.id}`}
                                    onClick={() =>
                                      setPendingPlanModalUser({
                                        user: u,
                                        targetPlan: 'free',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                    title="Return user to Free Plan"
                                  >
                                    <span>Set to Free</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    data-testid={`admin-plan-action-${u.id}`}
                                    onClick={() =>
                                      setPendingPlanModalUser({
                                        user: u,
                                        targetPlan: 'premium',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-700 dark:text-amber-300 transition-colors shadow-xs cursor-pointer"
                                    title="Grant Premium Access (30 Days)"
                                  >
                                    <Crown className="w-3 h-3 text-amber-500" />
                                    <span>Grant Premium</span>
                                  </button>
                                )
                              )}

                              {isSuper ? (
                                <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 px-2">
                                  Owner
                                </span>
                              ) : effectiveRole === 'user' ? (
                                <button
                                  type="button"
                                  disabled={updatingUserId === u.id}
                                  onClick={() => handleRoleChange(u, 'admin')}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
                                >
                                  {updatingUserId === u.id
                                    ? 'Saving...'
                                    : 'Make Admin'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={updatingUserId === u.id}
                                  onClick={() => handleRoleChange(u, 'user')}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                  {updatingUserId === u.id
                                    ? 'Saving...'
                                    : 'Revoke Admin'}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: AUDIT & APP ACTIVITIES FEED */}
      {activeTab === 'activities' && (
        <section className="space-y-4" aria-label="Activities Feed">
          {/* Controls Bar */}
          <div
            className={`p-4 rounded-xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={activitySearchQuery}
                onChange={(e) => setActivitySearchQuery(e.target.value)}
                placeholder="Search activity details, user email, action keyword..."
                className={`w-full pl-9 pr-4 py-2 rounded-lg border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={activityCategoryFilter}
                onChange={(e) =>
                  setActivityCategoryFilter(e.target.value as any)
                }
                aria-label="Filter activities by category"
                className={`px-3 py-2 rounded-lg border font-semibold ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="ALL">All Activity Categories</option>
                <option value="Auth">Auth &amp; Login</option>
                <option value="Study">Study &amp; Notes</option>
                <option value="Quiz">Quizzes</option>
                <option value="Flashcard">Flashcards</option>
                <option value="Planner">Planner Tasks</option>
                <option value="AI Tutor">AI Tutor Queries</option>
                <option value="Admin Action">Admin Actions</option>
              </select>

              <select
                value={activityUserFilter}
                onChange={(e) => setActivityUserFilter(e.target.value)}
                aria-label="Filter activities by user"
                className={`px-3 py-2 rounded-lg border font-semibold max-w-xs truncate ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="ALL">All Users ({allAccounts.length})</option>
                {allAccounts.map((u) => (
                  <option key={u.id} value={u.email}>
                    {u.fullName} ({u.email})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExportActivitiesJson}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border font-semibold ${
                  darkMode
                    ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                    : 'border-slate-300 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
            </div>
          </div>

          {/* Activities List */}
          {filteredActivities.length === 0 ? (
            <div
              className={`p-12 text-center rounded-2xl border ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Activity className="w-10 h-10 mx-auto text-slate-400 mb-3" />
              <h3 className="font-bold text-base mb-1">
                No Activity Records Found
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                No user or application actions match the current search or
                filters.
              </p>
              {(activitySearchQuery ||
                activityCategoryFilter !== 'ALL' ||
                activityUserFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setActivitySearchQuery('');
                    setActivityCategoryFilter('ALL');
                    setActivityUserFilter('ALL');
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 underline"
                >
                  Reset Activity Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.map((act) => {
                const getBadgeColor = (cat: ActivityCategory) => {
                  switch (cat) {
                    case 'Admin Action':
                      return 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30';
                    case 'Auth':
                      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
                    case 'Quiz':
                      return 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30';
                    case 'AI Tutor':
                      return 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30';
                    case 'Flashcard':
                      return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30';
                    default:
                      return 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30';
                  }
                };

                return (
                  <div
                    key={act.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getBadgeColor(
                            act.category
                          )}`}
                        >
                          {act.category}
                        </span>
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {act.action}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {act.details}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                        <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                          <Mail className="w-3 h-3" />
                          {act.userName} ({act.userEmail})
                        </span>
                        <span className="text-[10px] text-slate-400">
                          UID: {act.userId || 'Not available'}
                        </span>
                        {act.userRole === 'admin' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-300 font-bold">
                            Admin
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatValidTimestamp(act.timestamp, true)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: APP ANALYTICS & CLASS DISTRIBUTION */}
      {activeTab === 'analytics' && (
        <section
          className="space-y-6"
          aria-label="App Analytics & Class Distribution"
        >
          <div
            className={`rounded-2xl border p-6 sm:p-8 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <h2 className="text-lg font-bold mb-1">
              Registered Student Distribution by Class (6 to 12)
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Real-time breakdown of verified user accounts across CBSE &amp;
              NCERT classes.
            </p>

            <div className="space-y-4">
              {CLASS_LIST.map((cls) => {
                const count = allAccounts.filter(
                  (a) => a.preferredClass === cls
                ).length;
                const percentage =
                  allAccounts.length > 0
                    ? Math.round((count / allAccounts.length) * 100)
                    : 0;

                return (
                  <div key={cls} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>Class {cls}</span>
                      <span className="font-mono-tabular text-slate-500">
                        {count} user(s) ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all rounded-full"
                        style={{
                          width: `${Math.max(percentage, count > 0 ? 5 : 0)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`rounded-2xl border p-5 sm:p-6 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <h3 className="font-bold text-base mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <span>Security &amp; Verification Architecture</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">✓</span>
                  <span>
                    <strong>Trusted Backend Verification:</strong> User listing
                    endpoints verify administrator tokens server-side and
                    enforce Firestore security rules.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">✓</span>
                  <span>
                    <strong>Immutable Account UID Deduplication:</strong> Every
                    account is indexed by its immutable UID so signing in again
                    updates <code>lastActiveAt</code> without creating duplicate
                    entries.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">✓</span>
                  <span>
                    <strong>Authentic Timestamps:</strong> Account creation and
                    sign-in dates are read directly from Firebase Auth metadata
                    and backend registration records.
                  </span>
                </li>
              </ul>
            </div>

            <div
              className={`rounded-2xl border p-5 sm:p-6 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <h3 className="font-bold text-base mb-3 flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-600" />
                <span>App Activity Categories Summary</span>
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {(
                  [
                    'Auth',
                    'Study',
                    'Quiz',
                    'Flashcard',
                    'Planner',
                    'AI Tutor',
                    'Admin Action',
                  ] as ActivityCategory[]
                ).map((cat) => {
                  const count = activities.filter(
                    (a) => a.category === cat
                  ).length;
                  return (
                    <div
                      key={cat}
                      className={`p-2.5 rounded-lg border ${
                        darkMode
                          ? 'bg-slate-800/50 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-slate-500 text-[11px]">{cat}</div>
                      <div className="font-bold text-base font-mono-tabular mt-0.5">
                        {count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MODAL: USER DETAIL VIEW FOR AUTHORIZED ADMINISTRATORS */}
      {selectedUserDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-detail-modal-title"
        >
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl my-8 ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Verified Account Record
                </div>
                <h2
                  id="user-detail-modal-title"
                  className="text-lg font-extrabold mt-0.5"
                >
                  {selectedUserDetail.fullName || 'Not available'}
                </h2>
                <p className="text-xs font-mono text-slate-500">
                  {selectedUserDetail.email || 'Not available'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserDetail(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Close user details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">
                    Immutable Account UID
                  </div>
                  <div className="font-mono font-bold mt-0.5 break-all">
                    {selectedUserDetail.id || 'Not available'}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">
                    Authentication Provider
                  </div>
                  <div className="font-bold mt-0.5">
                    {formatAuthProviderLabel(selectedUserDetail.authProvider)}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">
                    Account Creation Date
                  </div>
                  <div className="font-mono font-bold mt-0.5">
                    {formatValidTimestamp(selectedUserDetail.createdAt, true)}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">
                    Last Sign-In Date
                  </div>
                  <div className="font-mono font-bold mt-0.5">
                    {formatValidTimestamp(
                      selectedUserDetail.lastActiveAt,
                      true
                    )}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">
                    Enrolled Class
                  </div>
                  <div className="font-bold mt-0.5">
                    {selectedUserDetail.preferredClass
                      ? `Class ${selectedUserDetail.preferredClass}`
                      : 'Not available'}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">
                    Preferred Stream
                  </div>
                  <div className="font-bold mt-0.5">
                    {selectedUserDetail.preferredStream || 'Not available'}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">Target Exam</div>
                  <div className="font-bold mt-0.5">
                    {selectedUserDetail.targetExam || 'Not available'}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-slate-800/50 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] text-slate-500">School Name</div>
                  <div className="font-bold mt-0.5">
                    {selectedUserDetail.schoolName || 'Not available'}
                  </div>
                </div>
              </div>

              <div
                className={`p-3 rounded-xl border ${
                  darkMode
                    ? 'bg-slate-800/50 border-slate-800'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-[11px] text-slate-500">
                  Student Bio &amp; Learning Goals
                </div>
                <div className="mt-1 text-slate-700 dark:text-slate-300">
                  {selectedUserDetail.bio ||
                    selectedUserDetail.learningGoals ||
                    'Not available'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActivityUserFilter(selectedUserDetail.email);
                  setSelectedUserDetail(null);
                  setActiveTab('activities');
                }}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                <span>View User Activity Logs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedUserDetail(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: CHANGE USER PLAN (FREE <-> PREMIUM) */}
      {pendingPlanModalUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-3 rounded-xl shrink-0 ${
                  pendingPlanModalUser.targetPlan === 'premium'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    : 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border border-slate-500/30'
                }`}
              >
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 id="plan-modal-title" className="text-lg font-bold">
                  {pendingPlanModalUser.targetPlan === 'premium'
                    ? 'Grant Premium Access'
                    : 'Set Account to Free Tier'}
                </h3>
                <p className="text-xs text-slate-500">
                  Confirmation required before persisting changes
                </p>
              </div>
            </div>

            <div
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex justify-between">
                <span className="text-slate-500">User:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {pendingPlanModalUser.user.fullName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {pendingPlanModalUser.user.email}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">UID:</span>
                <span className="font-mono text-[11px] text-slate-500">
                  {pendingPlanModalUser.user.id}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500">Target Plan:</span>
                <span
                  className={`font-bold uppercase tracking-wider ${
                    pendingPlanModalUser.targetPlan === 'premium'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {pendingPlanModalUser.targetPlan === 'premium'
                    ? 'Premium (30 Days)'
                    : 'Free Tier'}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {pendingPlanModalUser.targetPlan === 'premium'
                ? 'This user will immediately be upgraded with 30 days of active Premium quota (50 notes, 50 quizzes, 50 question papers, 250 AI tutor messages per day). Changes are persisted in the database and survive logout, login, and refreshes.'
                : "This user's subscription will immediately be reverted to Free Tier limits (5 notes, 5 quizzes, 5 question papers, 20 AI tutor messages per day)."}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                disabled={isUpdatingPlan}
                onClick={() => setPendingPlanModalUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdatingPlan}
                onClick={handleConfirmPlanChange}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50 ${
                  pendingPlanModalUser.targetPlan === 'premium'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isUpdatingPlan && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {isUpdatingPlan
                    ? 'Updating...'
                    : pendingPlanModalUser.targetPlan === 'premium'
                    ? 'Confirm Premium Access'
                    : 'Confirm Set to Free'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

