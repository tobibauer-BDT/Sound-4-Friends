import React from 'react';
import { Link } from 'react-router-dom';
import { usePodcast } from '../contexts/PodcastContext';
import { legalInfo } from '../utils/legalInfo';

const logo = new URL('../upload/Sound4Friends_Logo_hell.svg', import.meta.url).href;

export const Footer: React.FC = () => {
    const { meta } = usePodcast();

    return (
        <footer id="kontakt" className="border-t border-white/10 pt-10 pb-6 scroll-mt-10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8">
                <div className="text-center sm:text-left">
                    <Link to="/" className="inline-block">
                        <img src={logo} alt={meta.title} className="w-36 h-auto" />
                    </Link>
                    <p className="text-xs text-gray-500 mt-2">Podcast</p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] font-bold tracking-[0.14em] uppercase text-gray-400">
                    <Link to="/rss" className="hover:text-electric-blue transition-colors">RSS Feed</Link>
                    <a href={`mailto:${legalInfo.email}`} className="hover:text-electric-blue transition-colors">E-Mail</a>
                </div>
            </div>
            <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
                <p>&copy; {new Date().getFullYear()} {meta.author}. Alle Rechte vorbehalten.</p>
                <div className="flex flex-wrap justify-center items-center gap-6">
                    <Link to="/impressum" className="hover:text-gray-300">Impressum</Link>
                    <Link to="/datenschutz" className="hover:text-gray-300">Datenschutz</Link>
                    <Link to="/barrierefreiheit" className="hover:text-gray-300">Barrierefreiheit</Link>
                </div>
            </div>
        </footer>
    );
};
