import React, { useEffect, useState } from 'react';
import { Download, Wifi, WifiOff, Smartphone, X } from 'lucide-react';
import { ActiveRoute } from '../types/study';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

interface PWAInstallButtonProps {
  darkMode?: boolean;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  darkMode = false,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
          compact
            ? 'px-2.5 py-1.5 text-xs bg-teal-600 text-white hover:bg-teal-700'
            : 'px-3.5 py-2 text-xs sm:text-sm bg-teal-700 text-white hover:bg-teal-800 shadow-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-xl border font-semibold transition-all cursor-pointer ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
          } ${
            darkMode
              ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Install SmartStudy Hub on iOS"
          >
            <div
              className={`w-full max-w-sm rounded-2xl border p-5 shadow-xl space-y-3 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Install on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close iOS Install Guide"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                1. Tap the <strong>Share</strong> icon in your Safari toolbar.
                <br />
                2. Scroll down and select <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

interface OfflineConnectivityBannerProps {
  isOnline: boolean;
  savedCount: number;
  pendingSyncCount: number;
  activeRoute: ActiveRoute;
  onOpenOfflineLibrary: () => void;
  darkMode: boolean;
}

export const OfflineConnectivityBanner: React.FC<
  OfflineConnectivityBannerProps
> = ({
  isOnline,
  savedCount,
  pendingSyncCount,
  activeRoute,
  onOpenOfflineLibrary,
  darkMode,
}) => {
  if (isOnline && pendingSyncCount === 0) return null;

  return (
    <div
      role="status"
      className={`no-print mb-4 rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
        !isOnline
          ? darkMode
            ? 'bg-amber-950/60 border-amber-700/70 text-amber-200'
            : 'bg-amber-50 border-amber-300 text-amber-900'
          : darkMode
          ? 'bg-teal-950/60 border-teal-700/70 text-teal-200'
          : 'bg-teal-50 border-teal-300 text-teal-900'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {!isOnline ? (
          <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        ) : (
          <Wifi className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
        )}
        <div>
          {!isOnline ? (
            <span>
              <strong>Offline Mode Active:</strong> Live AI services are paused
              until your internet connection returns. You have{' '}
              <strong>{savedCount} saved study item(s)</strong> ready for
              offline study.
            </span>
          ) : (
            <span>
              <strong>Back Online:</strong> Syncing {pendingSyncCount} offline
              study activity record(s) with your account...
            </span>
          )}
        </div>
      </div>

      {activeRoute !== 'offline' && (
        <button
          type="button"
          onClick={onOpenOfflineLibrary}
          className="px-3 py-1.5 rounded-xl font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer"
        >
          Open Offline Library ({savedCount})
        </button>
      )}
    </div>
  );
};
