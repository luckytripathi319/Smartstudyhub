import React, { useState, useRef, useEffect } from 'react';
import {
  ChapterData,
  ChatMessageItem,
  ClassNumber,
  DailyUsageState,
  GeminiModelTier,
  SubjectInfo,
  TutorPersonaRole,
  UserStudyContextSummary,
} from '../types/study';
import { CLASS_LIST } from '../data/curriculumData';
import {
  DEFAULT_DAILY_USAGE_LIMITS,
  PLANNED_PREMIUM_DAILY_USAGE_LIMITS,
  evaluateDailyQuota,
} from '../utils/aiStudyEngine';
import { auth, getSafeIdToken } from '../firebase';
import { MarkdownMessage } from './MarkdownMessage';
import { QuotaIndicator } from './QuotaIndicator';
import {
  Send,
  Trash2,
  Sparkles,
  Zap,
  UserCheck,
  Settings,
  Square,
  RotateCcw,
  AlertCircle,
  HelpCircle,
  Clock,
} from 'lucide-react';

interface GeminiChatbotViewProps {
  selectedClass: ClassNumber;
  onSelectClass: (cls: ClassNumber) => void;
  selectedSubjectId: string;
  onSelectSubjectId: (subId: string) => void;
  subjects: SubjectInfo[];
  chapters: ChapterData[];
  messages: ChatMessageItem[];
  onAppendMessage: (msg: ChatMessageItem) => void;
  onUpdateLastModelMessage: (text: string, modelUsed?: string) => void;
  onClearMessages: () => void;
  userContext: UserStudyContextSummary;
  userId?: string;
  authToken?: string;
  usageState?: DailyUsageState;
  onUpdateUsageState?: (next: DailyUsageState) => void;
  onOpenProfile: () => void;
  onNavigateRoute?: (route: string) => void;
  darkMode: boolean;
  cookieConsent?: 'accepted' | 'declined' | null;
  isPremium?: boolean;
  onWatchAdReward?: () => void;
}

const TUTOR_ROLES: {
  id: TutorPersonaRole;
  label: string;
  desc: string;
}[] = [
  {
    id: 'general_ai',
    label: 'Universal AI Assistant (Direct, Friendly & Conversational)',
    desc: 'Answers questions directly across all subjects, higher classes, coding, and general knowledge (English / Hindi / Hinglish)',
  },
  {
    id: 'clean_notes',
    label: 'Clean Notes & Formula Architect',
    desc: 'Breaks any concept into structured bullet notes, formulas, and worked examples',
  },
  {
    id: 'math_solver',
    label: 'Step-by-Step STEM & Problem Solver',
    desc: 'Solves numerical problems with Given Data → Formula → Step-by-Step Substitution → Boxed Answer',
  },
  {
    id: 'exam_examiner',
    label: 'Academic & Board Exam Mentor',
    desc: 'Provides exam-oriented points, step-wise marking breakdowns, and common pitfalls to avoid',
  },
  {
    id: 'socratic_coach',
    label: 'Socratic Active-Recall Coach',
    desc: 'Explains concepts clearly and follows up with a thoughtful question to test understanding',
  },
];

const FREE_MODELS: {
  id: GeminiModelTier;
  title: string;
  badge: string;
  desc: string;
}[] = [
  {
    id: 'gemini-3.8-flash',
    title: 'Gemini 3.8 Flash',
    badge: '100% Free · Recommended',
    desc: 'Fast, deep academic explanations for STEM, board exams, and multi-step questions',
  },
  {
    id: 'gemini-3.1-flash-lite',
    title: 'Gemini 3.1 Flash Lite',
    badge: '100% Free · Ultra-Fast',
    desc: 'Ultra-fast streaming responses with highest free-tier availability for definitions and rapid questions',
  },
  {
    id: 'gemini-3-flash-preview',
    title: 'Gemini Flash Latest',
    badge: '100% Free · Balanced',
    desc: 'Balanced reasoning and speed for explanations and problem solving',
  },
];

