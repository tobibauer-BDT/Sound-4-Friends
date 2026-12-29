import React from 'react';
import { Link } from 'react-router-dom';
import { siApplepodcasts, siFacebook, siInstagram, siSignal, siSoundcloud, siTelegram, siWhatsapp, siX } from 'simple-icons';
import { usePodcast } from '../contexts/PodcastContext';
import { socialLinks } from '../utils/socialLinks';
import { openCookieSettings } from './CookieConsent';

const logo = new URL('../upload/Sound4Friends_Logo_hell.svg', import.meta.url).href;

const externalProfiles = [
    { label: 'Apple Podcasts', href: socialLinks.applePodcasts, icon: siApplepodcasts },
    { label: 'Facebook', href: socialLinks.facebook, icon: siFacebook },
    { label: 'X', href: socialLinks.x, icon: siX },
    { label: 'Instagram', href: socialLinks.instagram, icon: siInstagram },
    { label: 'WhatsApp', href: socialLinks.whatsapp, icon: siWhatsapp },
    { label: 'Telegram', href: socialLinks.telegram, icon: siTelegram },
    { label: 'Signal', href: socialLinks.signal, icon: siSignal },
    { label: 'SoundCloud', href: socialLinks.soundcloud, icon: siSoundcloud },
];

const iconLinkClass = 'flex items-center justify-center w-10 h-10 rounded-full border border-white/10 text-gray-400 hover:text-electric-blue hover:border-electric-blue transition-colors';

const BrandIcon: React.FC<{ path: string }> = ({ path }) => (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d={path} />
    </svg>
);

export const Footer: React.FC = () => {
    const { meta } = usePodcast();

    return (
        <footer id="kontakt" className="border-t border-white/10 pt-10 pb-6 scroll-mt-10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8">
                <div className="text-center sm:text-left">
                    <Link to="/" className="inline-block">
                        <img src={logo} alt={meta.title} className="w-36 h-auto" />
                    </Link>
                    <p className="text-xs text-gray-500 mt-2">Podcast von Freunden für Freunde</p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    {externalProfiles.map(({ label, href, icon }) => (
                        <a
                            key={label}
                            href={href}
                            {...(href !== '#' && { target: '_blank', rel: 'noopener noreferrer' })}
                            aria-label={label}
                            title={label}
                            className={iconLinkClass}
                        >
                            <BrandIcon path={icon.path} />
                        </a>
                    ))}
                </div>
            </div>
            <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
                <p>&copy; {new Date().getFullYear()} {meta.author}. Alle Rechte vorbehalten.</p>
                <div className="flex flex-wrap justify-center items-center gap-6">
                    <Link to="/impressum" className="hover:text-gray-300">Impressum</Link>
                    <Link to="/datenschutz" className="hover:text-gray-300">Datenschutz</Link>
                    <Link to="/barrierefreiheit" className="hover:text-gray-300">Barrierefreiheit</Link>
                    <button type="button" onClick={openCookieSettings} className="hover:text-gray-300">Cookie-Einstellungen</button>
                </div>
            </div>
        </footer>
    );
};
