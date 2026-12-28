import React from 'react';
import type { Episode } from '../types';
import type { PodcastShow } from '../server/podcast';

export function PodcastAdmin({ episodes, show }: { episodes: Episode[]; show: PodcastShow | null }) {
  return (
    <main className="min-h-screen bg-brand-dark px-4 pt-40 pb-24">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-black text-white italic uppercase mb-6">Podcast-Verwaltung</h1>
        <p className="mb-8 rounded-xl border border-brand-accent/30 bg-brand-card p-5 text-gray-300">
          Schreibgeschützt: Bis eine sichere Anmeldung eingerichtet ist, werden Änderungen an der Podcast-Datei außerhalb dieser Oberfläche vorgenommen.
        </p>
        {show && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-white mb-3">Podcast &amp; SEO</h2>
            <p>{show.title}</p>
            <p className="text-gray-400">{show.description}</p>
            <a className="text-brand-accent hover:underline" href="/feed.rss">RSS-Feed öffnen</a>
          </section>
        )}
        <section>
          <h2 className="text-xl font-bold text-white mb-3">Episoden</h2>
          <ul className="divide-y divide-white/10">
            {episodes.map(ep => (
              <li key={ep.id} className="py-4 flex flex-wrap justify-between gap-2">
                <span>{ep.title}</span>
                <span className="text-gray-400">{ep.date || 'Datum nicht hinterlegt'}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
