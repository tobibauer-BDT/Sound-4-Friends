import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AudioPlayer } from './components/AudioPlayer';
import { Home } from './pages/Home';
import { EpisodeDetail } from './pages/EpisodeDetail';
import { RSSPage } from './pages/RSSPage';
import { NotFound } from './pages/NotFound';
import { Impressum, Datenschutz, Barrierefreiheit } from './pages/LegalPages';

// Admin Imports
import { PodcastProvider, usePodcast } from './contexts/PodcastContext';
import { AdminLayout } from './layouts/AdminLayout';
import { Dashboard } from './pages/admin/Dashboard';
import { EpisodeList } from './pages/admin/EpisodeList';
import { EpisodeEditor } from './pages/admin/EpisodeEditor';
import { Settings } from './pages/admin/Settings';
import { RSSFeed } from './pages/admin/RSSFeed';
import { AudioUploads } from './pages/admin/AudioUploads';
import { SEOPage } from './pages/admin/SEOPage';

const About: React.FC = () => (
    <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Über Uns</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
            Sound 4 Friends ist mehr als nur ein Podcast. Es ist eine Konversation unter Freunden, die wir mit der Welt teilen.
            Gestartet in 2023, bringen wir Licht in den Dschungel der Technologie und des Alltags.
        </p>
    </div>
);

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
            <Route path="/admin" element={<AdminLayout />}>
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
        </div>
      </Router>
    </PodcastProvider>
  );
};

export default App;