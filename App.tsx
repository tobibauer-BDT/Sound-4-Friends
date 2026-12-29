import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AudioPlayer } from './components/AudioPlayer';
import { SEO } from './components/SEO';
import { Home } from './pages/Home';
import { EpisodeDetail } from './pages/EpisodeDetail';
import { RSSPage } from './pages/RSSPage';
import { NotFound } from './pages/NotFound';
import { Impressum, Datenschutz, Barrierefreiheit } from './pages/LegalPages';

// Admin Imports
import { PodcastProvider, usePodcast } from './contexts/PodcastContext';
import { AdminAuth } from './components/AdminAuth';
import { Dashboard } from './pages/admin/Dashboard';
import { EpisodeList } from './pages/admin/EpisodeList';
import { EpisodeEditor } from './pages/admin/EpisodeEditor';
import { Settings } from './pages/admin/Settings';
import { RSSFeed } from './pages/admin/RSSFeed';
import { AudioUploads } from './pages/admin/AudioUploads';
import { SEOPage } from './pages/admin/SEOPage';
import { CookieConsent } from './components/CookieConsent';

const About: React.FC = () => {
    const { meta } = usePodcast();

    return (
        <main className="pb-20">
            <SEO
                title={`Underground Techno aus Nürnberg | ${meta.title}`}
                description="sound4friends ist eine unabhängige Podcast-Plattform und ein DJ-Kollektiv aus Nürnberg für Live-Mitschnitte, DJ-Sets und Rave-Sessions."
                path="/about"
            />
            <div className="mb-10">
                <p className="text-[10px] font-mono font-medium tracking-[0.2em] text-electric-blue uppercase mb-3">
                    Behind the Decks · Über sound4friends
                </p>
                <h1 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tight text-white">
                    Underground Techno aus Nürnberg. Von Freunden für Freunde.
                </h1>
            </div>

            <div className="space-y-8 text-sm sm:text-base leading-relaxed text-gray-300">
                <section>
                    <p>
                        sound4friends ist eine unabhängige Podcast-Plattform und ein DJ-Kollektiv aus Nürnberg.
                        Ohne Algorithmus-Zwang, ohne Gelaber und ohne Mainstream-Kompromisse landen hier ehrliche
                        Live-Mitschnitte, DJ-Sets und Rave-Sessions direkt im Feed.
                    </p>
                </section>

                <section>
                    <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight text-white mb-3">
                        Was uns antreibt
                    </h2>
                    <p>
                        Was hinter den Decks unter Freunden entsteht, verdient einen Platz, der nicht nach dem
                        nächsten Trend fragt. Ob hypnotischer Deep-Techno, treibende Peaktime oder rohe
                        Warehouse-Sounds: Wir geben DJs und Artists eine Bühne für komplette, ungefilterte Sets
                        mit Charakter.
                    </p>
                </section>

                <section>
                    <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight text-white mb-3">
                        Was dich hier erwartet
                    </h2>
                    <ul className="list-disc pl-6 space-y-2">
                        <li><strong className="text-white">Live-Mitschnitte &amp; Extended Sets:</strong> echte Sessions in voller Länge statt kurzer Snippets.</li>
                        <li><strong className="text-white">Unabhängiges Kollektiv:</strong> kuratiert aus der Nürnberger Underground-Szene und offen für befreundete Artists.</li>
                        <li><strong className="text-white">Direkt per RSS &amp; Web:</strong> einfach abspielen, abonnieren und ohne Plattform-Zwang hören.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight text-white mb-3">
                        Mitmachen
                    </h2>
                    <p>
                        Du legst selbst auf, produzierst oder hast einen Live-Mitschnitt aus Nürnberg oder anderswo
                        am Start? Wir freuen uns über neue Gesichter und ehrlichen Sound im Feed. Schreib uns und
                        erzähl uns von deinem Set.
                    </p>
                </section>

                <section className="border-t border-white/10 pt-6">
                    <div className="flex flex-wrap gap-x-8 gap-y-4 text-xs">
                        <div><span className="block text-[10px] font-mono tracking-[0.14em] text-electric-blue uppercase mb-1">Von</span><span className="font-semibold text-white">sound4friends Kollektiv</span></div>
                        <div><span className="block text-[10px] font-mono tracking-[0.14em] text-electric-blue uppercase mb-1">Style</span><span className="font-semibold text-white">Underground Techno &amp; Rave</span></div>
                        <div><span className="block text-[10px] font-mono tracking-[0.14em] text-electric-blue uppercase mb-1">Format</span><span className="font-semibold text-white">Live-Mitschnitte &amp; DJ-Sets</span></div>
                        <div><span className="block text-[10px] font-mono tracking-[0.14em] text-electric-blue uppercase mb-1">Base</span><span className="font-semibold text-white">Nürnberg</span></div>
                    </div>
                </section>
            </div>
        </main>
    );
};

const PublicLayout: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const { currentTrack } = usePodcast();

    return (
        <div className="public-site flex-1">
            <div className={`max-w-3xl mx-auto px-6 sm:px-8 py-8 sm:py-12 ${currentTrack ? 'pb-28 sm:pb-32' : ''}`}>
                <Header />
                {children}
                <Footer />
            </div>
        </div>
    );
};

const App: React.FC = () => {
  return (
    <PodcastProvider>
      <Router>
        <div className="min-h-screen flex flex-col font-sans bg-black selection:bg-accent selection:text-black pb-20 md:pb-0">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/episode/:slug" element={<PublicLayout><EpisodeDetail /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
            <Route path="/rss" element={<PublicLayout><RSSPage /></PublicLayout>} />
            <Route path="/impressum" element={<PublicLayout><Impressum /></PublicLayout>} />
            <Route path="/datenschutz" element={<PublicLayout><Datenschutz /></PublicLayout>} />
            <Route path="/barrierefreiheit" element={<PublicLayout><Barrierefreiheit /></PublicLayout>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminAuth />}>
                <Route index element={<Dashboard />} />
                <Route path="episodes" element={<EpisodeList />} />
                <Route path="episodes/new" element={<EpisodeEditor />} />
                <Route path="episodes/edit/:id" element={<EpisodeEditor />} />
                <Route path="uploads" element={<AudioUploads />} />
                <Route path="seo" element={<SEOPage />} />
                <Route path="settings" element={<Settings />} />
                <Route path="rss" element={<RSSFeed />} />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
          </Routes>
          
          {/* Global Player sits outside routes but inside Router (for navigation hooks) */}
          <AudioPlayer />
          <CookieConsent />
        </div>
      </Router>
    </PodcastProvider>
  );
};

export default App;