export const GeminiChatbotView: React.FC<GeminiChatbotViewProps> = ({
  selectedClass,
  onSelectClass,
  selectedSubjectId,
  onSelectSubjectId,
  subjects,
  chapters,
  messages,
  onAppendMessage,
  onUpdateLastModelMessage,
  onClearMessages,
  userContext,
  userId,
  authToken,
  usageState,
  onUpdateUsageState,
  onOpenProfile,
  onNavigateRoute,
  darkMode,
  cookieConsent,
  isPremium = false,
  onWatchAdReward,
}) => {
  const [inputPrompt, setInputPrompt] = useState('');
  const [modelTier, setModelTier] = useState<GeminiModelTier>('gemini-3.8-flash');
  const [tutorRole, setTutorRole] = useState<TutorPersonaRole>('general_ai');
  const [selectedChapterTitle, setSelectedChapterTitle] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [hasApiKeyConfigured, setHasApiKeyConfigured] = useState<boolean | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const activeLimits = isPremium
    ? PLANNED_PREMIUM_DAILY_USAGE_LIMITS
    : DEFAULT_DAILY_USAGE_LIMITS;
  const chatQuota = usageState
    ? evaluateDailyQuota(usageState, activeLimits, 'chat')
    : null;

  const availableSubjects = subjects.filter((s) =>
    s.classes.includes(selectedClass)
  );
  const activeSubject =
    availableSubjects.find((s) => s.id === selectedSubjectId) ||
    availableSubjects[0];

  const subjectChapters = chapters.filter(
    (c) => c.classNum === selectedClass && c.subjectId === activeSubject?.id
  );

  // Check server status on mount
  useEffect(() => {
    fetch('/api/system-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.hasLiveGeminiKey === 'boolean') {
          setHasApiKeyConfigured(data.hasLiveGeminiKey);
        }
      })
      .catch(() => {
        // Keep null on transient network error rather than falsely claiming key is missing
      });
  }, []);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleSendMessage = async (e?: React.FormEvent, presetPrompt?: string) => {
    if (e) e.preventDefault();
    const textToSend = (presetPrompt ?? inputPrompt).trim();
    if (!textToSend || isStreaming) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    if (chatQuota && !chatQuota.allowed) {
      setErrorMsg(
        chatQuota.reason ||
          'You have reached your daily Free-tier AI Tutor message limit (20 messages/day). Your quota resets at 00:00 UTC. Premium (₹99/month) is Coming Soon.'
      );
      return;
    }

    if (!presetPrompt) setInputPrompt('');

    // Append user message
    const userMsg: ChatMessageItem = {
      id: `chat-u-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toISOString(),
      modelUsed: modelTier,
      tutorRole,
    };
    onAppendMessage(userMsg);

    // Initialize bot placeholder message for streaming
    const botMsgId = `chat-m-${Date.now()}`;
    const botMsg: ChatMessageItem = {
      id: botMsgId,
      role: 'model',
      text: '',
      timestamp: new Date().toISOString(),
      modelUsed: `${modelTier} (Free Gemini API)`,
      tutorRole,
    };
    onAppendMessage(botMsg);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let accumulatedText = '';
    let finalModelUsed = modelTier;

    try {
      let resolvedToken =
        authToken ||
        (auth.currentUser
          ? await getSafeIdToken(auth.currentUser, false).catch(() => '')
          : '');

      const sendChatStreamRequest = (tokenToUse?: string | null) =>
        fetch('/api/gemini/chat-stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(tokenToUse ? { Authorization: `Bearer ${tokenToUse}` } : {}),
          },
          signal: controller.signal,
          body: JSON.stringify({
            message: textToSend,
            history: messages.slice(-12),
            modelTier,
            tutorRole,
            classNum: selectedClass,
            subjectName: activeSubject?.name || 'Science',
            chapterTitle: selectedChapterTitle,
            userContext,
            userId,
          }),
        });

      let response = await sendChatStreamRequest(resolvedToken);
      if (response.status === 401 && auth.currentUser) {
        const freshFbToken = await getSafeIdToken(auth.currentUser, true).catch(
          () => ''
        );
        if (freshFbToken && freshFbToken !== resolvedToken) {
          resolvedToken = freshFbToken;
          response = await sendChatStreamRequest(resolvedToken);
        }
      }

      if (!response.ok) {
        let errJson: any = null;
        try {
          errJson = await response.json();
        } catch {
          // ignore
        }
        if (errJson?.usage && onUpdateUsageState) {
          onUpdateUsageState(errJson.usage);
        }
        throw new Error(
          errJson?.error || `Request failed with status ${response.status}`
        );
      }

      if (!response.body) {
        throw new Error('No readable response stream received.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.replace(/^data:\s*/, '');
          if (!jsonStr) continue;

          try {
            const data = JSON.parse(jsonStr);
            if (data.error) {
              throw new Error(data.error);
            }
            if (data.chunk) {
              accumulatedText += data.chunk;
              setHasApiKeyConfigured(true);
              onUpdateLastModelMessage(accumulatedText, finalModelUsed);
            }
            if (data.done) {
              setHasApiKeyConfigured(true);
              if (data.modelUsed) finalModelUsed = data.modelUsed;
              if (data.usage && onUpdateUsageState) {
                onUpdateUsageState(data.usage);
              }
              onUpdateLastModelMessage(accumulatedText, `${finalModelUsed} (Free Gemini API)`);
            }
          } catch (pe: any) {
            if (pe.message && !pe.message.includes('JSON')) {
              throw pe;
            }
          }
        }
      }

      // If stream ended with no text at all
      if (!accumulatedText.trim()) {
        throw new Error('Received empty response from Gemini API.');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        // User voluntarily stopped generation
        if (!accumulatedText) {
          onUpdateLastModelMessage('(Generation stopped by user)');
        }
      } else {
        const errorText = err.message || 'Failed to communicate with AI Tutor.';
        setErrorMsg(errorText);
        setLastFailedPrompt(textToSend);
        if (!accumulatedText) {
          onUpdateLastModelMessage(`Notice: ${errorText}`);
        }
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleRetry = () => {
    if (lastFailedPrompt) {
      handleSendMessage(undefined, lastFailedPrompt);
    }
  };

  return (
    <div className="space-y-6">
      <QuotaIndicator
        featureName="AI Tutor Messages"
        used={usageState?.chatUsed || 0}
        max={activeLimits.chatLimitPerDay}
        isPremium={isPremium}
        onOpenPricing={() => onNavigateRoute?.('pricing')}
        onWatchAdReward={onWatchAdReward}
        rewardedAdWatchCountToday={usageState?.rewardedAdWatchCountToday || 0}
        darkMode={darkMode}
      />
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>100% Free AI Study Tutor · Google Gemini Powered</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            AI Study Tutor &amp; Knowledge Assistant
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Ask any question across any topic, class, or competitive exam. Responds directly and naturally in English, Hindi, or Hinglish with genuine streaming.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {chatQuota && usageState && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {isPremium ? 'Premium Plan Chat Quota' : 'Free Plan Chat Quota'}:{' '}
                <strong>{chatQuota.chatRemaining} / {chatQuota.chatMax}</strong> left today
              </span>
            </div>
          )}
          {onNavigateRoute && (
            <button
              type="button"
              onClick={() => onNavigateRoute('pricing')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600/25 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Plans &amp; Quota
            </button>
          )}
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-teal-600/50 text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Profile &amp; Memory
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearMessages}
              disabled={isStreaming}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>
      </header>

      {/* Configuration warning banner if GEMINI_API_KEY is missing on server */}
      {hasApiKeyConfigured === false && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <div className="font-bold">Gemini API Key Required on Server</div>
            <p>
              The environment variable <code>GEMINI_API_KEY</code> is not set in the server environment. Please configure your free Gemini API key in your AI Studio Project Secrets to enable AI streaming chat responses.
            </p>
          </div>
        </div>
      )}

      {/* Student Profile Memory Banner */}
      <section
        aria-label="Student Profile Memory Connected to AI"
        className={`rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs ${
          darkMode
            ? 'bg-slate-900/90 border-slate-800'
            : 'bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/50 border-indigo-200/60'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <div className="font-bold text-slate-900 dark:text-white text-sm">
              AI Connected to {userContext.fullName} (Class {userContext.preferredClass} · {userContext.preferredStream || 'All Streams'})
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              Goal: <strong>{userContext.targetExam || 'Academic Mastery'}</strong> · Completed Chapters:{' '}
              <strong className="font-mono-tabular">{userContext.completedChapters.length}</strong> · Topics Read:{' '}
              <strong className="font-mono-tabular">{userContext.readTopicsCount}</strong>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            handleSendMessage(
              undefined,
              'What do you know about my profile, my class, and what I have studied so far?'
            )
          }
          disabled={isStreaming}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 whitespace-nowrap cursor-pointer shadow-xs min-h-[40px] transition-all"
        >
          Ask AI About My Progress
        </button>
      </section>

      {/* Configuration Section: Free Gemini Model Selection + Persona Role */}
      <section
        aria-label="Chatbot Model and Role Configuration"
        className={`rounded-2xl border p-5 sm:p-6 space-y-4 shadow-xs ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200/90'
        }`}
      >
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Select Free Gemini Model
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {FREE_MODELS.map((m) => {
              const active = modelTier === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModelTier(m.id)}
                  className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/80 dark:border-indigo-400 dark:bg-indigo-950/40 shadow-xs ring-1 ring-indigo-500/20'
                      : darkMode
                      ? 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      {m.badge}
                    </span>
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {m.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {m.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Persona Role + Context Scope */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div>
            <label
              htmlFor="chat-tutor-role"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Explanation Style
            </label>
            <select
              id="chat-tutor-role"
              value={tutorRole}
              onChange={(e) => setTutorRole(e.target.value as TutorPersonaRole)}
              className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium min-h-[42px] focus:ring-2 focus:ring-indigo-500/20 ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              {TUTOR_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="chat-class-select"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Class Context (Can Ask Any Level)
            </label>
            <select
              id="chat-class-select"
              value={selectedClass}
              onChange={(e) =>
                onSelectClass(Number(e.target.value) as ClassNumber)
              }
              className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium min-h-[42px] focus:ring-2 focus:ring-indigo-500/20 ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              {CLASS_LIST.map((cls) => (
                <option key={cls} value={cls}>
                  Class {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="chat-subject-select"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Subject Context
            </label>
            <select
              id="chat-subject-select"
              value={activeSubject?.id || ''}
              onChange={(e) => onSelectSubjectId(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium min-h-[42px] focus:ring-2 focus:ring-indigo-500/20 ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              {availableSubjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="chat-chapter-select"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Chapter Context (Optional)
            </label>
            <select
              id="chat-chapter-select"
              value={selectedChapterTitle}
              onChange={(e) => setSelectedChapterTitle(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium min-h-[42px] focus:ring-2 focus:ring-indigo-500/20 ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="">Any Topic (School, Higher Class, Engineering)</option>
              {subjectChapters.map((ch) => (
                <option key={ch.id} value={ch.title}>
                  Ch {ch.chapterNumber}: {ch.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main Chat Workspace */}
      <section
        aria-label="Multi-Turn Study Conversation"
        className={`rounded-2xl border flex flex-col h-[600px] shadow-sm ${
          darkMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200/90'
        }`}
      >
        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold mb-1">
                Ask Anything — Your Free AI Study Tutor
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mb-4">
                Ask about any chapter concept, solve numericals step by step, or ask in Hindi / Hinglish. Responses stream live using Google Gemini.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  'What are the fundamental laws of electrical networks (KCL and KVL)?',
                  'Explain the 2026-27 Class 9 Science chapter on Cell: The Building Block of Life.',
                  'Solve this math problem: 3x + 12 = 45 step by step.',
                  'What have I studied so far in my account?',
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(undefined, sample)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      darkMode
                        ? 'border-slate-800 bg-slate-800/80 text-slate-200 hover:border-indigo-500'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-500 hover:bg-indigo-50/40'
                    }`}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white'
                      : darkMode
                      ? 'bg-slate-800/90 border border-slate-700 text-slate-100'
                      : 'bg-slate-50/90 border border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-[11px] opacity-75 mb-1.5">
                    <span className="font-semibold">
                      {msg.role === 'user'
                        ? userContext.fullName
                        : `SmartStudy AI · ${msg.modelUsed || modelTier}`}
                    </span>
                  </div>
                  {msg.role === 'user' ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  ) : (
                    <div>
                      {msg.text ? (
                        <MarkdownMessage content={msg.text} darkMode={darkMode} />
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
                          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
                          <span>Thinking and preparing response...</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isStreaming && (
            <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
              <span>Streaming answer live...</span>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Error and Retry Banner */}
        {errorMsg && (
          <div className="mx-4 mb-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            {lastFailedPrompt && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            )}
          </div>
        )}

        {/* Message Input Form with Send and Stop controls */}
        <form
          onSubmit={(e) => handleSendMessage(e)}
          className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            disabled={isStreaming}
            placeholder="Ask a question in English, Hindi, or Hinglish (e.g., Explain Newton's laws or solve 2x + 4 = 10)..."
            aria-label="Chat message prompt"
            className={`flex-1 px-4 py-2.5 rounded-xl border text-sm min-h-[44px] focus:ring-2 focus:ring-indigo-500/20 ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100 disabled:opacity-50'
                : 'bg-slate-50 border-slate-300 text-slate-900 disabled:opacity-50'
            }`}
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={handleStopStreaming}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
            >
              <Square className="w-4 h-4 fill-white" />
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!inputPrompt.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white disabled:opacity-40 transition-all whitespace-nowrap shrink-0 min-h-[44px] shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          )}
        </form>
      </section>
    </div>
  );
};
