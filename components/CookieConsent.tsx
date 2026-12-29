import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 's4f.analytics-consent';
const GTM_ID = 'GTM-KVVQFHFQ';

type ConsentChoice = 'granted' | 'denied';

const getStoredConsent = (): ConsentChoice | null => {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
};

const removeAnalyticsCookies = () => {
    document.cookie.split(';').forEach((cookie) => {
        const name = cookie.split('=')[0].trim();
        if (name === '_ga' || name.startsWith('_ga_')) {
            document.cookie = `${name}=; Max-Age=0; path=/`;
        }
    });
};

const loadGoogleTagManager = () => {
    if (document.querySelector(`script[data-s4f-gtm="${GTM_ID}"]`)) {
        return;
    }

    const dataLayer = ((window as Window & { dataLayer?: unknown[] }).dataLayer ??= []);
    dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    script.dataset.s4fGtm = GTM_ID;
    document.head.appendChild(script);
};

export const CookieConsent: React.FC = () => {
    const [choice, setChoice] = useState<ConsentChoice | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const [analyticsSelected, setAnalyticsSelected] = useState(false);

    useEffect(() => {
        const storedConsent = getStoredConsent();
        setChoice(storedConsent);
        setAnalyticsSelected(storedConsent === 'granted');
        if (storedConsent === 'granted') {
            loadGoogleTagManager();
        }

        const openSettings = () => {
            setShowSettings(true);
            setChoice(getStoredConsent());
            setAnalyticsSelected(getStoredConsent() === 'granted');
        };
        window.addEventListener('s4f:open-cookie-settings', openSettings);
        return () => window.removeEventListener('s4f:open-cookie-settings', openSettings);
    }, []);

    const saveChoice = (nextChoice: ConsentChoice) => {
        window.localStorage.setItem(CONSENT_KEY, nextChoice);
        setChoice(nextChoice);
        setShowSettings(false);

        if (nextChoice === 'granted') {
            loadGoogleTagManager();
        } else {
            removeAnalyticsCookies();
            if (choice === 'granted') {
                window.location.reload();
            }
        }
    };

    if (choice !== null && !showSettings) {
        return null;
    }

    return (
        <aside
            role="dialog"
            aria-labelledby="cookie-consent-title"
            aria-describedby="cookie-consent-description"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-white/15 bg-[#111417] p-5 shadow-2xl sm:p-6"
        >
            <div className="mx-auto flex max-w-5xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-3xl text-sm leading-relaxed text-gray-300">
                    <h2 id="cookie-consent-title" className="mb-2 text-base font-bold text-white">
                        Cookies und ähnliche Technologien
                    </h2>
                    <p id="cookie-consent-description">
                        Wir verwenden Google Tag Manager und Google Analytics zur Reichweitenmessung.
                        Diese Dienste werden nur mit deiner Einwilligung geladen und können dabei Daten an Google
                        übermitteln. Technisch notwendige Funktionen laufen auch ohne Einwilligung.
                    </p>
                    {showSettings && (
                        <label className="mt-4 flex items-start gap-3 rounded-lg border border-white/15 bg-black/20 p-3">
                            <input
                                type="checkbox"
                                checked={analyticsSelected}
                                onChange={(event) => setAnalyticsSelected(event.target.checked)}
                                className="mt-1 h-4 w-4 accent-electric-blue"
                            />
                            <span>
                                <strong className="block text-white">Reichweitenmessung</strong>
                                <span className="text-xs text-gray-400">
                                    Google Tag Manager und Google Analytics zur Auswertung von Seitenaufrufen und Nutzung.
                                </span>
                            </span>
                        </label>
                    )}
                    <Link to="/datenschutz" className="mt-2 inline-block text-electric-blue underline">
                        Mehr Informationen in der Datenschutzerklärung
                    </Link>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                    {showSettings ? (
                        <>
                            <button
                                type="button"
                                onClick={() => saveChoice('denied')}
                                className="rounded-lg border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                            >
                                Nur notwendige
                            </button>
                            <button
                                type="button"
                                onClick={() => saveChoice(analyticsSelected ? 'granted' : 'denied')}
                                className="rounded-lg bg-electric-blue px-4 py-2.5 text-sm font-semibold text-black hover:brightness-110"
                            >
                                Auswahl speichern
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => saveChoice('denied')}
                                className="rounded-lg border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                            >
                                Ablehnen
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowSettings(true)}
                                className="rounded-lg border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                            >
                                Einstellungen
                            </button>
                            <button
                                type="button"
                                onClick={() => saveChoice('granted')}
                                className="rounded-lg bg-electric-blue px-4 py-2.5 text-sm font-semibold text-black hover:brightness-110"
                            >
                                Akzeptieren
                            </button>
                        </>
                    )}
                </div>
            </div>
        </aside>
    );
};

export const openCookieSettings = () => {
    window.dispatchEvent(new Event('s4f:open-cookie-settings'));
};
