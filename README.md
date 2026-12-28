# Sound4Friends

Podcast-Website mit Node-/Express-Server, React-Oberfläche und RSS-Feed.

## Start

Node.js 22 oder neuer verwenden:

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

## Docker und Dokploy

Das Docker-Image baut das React-Frontend und startet den Node-Server einschließlich API, RSS und SEO. Lokal:

```sh
docker build -t sound4friends .
docker run --rm -p 3000:3000 sound4friends
```

In Dokploy eine Application mit diesem Repository und Build-Typ **Dockerfile** konfigurieren. Als Domain-Containerport `3000` eintragen; `PORT=3000` ist im Image voreingestellt. `www.sound4friends.de` und `sound4friends.de` separat für dieselbe Anwendung konfigurieren und HTTPS mit gültigen Zertifikaten aktivieren. DNS und Erreichbarkeit von Port 80/443 müssen für die Zertifikatsausstellung passen. Ein veröffentlichter Host-Port ist für das Domain-Routing über Traefik nicht erforderlich.

Die Podcastdaten verwenden `https://sound4friends.de` als kanonische Domain. Beide Hosts sollen erreichbar bleiben, ohne dass die Anwendung selbst weiterleitet. Vor der Umschaltung vorhandene Domainrouten, den bisher veröffentlichten Feed und dessen GUIDs prüfen; das Docker-Setup ändert keine DNS- oder Dokploy-Einstellungen.

**Persistenz:** Ohne Mount verwendet der Container die im Image enthaltenen Daten und Uploads; Änderungen im Container gehen bei einem neuen Deployment verloren. Für dauerhaft gepflegte Daten eine gesicherte JSON-Datei außerhalb des Containers bereitstellen, beispielsweise unter `/app/persistent/podcast.json`, und `PODCAST_DATA_PATH=/app/persistent/podcast.json` setzen. Die Datei vor dem ersten Start aus dem gewünschten Bestand initialisieren und validieren; eine vorhandene Datei dabei nicht überschreiben. Auch ihre `show.siteUrl` und `show.imageUrl` müssen auf die gewünschte Domain zeigen, da sie die Datei im Image vollständig ersetzt.

Sollen Uploads außerhalb des Images liegen, ein vorbereitetes persistentes Verzeichnis nach `/app/Uploads` mounten. Ein Mount verdeckt die im Image enthaltenen Dateien: Vorher alle benötigten Dateien einschließlich Logos und Podcastcover aus dem bestehenden Bestand sichern und in das Verzeichnis übernehmen; vorhandene Daten nicht überschreiben. Leserechte für den Containerbenutzer `node` sicherstellen. Podcastdatei und Uploads regelmäßig extern sichern und die Wiederherstellung testen.

## Datenpflege und Betrieb

Die gemeinsame Quelle für Website, RSS und SEO ist `data/podcast.json`. Änderungen an der Datei werden vom Server beim nächsten Request gelesen; bereits geöffnete Browserseiten müssen neu geladen werden. Alternativ kann `PODCAST_DATA_PATH` auf eine dauerhafte JSON-Datei außerhalb des Deployments zeigen. Diese Datei und das Verzeichnis `Uploads` beim Deployment erhalten und regelmäßig sichern.

Die Adminansicht ist bis zur Einführung einer serverseitigen Authentifizierung **schreibgeschützt**. Der frühere Endpunkt zum Schreiben von RSS und die browserseitige Folgen-/SEO-Speicherung sind nicht mehr aktiv. Die Anwendung ruft n8n nicht mehr auf. Artist-Daten werden aus dem vorhandenen Browser-LocalStorage oder ersatzweise aus den Beispieldaten geladen; dortige Daten bleiben erhalten. Die n8n- und LocalStorage-Folgendaten sowie `datenbank.csv` wurden nicht gelöscht, werden aber nicht mehr als Quelle für Website und Feed verwendet und müssen vor einer manuellen Übernahme separat geprüft werden.

Kanalwerte stehen in `show`, Episoden in `episodes`. Eine Episoden-ID darf nach Veröffentlichung nicht verändert werden, da daraus die dauerhafte RSS-GUID entsteht. `date` ist das bestätigte Veröffentlichungsdatum im Format `YYYY-MM-DD`; `audioBytes` ist die tatsächliche Dateigröße in Bytes. Für den Feed sind eine öffentliche MP3- oder AAC-Datei mit passendem `audioType`, ein gültiges Datum und eine positive Dateigröße erforderlich. `duration` ist optional; wenn bekannt, als `HH:MM:SS` oder `MM:SS` eintragen. Texte und URLs müssen zutreffen; fehlende Werte nicht erfinden.

Der Server prüft die Datenstruktur. Unvollständige oder nicht unterstützte Episoden bleiben im Feed ausgeschlossen und werden im Serverprotokoll mit Grund aufgeführt. Ohne gültige Feed-Episode liefert der Feed HTTP 503. Eine Episode kann trotzdem auf der Website erscheinen. Vor jeder Veröffentlichung müssen Medien-URLs, Inhaltstyp, Byte-Größe sowie HEAD- und Byte-Range-Unterstützung überprüft werden.

Das Kanalcover liegt unter `Uploads/images/podcast-cover.jpg` (1400 × 1400 Pixel, JPEG/RGB, 72 dpi). Apple-konforme Episoden-Cover können optional über `feedImageUrl` hinterlegt werden; sie müssen separat geprüft werden (1400–3000 Pixel, quadratisch). Das normale `imageUrl` bleibt das Cover der Website. Ohne `feedImageUrl` verwendet Apple das Kanalcover.

Aktuell sind die bestätigten Folgen 26 und 27 im Feed. Folgen 28 und 29 besitzen nur WAV-Dateien, die Apple für RSS nicht akzeptiert; sie benötigen jeweils eine separat bereitgestellte MP3- oder AAC-Version und ein bestätigtes Veröffentlichungsdatum. Die vorhandenen Episodenbilder 26 und 27 sind mit 1200 × 1200 Pixeln für Apple-Episodenbilder zu klein und werden deshalb nicht im Feed ausgegeben.

## Feed und Suchmaschinen

- Kanonischer Feed nach dem Deployment: `https://sound4friends.de/feed.rss`; `/rss/feed.rss` leitet dorthin weiter. Bestehende Feed-URLs und GUIDs vor einer Umstellung mit dem tatsächlich veröffentlichten Feed abgleichen.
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
