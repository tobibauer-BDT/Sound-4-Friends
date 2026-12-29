import React, { useState } from 'react';
import { generateRSS } from '../utils/rssGenerator';
import { usePodcast } from '../contexts/PodcastContext';
import { Copy, Check } from 'lucide-react';

export const RSSPage: React.FC = () => {
    const [copied, setCopied] = useState(false);
    const { meta, episodes } = usePodcast();
    const rssContent = generateRSS(meta, episodes);

    const handleCopy = () => {
        navigator.clipboard.writeText(rssContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <main className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                         <h1 className="text-3xl font-bold text-white mb-2">Podcast RSS Feed</h1>
                         <p className="text-gray-400">
                             Da dies eine statische Web-App ist, kopiere bitte diesen XML-Code und speichere ihn als <code className="text-accent bg-gray-900 px-1 rounded-sm">feed.rss</code> auf deinem Server.
                         </p>
                         <p className="mt-2 text-sm text-amber-300">
                             Diese Vorschau kann vom statischen Feed abweichen, insbesondere bei den MP3-Dateien für Folgen 28 und 29. Vor dem Veröffentlichen bitte prüfen.
                         </p>
                    </div>
                    <button 
                        onClick={handleCopy}
                        className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
                    >
                        {copied ? <Check size={18} className="text-accent"/> : <Copy size={18} />}
                        {copied ? 'Kopiert' : 'Kopieren'}
                    </button>
                </div>

                <div className="bg-[#111] border border-gray-800 rounded-xl overflow-hidden shadow-inner">
                    <pre className="p-6 overflow-x-auto text-xs md:text-sm font-mono text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {rssContent}
                    </pre>
                </div>

                <div className="mt-8 p-6 bg-gray-900/50 border border-gray-800 rounded-xl">
                    <h3 className="text-white font-bold mb-2">RSS Validierung</h3>
                    <ul className="list-disc list-inside text-gray-400 space-y-1">
                        <li>Kopiere den Code oben.</li>
                        <li>Erstelle eine Datei <code>feed.rss</code> in deinem Web-Root.</li>
                        <li>Validiere den Feed bei <a href="https://podba.se/validate/" target="_blank" rel="noreferrer" className="text-accent hover:underline">Podbase</a> oder <a href="https://castfeedvalidator.com/" target="_blank" rel="noreferrer" className="text-accent hover:underline">CastFeedValidator</a>.</li>
                    </ul>
                </div>
            </div>
        </main>
    );
};