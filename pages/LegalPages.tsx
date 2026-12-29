import React, { useLayoutEffect } from 'react';
import { SEO } from '../components/SEO';
import { usePodcast } from '../contexts/PodcastContext';
import { legalInfo } from '../utils/legalInfo';

const LegalPage: React.FC<{
  title: string;
  path: string;
  notice?: string;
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
      {notice && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 mb-8 text-sm leading-relaxed text-amber-100">
          {notice}
        </p>
      )}
      <div className="space-y-8 text-sm sm:text-base leading-relaxed text-gray-300 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-3 [&_h3]:font-semibold [&_h3]:text-white [&_h3]:mt-5 [&_h3]:mb-2 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_a]:text-electric-blue [&_a]:underline">
        {children}
      </div>
    </main>
  );
};

const Address: React.FC = () => (
  <>
    {legalInfo.name}<br />
    {legalInfo.street}<br />
    {legalInfo.city}<br />
    {legalInfo.country}
  </>
);

const Contact: React.FC = () => (
  <address className="not-italic">
    <Address /><br />
    {legalInfo.phone && <>Telefon: <a href={`tel:${legalInfo.phone.replace(/[^+\d]/g, '')}`}>{legalInfo.phone}</a><br /></>}
    E-Mail: <a href={`mailto:${legalInfo.email}`}>{legalInfo.email}</a>
  </address>
);

const ExternalLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

export const Impressum: React.FC = () => (
  <LegalPage
    title="Impressum"
    path="/impressum"
    notice={legalInfo.phone ? undefined : 'Offener Punkt: Es fehlt noch ein zweiter schneller Kontaktweg (in der Regel eine Telefonnummer) nach § 5 DDG.'}
  >
    <section>
      <h2>Angaben gemäß § 5 DDG</h2>
      <address className="not-italic"><Address /></address>
    </section>
    <section>
      <h2>Kontakt</h2>
      <p>
        {legalInfo.phone && <>Telefon: <a href={`tel:${legalInfo.phone.replace(/[^+\d]/g, '')}`}>{legalInfo.phone}</a><br /></>}
        E-Mail: <a href={`mailto:${legalInfo.email}`}>{legalInfo.email}</a>
      </p>
    </section>
    <section>
      <h2>Redaktionell verantwortlich gemäß § 18 Abs. 2 MStV</h2>
      <p>
        {legalInfo.redaktionellVerantwortlich}<br />
        {legalInfo.street}<br />
        {legalInfo.city}
      </p>
    </section>
    <section>
      <h2>Verbraucherstreitbeilegung / Universalschlichtungsstelle</h2>
      <p>
        Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
      </p>
    </section>
    <section>
      <h2>Haftung für Inhalte</h2>
      <p>
        Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.
        Nach den §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte
        fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
      </p>
      <p>
        Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben
        hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten
        Rechtsverletzung möglich. Bei Bekanntwerden entsprechender Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
      </p>
    </section>
    <section>
      <h2>Haftung für Links</h2>
      <p>
        Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können
        wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der
        jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der
        Verlinkung auf mögliche Rechtsverstöße überprüft; rechtswidrige Inhalte waren zu diesem Zeitpunkt nicht erkennbar.
      </p>
      <p>
        Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist ohne konkrete Anhaltspunkte einer Rechtsverletzung
        nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.
      </p>
    </section>
    <section>
      <h2>Urheberrecht</h2>
      <p>
        Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten – insbesondere die Podcast-Folgen,
        Texte und Bilder – unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede
        Art der Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen Zustimmung des jeweiligen
        Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.
      </p>
      <p>
        Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet.
        Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis.
        Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.
      </p>
    </section>
  </LegalPage>
);

const logRetentionText = legalInfo.serverLogRetentionDays
  ? `Die Server-Log-Dateien werden nach spätestens ${legalInfo.serverLogRetentionDays} Tagen automatisch gelöscht, sofern sie nicht im Einzelfall zur Aufklärung eines Sicherheitsvorfalls länger benötigt werden.`
  : 'Die Server-Log-Dateien werden nur so lange gespeichert, wie es für die oben genannten Zwecke erforderlich ist, und anschließend automatisch gelöscht.';

