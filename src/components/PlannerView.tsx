import React, { useState, useMemo, useEffect } from 'react';
import {
  ChapterData,
  ClassNumber,
  StudyTask,
  SubjectInfo,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import {
  BrowserNotificationPermission,
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  triggerBrowserStudyNotification,
} from '../utils/studyNotifications';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Edit3,
  AlertTriangle,
  Bell,
  BellRing,
} from 'lucide-react';

interface PlannerViewProps {
  selectedClass: ClassNumber;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  tasks: StudyTask[];
  onAddTask: (task: StudyTask) => void;
  onUpdateTask: (task: StudyTask) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  dailyGoalMinutes: number;
  onUpdateDailyGoal: (mins: number) => void;
  examDate: string;
  onUpdateExamDate: (dateStr: string) => void;
  onTriggerInAppAlert?: (title: string, body: string) => void;
  darkMode: boolean;
  onSelectClass?: (cls: ClassNumber) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  selectedClass,
  subjects,
  chapters,
  tasks,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  dailyGoalMinutes,
  onUpdateDailyGoal,
  examDate,
  onUpdateExamDate,
  onTriggerInAppAlert,
  darkMode,
  onSelectClass,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [notifPermission, setNotifPermission] =
    useState<BrowserNotificationPermission>(() =>
      getBrowserNotificationPermission()
    );
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskClass, setTaskClass] = useState<ClassNumber>(selectedClass);

  useEffect(() => {
    if (!editingTaskId) {
      setTaskClass(selectedClass);
    }
  }, [selectedClass, editingTaskId]);
  const [taskSubjectId, setTaskSubjectId] = useState<string>('mathematics');
  const [taskChapterId, setTaskChapterId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>(todayStr);
  const [dueTime, setDueTime] = useState<string>('17:00');
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(true);
  const [durationMinutes, setDurationMinutes] = useState<string>('45');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [formError, setFormError] = useState('');

  const [filterTab, setFilterTab] = useState<
    'all' | 'pending' | 'completed' | 'overdue' | 'today' | 'week'
  >('all');

  const availableSubjects = useMemo(
    () => subjects.filter((s) => s.classes.includes(taskClass)),
    [subjects, taskClass]
  );

  const availableChapters = useMemo(
    () =>
      chapters.filter(
        (c) => c.classNum === taskClass && c.subjectId === taskSubjectId
      ),
    [chapters, taskClass, taskSubjectId]
  );

  const handleRequestNotificationPermission = async () => {
    const result = await requestBrowserNotificationPermission();
    setNotifPermission(result);
    if (result === 'granted') {
      triggerBrowserStudyNotification(
        'SmartStudy Hub Notifications Enabled',
        'You will now receive browser alerts whenever your scheduled study sessions are due!'
      );
      setNotifFeedback(
        'Browser Web Notifications permission granted! Scheduled study tasks will now alert you automatically.'
      );
    } else if (result === 'denied') {
      setNotifFeedback(
        'Browser notification permission is blocked in browser settings. In-app reminder banners will still alert you automatically when a task is due!'
      );
    } else {
      setNotifFeedback(
        'Notification permission status: ' +
          result +
          '. In-app reminder alerts remain active.'
      );
    }
  };

  const handleSendTestAlert = () => {
    const nextPending = tasks.find((t) => !t.completed);
    const alertTitle = nextPending
      ? `Study Session Due: ${nextPending.title}`
      : 'Study Session Reminder — SmartStudy Hub';
    const alertBody = nextPending
      ? `Class ${nextPending.classNum} · ${nextPending.durationMinutes} mins (${nextPending.priority} Priority) — Due ${nextPending.dueDate}${nextPending.dueTime ? ` at ${nextPending.dueTime}` : ''}`
      : 'Your scheduled NCERT study session is ready. Open your chapter notes or practice quiz now!';

    const sentNative = triggerBrowserStudyNotification(alertTitle, alertBody);
    if (onTriggerInAppAlert) {
      onTriggerInAppAlert(alertTitle, alertBody);
    }
    setNotifFeedback(
      sentNative
        ? '✓ Fired native Web Notification + In-App Study Alert!'
        : '✓ Triggered Study Session Reminder Alert (Native Web Notification requires "Granted" permission outside restricted iframes; In-App Reminder Banner is active).'
    );
  };

  const handleStartEdit = (task: StudyTask) => {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setTaskClass(task.classNum);
    setTaskSubjectId(task.subjectId);
    setTaskChapterId(task.chapterId || '');
    setDueDate(task.dueDate);
    setDueTime(task.dueTime || '17:00');
    setReminderEnabled(task.reminderEnabled !== false);
    setDurationMinutes(String(task.durationMinutes));
    setPriority(task.priority);
    setFormError('');
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setTitle('');
    setDescription('');
    setFormError('');
  };

  const handleCreateOrUpdateTask = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a study task title.');
      return;
    }
    if (!dueDate) {
      setFormError('Please select a due date.');
      return;
    }
    const mins = parseInt(durationMinutes, 10);
    if (Number.isNaN(mins) || mins <= 0 || mins > 600) {
      setFormError('Duration must be between 5 and 600 minutes.');
      return;
    }

    if (editingTaskId) {
      const existing = tasks.find((t) => t.id === editingTaskId);
      if (existing) {
        onUpdateTask({
          ...existing,
          title: trimmedTitle,
          description: description.trim(),
          classNum: taskClass,
          subjectId: taskSubjectId,
          chapterId: taskChapterId || undefined,
          dueDate,
          dueTime: dueTime || undefined,
          reminderEnabled,
          durationMinutes: mins,
          priority,
        });
      }
      setEditingTaskId(null);
    } else {
      const newTask: StudyTask = {
        id: `task-${Date.now()}`,
        title: trimmedTitle,
        description: description.trim(),
        classNum: taskClass,
        subjectId: taskSubjectId,
        chapterId: taskChapterId || undefined,
        dueDate,
        dueTime: dueTime || undefined,
        reminderEnabled,
        durationMinutes: mins,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      onAddTask(newTask);
    }

    setTitle('');
    setDescription('');
  };

  const filteredTasks = useMemo(() => {
    const nextWeekDate = new Date();
    nextWeekDate.setDate(nextWeekDate.getDate() + 7);
    const nextWeekStr = nextWeekDate.toISOString().slice(0, 10);

    return tasks
      .filter((t) => {
        if (filterTab === 'pending') return !t.completed;
        if (filterTab === 'completed') return t.completed;
        if (filterTab === 'overdue') return !t.completed && t.dueDate < todayStr;
        if (filterTab === 'today') return t.dueDate === todayStr;
        if (filterTab === 'week')
          return t.dueDate >= todayStr && t.dueDate <= nextWeekStr;
        return true;
      })
      .sort((a, b) => {
        const cmpDate = a.dueDate.localeCompare(b.dueDate);
        if (cmpDate !== 0) return cmpDate;
        return (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59');
      });
  }, [tasks, filterTab, todayStr]);

  const completedMinutesToday = useMemo(() => {
    return tasks
      .filter((t) => t.completed && t.dueDate === todayStr)
      .reduce((acc, t) => acc + t.durationMinutes, 0);
  }, [tasks, todayStr]);

  const daysUntilExam = useMemo(() => {
    if (!examDate) return null;
    const diffMs =
      new Date(examDate + 'T00:00:00').getTime() -
      new Date(todayStr + 'T00:00:00').getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }, [examDate, todayStr]);

  return (
    <div className="w-full space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Study Planner &amp; Web Notification Reminders
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Schedule daily and weekly study sessions with exact reminder times, receive free browser alerts via the Web Notifications API when a study session is due, and track completed revision hours.
        </p>
      </div>

      {/* Browser Web Notifications API Control Bar */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 mb-6 shadow-xs ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/50 border-indigo-200/80'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Free Browser Study Session Alerts (Web Notifications API)
                </h2>
                <span
                  className={`text-[11px] font-mono-tabular font-bold px-2 py-0.5 rounded-lg border ${
                    notifPermission === 'granted'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  Permission: {notifPermission.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                Automatically checks your scheduled study tasks every 20 seconds and alerts you via browser notification + in-app alert banner when a study session’s due date and time arrive.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {notifPermission !== 'granted' && (
              <button
                type="button"
                onClick={handleRequestNotificationPermission}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-xs min-h-[40px] cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                Enable Browser Notifications
              </button>
            )}
            <button
              type="button"
              onClick={handleSendTestAlert}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all min-h-[40px] cursor-pointer ${
                darkMode
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 shadow-xs'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              Test Study Session Notification
            </button>
          </div>
        </div>

        {notifFeedback && (
          <div className="mt-3 pt-3 border-t border-indigo-200/60 dark:border-slate-800 text-xs font-medium text-indigo-800 dark:text-indigo-300 flex items-center justify-between gap-2">
            <span>{notifFeedback}</span>
            <button
              type="button"
              onClick={() => setNotifFeedback(null)}
              className="underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Top Summary Strip: Daily Goal & Exam Countdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Today’s Study Goal ({todayStr})
            </h2>
            <div className="flex items-center gap-1.5 text-xs font-medium">
              <label htmlFor="daily-goal-input">Target (mins):</label>
              <input
                id="daily-goal-input"
                type="number"
                min={15}
                max={480}
                step={15}
                value={dailyGoalMinutes}
                onChange={(e) =>
                  onUpdateDailyGoal(Math.max(15, Number(e.target.value) || 60))
                }
                className={`w-16 px-2.5 py-1.5 rounded-lg border font-mono-tabular text-right text-xs ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular mb-3 text-slate-900 dark:text-white">
            {completedMinutesToday} / {dailyGoalMinutes} mins
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all rounded-full"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((completedMinutesToday / dailyGoalMinutes) * 100)
                )}%`,
              }}
            />
          </div>
        </div>

        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs ${
            darkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Target Exam Countdown
            </h2>
            <input
              type="date"
              aria-label="Target exam date"
              value={examDate}
              onChange={(e) => onUpdateExamDate(e.target.value)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono-tabular ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
            {daysUntilExam === null
              ? 'Set your next exam date above'
              : daysUntilExam > 0
              ? `${daysUntilExam} day(s) remaining`
              : daysUntilExam === 0
              ? 'Exam is Today! Best wishes!'
              : `Exam date passed (${Math.abs(daysUntilExam)} days ago)`}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Plan high-priority chapter revisions ahead of your school or board assessment.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Add / Edit Task Form */}
        <div className="lg:col-span-5">
          <div
            className={`rounded-xl border p-5 ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                {editingTaskId ? 'Edit Study Task' : 'Schedule New Study Task'}
              </h2>
              {editingTaskId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs text-slate-500 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            {formError && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600">
                {formError}
              </div>
            )}
            <form onSubmit={handleCreateOrUpdateTask} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Revise Chapter 5 Prime Time divisibility rules"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Notes / Description (optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Solve worked examples and attempt a 15-question dynamic quiz"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Class
                  </label>
                  <select
                    value={taskClass}
                    onChange={(e) => {
                      const nextClass = Number(e.target.value) as ClassNumber;
                      setTaskClass(nextClass);
                      onSelectClass?.(nextClass);
                    }}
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
                  <label className="block text-xs font-semibold mb-1">
                    Subject
                  </label>
                  <select
                    value={taskSubjectId}
                    onChange={(e) => {
                      setTaskSubjectId(e.target.value);
                      setTaskChapterId('');
                    }}
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    {availableSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Linked Chapter (optional)
                </label>
                <select
                  value={taskChapterId}
                  onChange={(e) => setTaskChapterId(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  <option value="">General Subject Study</option>
                  {availableChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      Ch {c.chapterNumber}: {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs font-mono-tabular ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold">
                      Alert Time
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        const hh = String(now.getHours()).padStart(2, '0');
                        const mm = String(now.getMinutes()).padStart(2, '0');
                        setDueDate(todayStr);
                        setDueTime(`${hh}:${mm}`);
                      }}
                      className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      Set Now
                    </button>
                  </div>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    aria-label="Study session alert time"
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs font-mono-tabular ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs font-mono-tabular ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as 'Low' | 'Medium' | 'High')
                    }
                    className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>
                  Send browser notification when this study session is due
                </span>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white shadow-sm min-h-[44px] transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {editingTaskId ? 'Save Task Changes' : 'Add Task to Study Planner'}
              </button>
            </form>
          </div>
        </div>

        {/* Task List */}
        <div className="lg:col-span-7">
          <div
            className={`rounded-2xl border p-5 sm:p-6 shadow-xs ${
              darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200/90'
            }`}
          >
            {/* Segmented Filter Controls */}
            <div className="flex flex-wrap gap-1.5 mb-5 pb-4 border-b border-slate-200 dark:border-slate-800">
              {(
                [
                  { id: 'all', label: `All (${tasks.length})` },
                  {
                    id: 'pending',
                    label: `Pending (${tasks.filter((t) => !t.completed).length})`,
                  },
                  {
                    id: 'today',
                    label: `Due Today (${
                      tasks.filter((t) => t.dueDate === todayStr).length
                    })`,
                  },
                  { id: 'week', label: 'Next 7 Days' },
                  {
                    id: 'overdue',
                    label: `Overdue (${
                      tasks.filter((t) => !t.completed && t.dueDate < todayStr)
                        .length
                    })`,
                  },
                  {
                    id: 'completed',
                    label: `Completed (${
                      tasks.filter((t) => t.completed).length
                    })`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 min-h-[36px] ${
                    filterTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No study tasks in this view. Use the form on the left to schedule your chapter reading, revision, or practice tests.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((t) => {
                  const isOverdue = !t.completed && t.dueDate < todayStr;
                  const subjName =
                    subjects.find((s) => s.id === t.subjectId)?.name ||
                    t.subjectId;
                  return (
                    <div
                      key={t.id}
                      className={`rounded-xl border p-4 flex items-start justify-between gap-3 transition-colors ${
                        t.completed
                          ? darkMode
                            ? 'bg-slate-900/40 border-slate-800/60 opacity-75'
                            : 'bg-slate-50/70 border-slate-200/70 opacity-75'
                          : darkMode
                          ? 'bg-slate-800/50 border-slate-700'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleTask(t.id)}
                          aria-label={
                            t.completed
                              ? `Mark "${t.title}" as pending`
                              : `Mark "${t.title}" as completed`
                          }
                          className="mt-0.5 text-teal-600 hover:text-teal-700 shrink-0"
                        >
                          {t.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                            <span>Class {t.classNum}</span>
                            <span aria-hidden="true">·</span>
                            <span>{subjName}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                t.priority === 'High'
                                  ? 'font-bold text-rose-600 dark:text-rose-400'
                                  : t.priority === 'Medium'
                                  ? 'font-semibold text-amber-600 dark:text-amber-400'
                                  : ''
                              }
                            >
                              {t.priority} Priority
                            </span>
                            {isOverdue && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                                  <AlertTriangle className="w-3 h-3" />
                                  Overdue
                                </span>
                              </>
                            )}
                          </div>
                          <h3
                            className={`font-bold text-sm sm:text-base ${
                              t.completed ? 'line-through text-slate-400' : ''
                            }`}
                          >
                            {t.title}
                          </h3>
                          {t.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                              {t.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono-tabular text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              Due: {t.dueDate}
                              {t.dueTime ? ` at ${t.dueTime}` : ''}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {t.durationMinutes} mins
                            </span>
                            {t.reminderEnabled !== false && (
                              <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                                <Bell className="w-3 h-3" />
                                Alert Active
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(t)}
                          aria-label={`Edit task "${t.title}"`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-500/10"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(t.id)}
                          aria-label={`Delete task "${t.title}"`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
