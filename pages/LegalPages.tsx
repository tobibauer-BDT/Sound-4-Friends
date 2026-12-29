import React, { useLayoutEffect } from 'react';
import { SEO } from '../components/SEO';
import { usePodcast } from '../contexts/PodcastContext';
import { legalInfo } from '../utils/legalInfo';

const LegalPage: React.FC<{
  title: string;
  path: string;
  notice: string;
  children: React.ReactNode;
}> = ({ title, path, notice, children }) => {
  const { meta } = usePodcast();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <main className="pb-20">
      <SEO title={`${title} | ${meta.title}`} description={`${title} von ${meta.title}.`} path={path} />
      <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight text-white mb-8">{title}</h1>
      <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 mb-8 text-sm leading-relaxed text-amber-100">
        {notice}
      </p>
      <div className="space-y-8 text-sm sm:text-base leading-relaxed text-gray-300 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-3 [&_a]:text-electric-blue [&_a]:underline">
        {children}
      </div>
    </main>
  );
};

const Contact: React.FC = () => (
  <address className="not-italic">
    {legalInfo.name}<br />
    {legalInfo.street}<br />
    {legalInfo.city}<br />
    E-Mail: <a href={`mailto:${legalInfo.email}`}>{legalInfo.email}</a>
  </address>
);

export const Impressum: React.FC = () => (
  <LegalPage
    title="Impressum"
    path="/impressum"
    notice="Entwurf: Bitte vor der Veröffentlichung prüfen, ob für dieses Angebot weitere gesetzliche Angaben erforderlich sind."
  >
    <section>
      <h2>Angaben zum Anbieter</h2>
      <Contact />
    </section>
  </LegalPage>
);

export const Datenschutz: React.FC = () => (
  <LegalPage
    title="Datenschutz"
    path="/datenschutz"
    notice="Unvollständiger Entwurf: Angaben zur Datenverarbeitung, insbesondere Rechtsgrundlagen, Speicherdauer und gegebenenfalls Drittlandübermittlungen, müssen vor der Veröffentlichung ergänzt und rechtlich geprüft werden."
  >
    <section>
      <h2>Verantwortlicher</h2>
      <Contact />
    </section>
    <section>
      <h2>Bereitstellung und Hosting</h2>
      <p>
        Das Angebot wird nach Angabe des Betreibers bei {legalInfo.hostingProvider} gehostet. Beim Aufruf der Website
        werden technisch erforderliche Verbindungsdaten, insbesondere die IP-Adresse, an den jeweiligen Server übermittelt.
        Welche Serverprotokolle gespeichert werden und wie lange, ist noch zu ergänzen.
      </p>
    </section>
    <section>
      <h2>Externe Schriftarten und technische Dienste</h2>
      <p>
        Die Website lädt Schriftarten von Google Fonts über fonts.googleapis.com und fonts.gstatic.com sowie
        Tailwind CSS über cdn.tailwindcss.com. Dabei stellt der Browser Verbindungen zu diesen Diensten her und
        übermittelt ihnen technisch bedingt die IP-Adresse und weitere Verbindungsdaten.
        Die jeweiligen Anbieter, Rechtsgrundlagen und gegebenenfalls Drittlandübermittlungen sind noch zu prüfen und zu ergänzen.
      </p>
    </section>
    <section>
      <h2>Podcast-Medien</h2>
      <p>
        Beim Laden von Covern und beim Abspielen von Folgen stellt der Browser Verbindungen zu den Servern her,
        auf denen die jeweiligen Dateien liegen. Dabei werden technisch erforderliche Verbindungsdaten übermittelt.
        Angaben zu den eingesetzten Servern und deren Datenverarbeitung sind noch zu ergänzen.
      </p>
    </section>
    <section>
      <h2>Kontakt per E-Mail</h2>
      <p>
        Wenn Sie uns eine E-Mail senden, verarbeiten wir die darin enthaltenen Angaben, um Ihre Anfrage zu bearbeiten.
        Angaben zu Rechtsgrundlage und Speicherdauer sind noch zu ergänzen.
      </p>
    </section>
    <section>
      <h2>Ihre Rechte</h2>
      <p>
        Sie können sich wegen Ihrer Datenschutzrechte an die oben genannte Kontaktadresse wenden.
        Dazu gehören insbesondere Auskunft, Berichtigung und Löschung sowie gegebenenfalls weitere Rechte
        nach den anwendbaren Datenschutzgesetzen. Sie können sich auch bei einer Datenschutzaufsichtsbehörde beschweren.
      </p>
    </section>
  </LegalPage>
);

export const Barrierefreiheit: React.FC = () => (
  <LegalPage
    title="Barrierefreiheit"
    path="/barrierefreiheit"
    notice="Entwurf: Eine umfassende Prüfung der Barrierefreiheit und eine Bewertung der geltenden Anforderungen stehen noch aus."
  >
    <section>
      <h2>Unser Ziel</h2>
      <p>
        Wir möchten Sound 4 Friends für möglichst viele Menschen zugänglich machen.
        Der tatsächliche Stand der Barrierefreiheit wurde noch nicht umfassend geprüft; eine Aussage zur
        Konformität mit bestimmten Standards ist daher derzeit nicht möglich.
      </p>
    </section>
    <section>
      <h2>Barriere melden</h2>
      <p>
        Wenn Sie auf Barrieren stoßen oder Inhalte in einer anderen Form benötigen, schreiben Sie uns an{' '}
        <a href={`mailto:${legalInfo.email}`}>{legalInfo.email}</a>.
        Bitte beschreiben Sie möglichst die betroffene Seite und das aufgetretene Problem.
      </p>
    </section>
    <section>
      <h2>Kontakt</h2>
      <Contact />
    </section>
  </LegalPage>
);