export const Datenschutz: React.FC = () => (
  <LegalPage
    title="Datenschutz"
    path="/datenschutz"
    notice={legalInfo.serverLogRetentionDays ? undefined : 'Offener Punkt: Die konkrete Speicherdauer der Server-Log-Dateien muss noch ergänzt werden.'}
  >
    <section>
      <h2>1. Datenschutz auf einen Blick</h2>
      <h3>Allgemeine Hinweise</h3>
      <p>
        Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert,
        wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.
      </p>
      <h3>Wer ist verantwortlich für die Datenerfassung auf dieser Website?</h3>
      <p>
        Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten finden Sie im
        Abschnitt „Verantwortliche Stelle“ in dieser Datenschutzerklärung.
      </p>
      <h3>Wie erfassen wir Ihre Daten?</h3>
      <p>
        Beim Besuch der Website werden automatisch technische Daten durch unsere IT-Systeme erfasst (z. B. Internetbrowser,
        Betriebssystem oder Uhrzeit des Seitenaufrufs). Weitere Daten erhalten wir nur, wenn Sie uns diese selbst mitteilen,
        etwa per E-Mail.         Wir setzen Google Tag Manager und Google Analytics ausschließlich nach Ihrer Einwilligung zur
        Reichweitenmessung ein. Ohne Einwilligung werden diese Dienste nicht geladen. Wir setzen keine Werbe-Cookies und
        keine eingebetteten Social-Media-Inhalte ein.
      </p>
      <h3>Wofür nutzen wir Ihre Daten?</h3>
      <p>
        Die technischen Daten werden erhoben, um eine fehlerfreie und sichere Bereitstellung der Website und der Podcast-Folgen
        zu gewährleisten. Ihre Nachrichten verwenden wir ausschließlich zur Bearbeitung Ihres Anliegens.
      </p>
      <h3>Welche Rechte haben Sie bezüglich Ihrer Daten?</h3>
      <p>
        Sie haben jederzeit das Recht, unentgeltlich Auskunft über Herkunft, Empfänger und Zweck Ihrer gespeicherten
        personenbezogenen Daten zu erhalten sowie deren Berichtigung, Löschung oder Einschränkung der Verarbeitung zu verlangen.
        Außerdem steht Ihnen ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu. Details finden Sie in Abschnitt 3.
      </p>
    </section>

    <section>
      <h2>2. Hosting</h2>
      <p>
        Diese Website und die Podcast-Mediendateien (Audio und Cover unter {legalInfo.mediaDomain}) werden bei folgendem
        Anbieter gehostet:
      </p>
      <p>
        {legalInfo.hosting.name}<br />
        {legalInfo.hosting.address}
      </p>
      <p>
        Die personenbezogenen Daten, die auf dieser Website erfasst werden, werden auf den Servern des Hosters in Deutschland
        verarbeitet. Hierbei handelt es sich insbesondere um IP-Adressen und weitere Verbindungsdaten. Der Einsatz des Hosters
        erfolgt im Interesse einer sicheren, schnellen und effizienten Bereitstellung unseres Online-Angebots
        (Art. 6 Abs. 1 lit. f DSGVO). Unser Hoster verarbeitet Ihre Daten nur in dem Umfang, der zur Erfüllung seiner
        Leistungspflichten erforderlich ist, und folgt dabei unseren Weisungen.
      </p>
      <p>
        Mit dem Hoster besteht ein Vertrag über Auftragsverarbeitung (AVV) gemäß Art. 28 DSGVO. Weitere Informationen finden
        Sie in der <ExternalLink href={legalInfo.hosting.privacyUrl}>Datenschutzerklärung von Hetzner</ExternalLink>.
      </p>
    </section>

    <section>
      <h2>3. Allgemeine Hinweise und Pflichtinformationen</h2>
      <h3>Verantwortliche Stelle</h3>
      <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
      <Contact />
      <p>
        Verantwortliche Stelle ist die natürliche Person, die allein oder gemeinsam mit anderen über die Zwecke und Mittel der
        Verarbeitung von personenbezogenen Daten entscheidet.
      </p>

      <h3>Speicherdauer</h3>
      <p>
        Soweit in dieser Datenschutzerklärung keine speziellere Speicherdauer genannt wird, verbleiben Ihre personenbezogenen
        Daten bei uns, bis der Zweck für die Datenverarbeitung entfällt. Wenn Sie ein berechtigtes Löschersuchen geltend machen,
        werden Ihre Daten gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
      </p>

      <h3>Rechtsgrundlagen der Datenverarbeitung</h3>
      <p>Wir verarbeiten personenbezogene Daten auf Grundlage folgender Vorschriften:</p>
      <ul>
        <li>Art. 6 Abs. 1 lit. b DSGVO – zur Beantwortung von Anfragen, die auf einen Vertrag oder vorvertragliche Maßnahmen gerichtet sind,</li>
        <li>Art. 6 Abs. 1 lit. c DSGVO – zur Erfüllung rechtlicher Verpflichtungen,</li>
        <li>Art. 6 Abs. 1 lit. f DSGVO – aufgrund unseres berechtigten Interesses an einer sicheren und funktionsfähigen Website sowie an der Bearbeitung von Anfragen,</li>
        <li>§ 25 Abs. 2 Nr. 2 TDDDG – für das Speichern technisch unbedingt erforderlicher Informationen auf Ihrem Endgerät (siehe „Cookies“).</li>
      </ul>

      <h3>Empfänger von personenbezogenen Daten</h3>
      <p>
        Wir geben personenbezogene Daten nur weiter, wenn dies erforderlich ist. Empfänger ist ausschließlich unser Hoster als
        Auftragsverarbeiter. Eine Übermittlung in Länder außerhalb der EU bzw. des EWR findet durch uns nicht statt.
      </p>

      <h3>Widerruf Ihrer Einwilligung zur Datenverarbeitung</h3>
      <p>
        Viele Datenverarbeitungsvorgänge sind nur mit Ihrer ausdrücklichen Einwilligung möglich. Eine bereits erteilte
        Einwilligung können Sie jederzeit über den Link „Cookie-Einstellungen“ im Footer widerrufen. Die Rechtmäßigkeit
        der bis zum Widerruf erfolgten Datenverarbeitung bleibt vom Widerruf unberührt.
      </p>

      <h3>Widerspruchsrecht gegen die Datenerhebung (Art. 21 DSGVO)</h3>
      <p className="font-semibold text-white">
        Wenn die Datenverarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO erfolgt, haben Sie jederzeit das Recht, aus
        Gründen, die sich aus Ihrer besonderen Situation ergeben, gegen die Verarbeitung Ihrer personenbezogenen Daten
        Widerspruch einzulegen. Wenn Sie Widerspruch einlegen, werden wir Ihre betroffenen personenbezogenen Daten nicht mehr
        verarbeiten, es sei denn, wir können zwingende schutzwürdige Gründe für die Verarbeitung nachweisen, die Ihre
        Interessen, Rechte und Freiheiten überwiegen, oder die Verarbeitung dient der Geltendmachung, Ausübung oder
        Verteidigung von Rechtsansprüchen.
      </p>

      <h3>Beschwerderecht bei der zuständigen Aufsichtsbehörde</h3>
      <p>
        Im Falle von Verstößen gegen die DSGVO steht Ihnen ein Beschwerderecht bei einer Aufsichtsbehörde zu, insbesondere in
        dem Mitgliedstaat Ihres gewöhnlichen Aufenthalts, Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes.
        Für uns zuständig ist:
      </p>
      <p>
        {legalInfo.aufsichtsbehoerde.name}<br />
        {legalInfo.aufsichtsbehoerde.address}<br />
        <ExternalLink href={legalInfo.aufsichtsbehoerde.url}>{legalInfo.aufsichtsbehoerde.url.replace('https://', '')}</ExternalLink>
      </p>

      <h3>Auskunft, Berichtigung, Löschung und Einschränkung</h3>
      <p>
        Sie haben im Rahmen der geltenden gesetzlichen Bestimmungen jederzeit das Recht auf unentgeltliche Auskunft über Ihre
        gespeicherten personenbezogenen Daten, deren Herkunft und Empfänger und den Zweck der Datenverarbeitung (Art. 15 DSGVO)
        sowie ein Recht auf Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung
        (Art. 18 DSGVO). Hierzu sowie zu weiteren Fragen zum Thema Datenschutz können Sie sich jederzeit an uns wenden.
      </p>

      <h3>Recht auf Datenübertragbarkeit</h3>
      <p>
        Sie haben das Recht, Daten, die wir auf Grundlage Ihrer Einwilligung oder in Erfüllung eines Vertrags automatisiert
        verarbeiten, an sich oder an einen Dritten in einem gängigen, maschinenlesbaren Format aushändigen zu lassen
        (Art. 20 DSGVO).
      </p>

      <h3>SSL- bzw. TLS-Verschlüsselung</h3>
      <p>
        Diese Seite nutzt aus Sicherheitsgründen eine SSL- bzw. TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen
        Sie daran, dass die Adresszeile des Browsers mit „https://“ beginnt und ein Schloss-Symbol angezeigt wird. Bei
        aktivierter Verschlüsselung können die Daten, die Sie an uns übermitteln, nicht von Dritten mitgelesen werden.
      </p>
    </section>

    <section>
      <h2>4. Datenerfassung auf dieser Website</h2>
      <h3>Cookies</h3>
      <p>
        Für Google Tag Manager und Google Analytics setzen wir nur nach Ihrer Einwilligung Analyse-Cookies und ähnliche
        Technologien ein. Ohne Einwilligung werden diese Dienste nicht geladen. Ihre Auswahl können Sie jederzeit über
        den Link „Cookie-Einstellungen“ im Footer ändern.
      </p>
      <p>
        Lediglich beim Anmelden im passwortgeschützten Verwaltungsbereich wird ein technisch notwendiges Sitzungs-Cookie
        („s4f.admin.sid“) gesetzt, um die Anmeldung aufrechtzuerhalten. Es enthält keine persönlichen Angaben, ist nur für
        diese Website gültig und läuft spätestens nach 8 Stunden bzw. beim Abmelden ab. Rechtsgrundlage ist
        § 25 Abs. 2 Nr. 2 TDDDG in Verbindung mit Art. 6 Abs. 1 lit. f DSGVO.
      </p>
      <p>
        Google Tag Manager und Google Analytics werden von Google Ireland Limited, Gordon House, Barrow Street,
        Dublin 4, Irland, betrieben. Dabei können Informationen über Ihre Nutzung dieser Website an Google übermittelt
        und auch in Drittländern verarbeitet werden. Weitere Informationen finden Sie in der
        <ExternalLink href="https://policies.google.com/privacy">Datenschutzerklärung von Google</ExternalLink>.
      </p>

      <h3>Server-Log-Dateien</h3>
      <p>
        Der Webserver erhebt und speichert automatisch Informationen in sogenannten Server-Log-Dateien, die Ihr Browser
        automatisch an uns übermittelt. Dies sind:
      </p>
      <ul>
        <li>Browsertyp und Browserversion</li>
        <li>verwendetes Betriebssystem</li>
        <li>Referrer-URL (zuvor besuchte Seite)</li>
        <li>aufgerufene Seite bzw. Datei</li>
        <li>Uhrzeit der Serveranfrage</li>
        <li>IP-Adresse</li>
      </ul>
      <p>
        Eine Zusammenführung dieser Daten mit anderen Datenquellen wird nicht vorgenommen. Die Erfassung erfolgt auf Grundlage
        von Art. 6 Abs. 1 lit. f DSGVO. Wir haben ein berechtigtes Interesse an der technisch fehlerfreien Darstellung und der
        Sicherheit unserer Website. {logRetentionText}
      </p>

      <h3>Anfrage per E-Mail oder Telefon</h3>
      <p>
        Wenn Sie uns per E-Mail oder Telefon kontaktieren, wird Ihre Anfrage inklusive aller daraus hervorgehenden
        personenbezogenen Daten (Name, Anfrage) zum Zwecke der Bearbeitung Ihres Anliegens bei uns gespeichert und verarbeitet.
        Diese Daten geben wir nicht ohne Ihre Einwilligung weiter.
      </p>
      <p>
        Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre Anfrage mit einem Vertrag
        zusammenhängt, und im Übrigen auf Grundlage unseres berechtigten Interesses an der Bearbeitung von Anfragen
        (Art. 6 Abs. 1 lit. f DSGVO). Die Daten verbleiben bei uns, bis Sie uns zur Löschung auffordern oder der Zweck der
        Speicherung entfällt (z. B. nach abgeschlossener Bearbeitung). Gesetzliche Aufbewahrungsfristen bleiben unberührt.
      </p>
    </section>

    <section>
      <h2>5. Podcast-Folgen und RSS-Feed</h2>
      <p>
        Beim Abspielen einer Folge und beim Laden der Cover ruft Ihr Browser die Dateien von unserem eigenen Medienserver
        ({legalInfo.mediaDomain}) ab, der ebenfalls bei {legalInfo.hosting.name} betrieben wird. Dabei fallen die oben unter
        „Server-Log-Dateien“ beschriebenen Daten an. Es werden keine Abrufstatistiken mit Personenbezug erstellt.
      </p>
      <p>
        Wenn Sie den Podcast über eine Podcast-App oder -Plattform (z. B. Apple Podcasts) abonnieren, ruft diese den RSS-Feed
        und die Mediendateien von unserem Server ab. Für die Datenverarbeitung innerhalb dieser Apps ist der jeweilige Anbieter
        verantwortlich; es gelten dessen Datenschutzbestimmungen.
      </p>
    </section>

    <section>
      <h2>6. Links zu externen Plattformen</h2>
      <p>
        Auf unserer Website verlinken wir auf unsere Profile bei externen Plattformen (z. B. Apple Podcasts, Instagram,
        SoundCloud). Es handelt sich um einfache Links, nicht um eingebettete Inhalte oder Plugins. Daten werden an den
        jeweiligen Anbieter erst übertragen, wenn Sie einen Link anklicken und dessen Website aufrufen. Ab dann gelten die
        Datenschutzbestimmungen des jeweiligen Anbieters.
      </p>
    </section>

    <section>
      <p className="text-xs text-gray-500">Stand: Dezember 2026</p>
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
