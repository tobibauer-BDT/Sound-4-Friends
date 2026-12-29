import React, { useState, useEffect } from 'react';
import { usePodcast } from '../../contexts/PodcastContext';
import { GoogleSnippetPreview } from '../../components/admin/GoogleSnippetPreview';
import { Save, Search, FileCode, Copy, Check, Info } from 'lucide-react';
import { stripHTML } from '../../utils/security';
import { generateRobotsTxt, generateSitemap } from '../../utils/fileGenerators';

export const SEOPage: React.FC = () => {
    const { meta, updateMeta, episodes } = usePodcast();
    const [activeTab, setActiveTab] = useState<'meta' | 'sitemap' | 'robots'>('meta');
    
    // Form State
    const [formData, setFormData] = useState({
        title: meta.title,
        description: meta.description,
        author: meta.author
    });
    
    // UI State
    const [saved, setSaved] = useState(false);
    const [copiedSitemap, setCopiedSitemap] = useState(false);
    const [copiedRobots, setCopiedRobots] = useState(false);

    useEffect(() => {
        setFormData({
            title: meta.title,
            description: meta.description,
            author: meta.author
        });
    }, [meta]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateMeta({
            ...meta,
            title: stripHTML(formData.title),
            description: stripHTML(formData.description),
            author: stripHTML(formData.author)
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleCopy = (text: string, setCopiedState: (val: boolean) => void) => {
        navigator.clipboard.writeText(text);
        setCopiedState(true);
        setTimeout(() => setCopiedState(false), 2000);
    };

    const sitemapContent = generateSitemap(meta, episodes);
    const robotsContent = generateRobotsTxt(meta);

    return (
        <div className="max-w-4xl mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">SEO & Crawler</h1>
                    <p className="text-gray-400">Suchmaschinenoptimierung und Dateien für Google.</p>
                </div>
                {activeTab === 'meta' && (
                    <button
                        onClick={handleSubmit}
                        className="bg-accent text-black font-bold py-2 px-6 rounded-lg flex items-center gap-2 hover:bg-[#7ddba1] transition"
                    >
                        <Save size={18} /> {saved ? 'Gespeichert!' : 'Speichern'}
                    </button>
                )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-gray-800 mb-8 overflow-x-auto">
                <button 
                    onClick={() => setActiveTab('meta')}
                    className={`px-6 py-3 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'meta' ? 'text-accent border-b-2 border-accent' : 'text-gray-400 hover:text-white'}`}
                >
                    Metadaten & Vorschau
                </button>
                <button 
                    onClick={() => setActiveTab('sitemap')}
                    className={`px-6 py-3 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'sitemap' ? 'text-accent border-b-2 border-accent' : 'text-gray-400 hover:text-white'}`}
                >
                    Sitemap.xml
                </button>
                <button 
                    onClick={() => setActiveTab('robots')}
                    className={`px-6 py-3 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === 'robots' ? 'text-accent border-b-2 border-accent' : 'text-gray-400 hover:text-white'}`}
                >
                    Robots.txt
                </button>
            </div>

            {/* Content: Metadaten */}
            {activeTab === 'meta' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="space-y-6 order-2 lg:order-1">
                        <div className="bg-card border border-gray-800 p-6 rounded-xl space-y-4">
                            <h3 className="font-bold text-white border-b border-gray-800 pb-2 mb-4">Globale Tags</h3>

                            <div>
                                <div className="flex justify-between">
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Seitentitel (Title Tag)</label>
                                    <span className={`text-xs ${formData.title.length > 60 ? 'text-red-400' : 'text-gray-500'}`}>{formData.title.length}/60</span>
                                </div>
                                <input
                                    type="text" name="title" value={formData.title} onChange={handleChange}
                                    className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between">
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Meta Beschreibung</label>
                                    <span className={`text-xs ${formData.description.length > 160 ? 'text-red-400' : 'text-gray-500'}`}>{formData.description.length}/160</span>
                                </div>
                                <textarea
                                    name="description" rows={4} value={formData.description} onChange={handleChange}
                                    className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                                />
                            </div>
                            
                             <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Autor / Brand Name</label>
                                <input
                                    type="text" name="author" value={formData.author} onChange={handleChange}
                                    className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                                />
                            </div>
                        </div>

                        <div className="bg-blue-900/20 border border-blue-900/50 p-4 rounded-xl">
                            <h4 className="text-blue-200 font-bold text-sm mb-2 flex items-center gap-2">
                                <Info size={16} /> SSL / HTTPS Status
                            </h4>
                            <p className="text-xs text-blue-300/80">
                                Die automatische HTTPS-Weiterleitung ist im System aktiv. Besucher, die über <code>http://</code> kommen, werden automatisch auf die sichere Version umgeleitet.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6 order-1 lg:order-2">
                         <div className="bg-card border border-gray-800 p-6 rounded-xl">
                            <div className="flex items-center gap-2 mb-4">
                                 <Search className="text-accent" size={20} />
                                 <h3 className="font-bold text-white">Live Vorschau</h3>
                            </div>
                            <p className="text-sm text-gray-400 mb-4">
                                So könnte dein Podcast in den Google Suchergebnissen aussehen.
                            </p>
                            <GoogleSnippetPreview
                                title={formData.title}
                                description={formData.description}
                                url={meta.siteUrl}
                            />
                         </div>
                    </div>
                </div>
            )}

            {/* Content: Sitemap */}
            {activeTab === 'sitemap' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="bg-card border border-gray-800 rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-800 bg-[#151515] flex justify-between items-center">
                            <div className="flex items-center gap-2 text-sm text-gray-400 font-mono">
                                <FileCode size={16} /> sitemap.xml
                            </div>
                            <button 
                                onClick={() => handleCopy(sitemapContent, setCopiedSitemap)}
                                className="flex items-center gap-2 text-xs font-medium bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg transition"
                            >
                                {copiedSitemap ? <Check size={14} className="text-accent"/> : <Copy size={14} />}
                                {copiedSitemap ? 'Kopiert' : 'Kopieren'}
                            </button>
                        </div>
                        <div className="p-4 bg-[#050505]">
                             <pre className="text-xs text-gray-400 font-mono leading-relaxed whitespace-pre-wrap overflow-x-auto">
                                 {sitemapContent}
                             </pre>
                        </div>
                    </div>
                    <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-800">
                        <h4 className="text-white font-bold text-sm mb-2">Anleitung</h4>
                        <p className="text-xs text-gray-400">
                            1. Kopiere den Code oben.<br/>
                            2. Erstelle eine Datei <code>sitemap.xml</code> im Hauptverzeichnis deines Servers.<br/>
                            3. Reiche die Sitemap in der <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="text-accent hover:underline">Google Search Console</a> ein.
                        </p>
                    </div>
                </div>
            )}

            {/* Content: Robots.txt */}
            {activeTab === 'robots' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="bg-card border border-gray-800 rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-800 bg-[#151515] flex justify-between items-center">
                            <div className="flex items-center gap-2 text-sm text-gray-400 font-mono">
                                <FileCode size={16} /> robots.txt
                            </div>
                            <button 
                                onClick={() => handleCopy(robotsContent, setCopiedRobots)}
                                className="flex items-center gap-2 text-xs font-medium bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg transition"
                            >
                                {copiedRobots ? <Check size={14} className="text-accent"/> : <Copy size={14} />}
                                {copiedRobots ? 'Kopiert' : 'Kopieren'}
                            </button>
                        </div>
                        <div className="p-4 bg-[#050505]">
                             <pre className="text-xs text-gray-400 font-mono leading-relaxed whitespace-pre-wrap overflow-x-auto">
                                 {robotsContent}
                             </pre>
                        </div>
                    </div>
                    <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-800">
                         <h4 className="text-white font-bold text-sm mb-2">Anleitung</h4>
                        <p className="text-xs text-gray-400">
                            1. Kopiere den Code oben.<br/>
                            2. Die Datei wird aus dem <code>public</code>-Ordner ausgeliefert.<br/>
                            3. Diese Datei sagt Google, welche Seiten gecrawlt werden dürfen. Der Admin-Bereich bekommt zusätzlich ein <code>noindex</code>-Meta-Tag.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};