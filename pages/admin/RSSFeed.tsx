import React, { useState } from 'react';
import { usePodcast } from '../../contexts/PodcastContext';
import { generateRSS } from '../../utils/rssGenerator';
import { Copy, Check, ExternalLink, FileCode } from 'lucide-react';

export const RSSFeed: React.FC = () => {
  const { meta, episodes } = usePodcast();
  const [copied, setCopied] = useState(false);
  
  const rssContent = generateRSS(meta, episodes);
  
  // Normalize URL to remove trailing slash for display consistency
  const baseUrl = meta.siteUrl.replace(/\/$/, '');
  const feedUrl = `${baseUrl}/feed.rss`;

  const handleCopy = () => {
    navigator.clipboard.writeText(rssContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">RSS Feed</h1>
        <p className="text-gray-400">
            Vorschau und Validierung des generierten Podcast-Feeds.
        </p>
        <p className="mt-2 text-sm text-amber-300">
            Die Vorschau verwendet die Episodendaten der aktuellen Sitzung und kann vom statischen Feed abweichen,
            insbesondere bei den MP3-Dateien für Folgen 28 und 29. Vor dem Veröffentlichen bitte prüfen.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed Preview */}
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-gray-800 rounded-xl overflow-hidden flex flex-col h-[600px]">
                <div className="px-4 py-3 border-b border-gray-800 bg-[#151515] flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-gray-400 font-mono">
                        <FileCode size={16} /> feed.rss
                    </div>
                    <button 
                        onClick={handleCopy}
                        className="flex items-center gap-2 text-xs font-medium bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg transition"
                    >
                        {copied ? <Check size={14} className="text-accent"/> : <Copy size={14} />}
                        {copied ? 'Kopiert' : 'Code Kopieren'}
                    </button>
                </div>
                <div className="flex-1 overflow-auto bg-[#050505] p-4 relative group">
                     <pre className="text-xs text-gray-400 font-mono leading-relaxed whitespace-pre-wrap selection:bg-accent selection:text-black">
                         {rssContent}
                     </pre>
                </div>
            </div>
        </div>

        {/* Sidebar / Info */}
        <div className="space-y-6">
            <div className="bg-card border border-gray-800 p-6 rounded-xl">
                <h3 className="font-bold text-white mb-4">Anleitung</h3>
                <ol className="list-decimal list-inside text-sm text-gray-400 space-y-3">
                    <li>Kopiere den XML-Code auf der linken Seite.</li>
                    <li>Speichere den XML-Code als <code className="text-accent bg-gray-900 px-1 rounded-sm">feed.rss</code> im Hauptverzeichnis deines Webservers.</li>
                    <li>Stelle sicher, dass die Datei öffentlich erreichbar ist unter: <br/>
                        <a href={feedUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline break-all mt-1 inline-block">
                            {feedUrl}
                        </a>
                    </li>
                </ol>
            </div>

            <div className="bg-card border border-gray-800 p-6 rounded-xl">
                <h3 className="font-bold text-white mb-4">Validierung</h3>
                <p className="text-sm text-gray-400 mb-4">
                    Bevor du den Feed bei Apple oder Spotify einreichst, prüfe ihn auf Fehler.
                </p>
                <div className="space-y-3">
                    <a 
                        href="https://podba.se/validate/" 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-between p-3 bg-gray-900/50 hover:bg-gray-800 border border-gray-800 rounded-lg group transition"
                    >
                        <span className="text-sm font-medium text-gray-300 group-hover:text-white">Podbase Validator</span>
                        <ExternalLink size={16} className="text-gray-500 group-hover:text-accent" />
                    </a>
                    <a 
                        href="https://castfeedvalidator.com/" 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-between p-3 bg-gray-900/50 hover:bg-gray-800 border border-gray-800 rounded-lg group transition"
                    >
                        <span className="text-sm font-medium text-gray-300 group-hover:text-white">CastFeed Validator</span>
                        <ExternalLink size={16} className="text-gray-500 group-hover:text-accent" />
                    </a>
                </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 p-6 rounded-xl">
                <h3 className="font-bold text-white mb-2">Feed URL</h3>
                <p className="text-xs text-gray-500 mb-2">Dies ist die URL, die du bei Podcast-Plattformen angibst:</p>
                <div className="bg-black border border-gray-800 rounded-sm p-2 text-xs font-mono text-gray-300 break-all select-all">
                    {feedUrl}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};