"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_VERSION,
  COOKIE_SETTINGS_EVENT,
  parseCookieConsent,
  type CookieConsent,
} from "@/lib/cookie-consent";
import { getLocaleFromPathname, localizePath } from "@/lib/i18n";

const content = {
  ru: {
    title: "Конфиденциальность",
    text: "Разрешить аналитику посещений?",
    privacyPolicy: "Политика конфиденциальности",
    necessary: "Не разрешать",
    analytics: "Разрешить",
  },
  en: {
    title: "Privacy",
    text: "Allow website analytics?",
    privacyPolicy: "Privacy policy",
    necessary: "Decline",
    analytics: "Allow",
  },
} as const;

export default function CookieNotice() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const copy = content[locale];
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const showIfRequired = () => {
      try {
        setIsVisible(!parseCookieConsent(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)));
      } catch {
        setIsVisible(true);
      }
    };
    const openSettings = () => setIsVisible(true);

    const visibilityTimer = window.setTimeout(showIfRequired, 0);
    window.addEventListener(COOKIE_SETTINGS_EVENT, openSettings);

    return () => {
      window.clearTimeout(visibilityTimer);
      window.removeEventListener(COOKIE_SETTINGS_EVENT, openSettings);
    };
  }, []);

  const saveConsent = (analytics: boolean) => {
    let previousConsent: CookieConsent | null = null;
    try {
      previousConsent = parseCookieConsent(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
    } catch {
      // Storage may be unavailable.
    }
    const consent: CookieConsent = {
      version: COOKIE_CONSENT_VERSION,
      necessary: true,
      analytics,
      updatedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(consent));
      window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: consent }));
    } catch {
      // The choice still applies to the current page view when storage is unavailable.
    }

    setIsVisible(false);

    if (previousConsent?.analytics === true && !analytics) {
      window.location.reload();
    }
  };

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] p-3">
      <Card
        as="div"
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-settings-title"
        className="pointer-events-auto mr-auto w-full max-w-[360px] rounded-md border-white/15 !bg-[#08111d] p-3 shadow-[0_8px_24px_rgba(0,0,0,.45)]"
      >
        <div>
            <h2 id="cookie-settings-title" className="text-sm font-bold text-white">{copy.title}</h2>
            <p className="mt-1 text-xs leading-5 text-slate-200">
              {copy.text}{" "}
              <Link
                className="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-pfa-accent"
                href={localizePath("/privacy", locale)}
              >
                {copy.privacyPolicy}
              </Link>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => saveConsent(true)}
                className="min-h-9 rounded-sm bg-[#00b846] px-4 text-xs font-bold text-white hover:bg-[#008f37]"
              >
                {copy.analytics}
              </button>
              <button
                type="button"
                className="min-h-9 px-2 text-xs font-semibold text-slate-200 hover:text-white"
                onClick={() => saveConsent(false)}
              >
                {copy.necessary}
              </button>
            </div>
        </div>
      </Card>
    </div>
  );
}
