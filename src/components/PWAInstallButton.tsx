import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types/news';

interface PWAInstallButtonProps {
  lang: Language;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <p className="text-xs text-[#5C5850] dark:text-[#A8A39A]">
        {lang === 'hi'
          ? 'NEWS BUDDY AI आपके डिवाइस पर पहले से इंस्टॉल है।'
          : 'NEWS BUDDY AI is installed as a standalone app on this device.'}
      </p>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:bg-[#3B82F6] dark:text-[#0B1120] dark:hover:bg-[#60A5FA]"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        {lang === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install App'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border editorial-rule px-4 py-2 text-sm font-medium text-[#181715] transition-colors hover:bg-[#F1EDE4] dark:text-[#F3F1EC] dark:hover:bg-[#23221F]"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          {lang === 'hi' ? 'iPhone / iPad पर इंस्टॉल करें' : 'Install on iOS'}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="liquid-glass w-full max-w-sm rounded-[24px] p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-serif text-lg font-semibold text-[#111113] dark:text-[#F5F5F7]">
                  {lang === 'hi' ? 'iPhone / iPad पर जोड़ें' : 'Add to Home Screen'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#63636A] hover:bg-black/5 dark:text-[#9A9AA2] dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[#3A3A40] dark:text-[#D1D1D6]">
                <li>
                  {lang === 'hi'
                    ? '1. Safari टूलबार में Share बटन दबाएँ।'
                    : '1. Tap the Share button in the Safari toolbar.'}
                </li>
                <li>
                  {lang === 'hi'
                    ? '2. नीचे स्क्रॉल करें और "Add to Home Screen" चुनें।'
                    : '2. Scroll down and tap "Add to Home Screen".'}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-full bg-[#111113] text-sm font-semibold text-white hover:opacity-90 dark:bg-[#F5F5F7] dark:text-[#111113]"
              >
                {lang === 'hi' ? 'ठीक है' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <p className="text-xs leading-relaxed text-[#5C5850] dark:text-[#A8A39A]">
      {lang === 'hi'
        ? 'अपने ब्राउज़र मेनू से "Install app" या "Add to Home Screen" चुनकर NEWS BUDDY AI को ऐप के रूप में उपयोग करें।'
        : 'Use your browser’s "Install app" or "Add to Home Screen" menu option to install NEWS BUDDY AI for offline reading.'}
    </p>
  );
}
