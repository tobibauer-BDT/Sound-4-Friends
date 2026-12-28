# Sound4Friends

Podcast-Website mit Node-/Express-Server, React-Oberfläche und RSS-Feed.

## Start

Node.js 20.6 oder neuer verwenden:

```sh
npm ci
npm run dev
```

Entwicklung: `http://localhost:3000`. Für Produktion:

Der Entwicklungsserver startet bei Änderungen an Serverdateien automatisch neu. Falls noch eine ältere Instanz läuft oder die Seite HTML statt Podcastdaten erhält, diese Instanz beenden und `npm run dev` erneut ausführen.

```sh
npm run build
npm start
```

`PORT` ändert den Standardport 3000. Der Node-Server muss im Betrieb laufen; `vite preview` allein stellt Feed, Daten-API und serverseitige Metadaten nicht bereit. HTTPS und die öffentliche Domain werden vom Deployment bzw. Reverse Proxy bereitgestellt.

## Datenpflege und Betrieb

Die gemeinsame Quelle für Website, RSS und SEO ist `data/podcast.json`. Änderungen an der Datei werden vom Server beim nächsten Request gelesen; bereits geöffnete Browserseiten müssen neu geladen werden. Alternativ kann `PODCAST_DATA_PATH` auf eine dauerhafte JSON-Datei außerhalb des Deployments zeigen. Diese Datei und das Verzeichnis `Uploads` beim Deployment erhalten und regelmäßig sichern.

Die Adminansicht ist bis zur Einführung einer serverseitigen Authentifizierung **schreibgeschützt**. Der frühere Endpunkt zum Schreiben von RSS und die browserseitige Folgen-/SEO-Speicherung sind nicht mehr aktiv. Die n8n- und LocalStorage-Folgendaten sowie `datenbank.csv` wurden nicht gelöscht, werden aber nicht mehr als Quelle für Website und Feed verwendet. Der bestehende n8n-Endpunkt war bei der Datenprüfung wegen eines Zertifikatsfehlers nicht erreichbar; dortige Daten müssen vor einer manuellen Übernahme separat geprüft werden.

Kanalwerte stehen in `show`, Episoden in `episodes`. Eine Episoden-ID darf nach Veröffentlichung nicht verändert werden, da daraus die dauerhafte RSS-GUID entsteht. `date` ist das bestätigte Veröffentlichungsdatum im Format `YYYY-MM-DD`; `audioBytes` ist die tatsächliche Dateigröße in Bytes. Für den Feed sind eine öffentliche MP3- oder AAC-Datei mit passendem `audioType`, ein gültiges Datum und eine positive Dateigröße erforderlich. `duration` ist optional; wenn bekannt, als `HH:MM:SS` oder `MM:SS` eintragen. Texte und URLs müssen zutreffen; fehlende Werte nicht erfinden.

Der Server prüft die Datenstruktur. Unvollständige oder nicht unterstützte Episoden bleiben im Feed ausgeschlossen und werden im Serverprotokoll mit Grund aufgeführt. Ohne gültige Feed-Episode liefert der Feed HTTP 503. Eine Episode kann trotzdem auf der Website erscheinen. Vor jeder Veröffentlichung müssen Medien-URLs, Inhaltstyp, Byte-Größe sowie HEAD- und Byte-Range-Unterstützung überprüft werden.

Das Kanalcover liegt unter `Uploads/images/podcast-cover.jpg` (1400 × 1400 Pixel, JPEG/RGB, 72 dpi). Apple-konforme Episoden-Cover können optional über `feedImageUrl` hinterlegt werden; sie müssen separat geprüft werden (1400–3000 Pixel, quadratisch). Das normale `imageUrl` bleibt das Cover der Website. Ohne `feedImageUrl` verwendet Apple das Kanalcover.

Aktuell sind die bestätigten Folgen 26 und 27 im Feed. Folgen 28 und 29 besitzen nur WAV-Dateien, die Apple für RSS nicht akzeptiert; sie benötigen jeweils eine separat bereitgestellte MP3- oder AAC-Version und ein bestätigtes Veröffentlichungsdatum. Die vorhandenen Episodenbilder 26 und 27 sind mit 1200 × 1200 Pixeln für Apple-Episodenbilder zu klein und werden deshalb nicht im Feed ausgegeben.

## Feed und Suchmaschinen

- Feed: `https://sound4friends.de/feed.rss`; `/rss/feed.rss` leitet dorthin weiter.
- Sitemap: `/sitemap.xml`; Crawler-Hinweise: `/robots.txt`.
- Episodenseiten: `/episode/<id>`. Bisherige `/#/episode/<id>`-Links funktionieren über eine clientseitige Weiterleitung.
- Kanal und Episoden liefern serverseitig HTML-Inhalte, Canonical-, Social- und JSON-LD-Metadaten. Die Linkvorschau nutzt ein eigenes JPEG unter `/og/home.jpg` bzw. `/og/episode/<id>.jpg` (1200 × 630). Das Cover in der Seite und im Feed bleibt davon getrennt. Suchmaschinenindexierung und Erwähnungen durch KI-Systeme sind nicht garantiert. Nach einer Änderung muss der Facebook- bzw. WhatsApp-Cache der URL erneut abgefragt werden.

Vor der Einreichung muss der öffentliche Feed einschließlich Cover und Audio nach dem Deployment in Apple Podcasts Connect validiert werden. Insbesondere tatsächliche Erreichbarkeit, Rechte, Kanalbeschreibung und optionale Kontaktangaben sind vom Betreiber zu prüfen.

## Überprüfung

```sh
npm run lint
npm test
npm run build
```

Die Tests prüfen unter anderem XML-Escaping, stabile GUIDs, Enclosures, Ausschluss unvollständiger Episoden sowie serverseitige SEO-Ausgabe.
