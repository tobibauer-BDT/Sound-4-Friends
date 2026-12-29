import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { usePodcast } from '../contexts/PodcastContext';

const logo = new URL('../upload/Sound4Friends_Logo_hell.svg', import.meta.url).href;

export const Header: React.FC = () => {
    const location = useLocation();
    const { meta } = usePodcast();

    const sectionLink = (id: string) => ({
        pathname: '/',
        hash: `#${id}`,
    });

    const scrollToSection = (id: string) => {
        if (location.pathname === '/') {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 mb-10 border-b border-white/10">
            <Link to="/" className="shrink-0">
                <img src={logo} alt={meta.title} className="w-36 h-auto" />
            </Link>
            <nav aria-label="Hauptnavigation" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-gray-400">
                <Link to={sectionLink('aktuelle-folge')} onClick={() => scrollToSection('aktuelle-folge')} className="hover:text-white transition-colors">Aktuelle Folge</Link>
                <Link to={sectionLink('alle-folgen')} onClick={() => scrollToSection('alle-folgen')} className="hover:text-white transition-colors">Alle Folgen</Link>
                <Link to={sectionLink('ueber-uns')} onClick={() => scrollToSection('ueber-uns')} className="hover:text-white transition-colors">Über uns</Link>
                <Link to="/rss" className="hover:text-white transition-colors">RSS</Link>
                <Link to="/admin" className="hover:text-white transition-colors" aria-label="Admin Login" title="Admin Login"><Lock size={14} /></Link>
            </nav>
        </header>
    );
};
