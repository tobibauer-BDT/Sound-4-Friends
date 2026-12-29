<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1IV-nbFkbhXXymX4wejDKKqJ1jKtAx44W

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Schriftarten

Inter und JetBrains Mono werden lokal aus `public/css/fonts` geladen. Die jeweiligen Lizenztexte liegen dort bei.

## Podcast-Folgen

Die Ausgangsdaten für die Folgen 26–29 stehen in `utils/constants.ts` und verweisen auf die vorhandenen Audio- und Coverdateien. Änderungen im Admin-Bereich bleiben nur während der aktuellen Sitzung erhalten.

Der veröffentlichte Podcast-Feed liegt als statische Datei unter `public/feed.rss` und wird beim Build ins Hauptverzeichnis kopiert. Er verwendet für Folgen 28 und 29 MP3-Dateien; die im Admin-Bereich generierte Vorschau verwendet dagegen die Episodendaten aus `utils/constants.ts`. Änderungen an Folgen oder Metadaten müssen im statischen Feed ebenfalls aktualisiert und neu veröffentlicht werden.

## Admin-Anmeldung

Das Passwort gehört nicht in den Quellcode, nach GitHub oder in eine Vite-Umgebungsvariable. Bewahre das Klartextpasswort in einem Passwortmanager auf und hinterlege auf dem Server ausschließlich seinen Argon2id-Hash und einen zufälligen Sitzungsschlüssel als Umgebungsvariablen. Gib beide Werte nicht weiter.

1. Auf dem Server `npm ci` ausführen und mit `npm run hash-admin-password` den Hash interaktiv erzeugen. Das Passwort wird bei der Eingabe nicht angezeigt.
2. Einen separaten zufälligen Sitzungsschlüssel erzeugen: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Die folgenden Variablen **nur serverseitig** über den Dienstmanager bzw. eine geschützte Environment-Datei außerhalb des Repositorys setzen. Beim Wert für `ADMIN_PASSWORD_HASH` die gesamte Ausgabe des ersten Befehls verwenden. In einer Environment-Datei den Hash in einfache Anführungszeichen setzen, damit `$`-Zeichen nicht interpretiert werden.

   ```text
   ADMIN_PASSWORD_HASH='<Argon2id-Hash>'
   ADMIN_SESSION_SECRET='<zufälliger Sitzungsschlüssel>'
   ADMIN_APP_ORIGIN='https://sound4friends.de'
   ADMIN_SESSION_DIR='/var/lib/sound4friends/admin-sessions'
   ```

4. Das Sitzungsverzeichnis so anlegen, dass ausschließlich der Dienstbenutzer es lesen und schreiben kann (Modus `700`). Die Environment-Datei ebenfalls nur für den Dienstbenutzer lesbar machen. Den Anmeldedienst als dauerhaft laufenden Dienst mit `npm run auth-server` starten. Er lauscht nur auf `127.0.0.1:3002`; der Port kann mit `ADMIN_AUTH_PORT` geändert werden.
5. In die **bestehende** Caddy-Konfiguration der Website eine Weiterleitung für die Authentifizierungs-API aufnehmen. Die bestehenden Website-Regeln müssen erhalten bleiben:

   ```caddyfile
   handle /api/auth/* {
       reverse_proxy 127.0.0.1:3002
   }
   ```

   Die Website muss über HTTPS erreichbar sein. Nach Konfigurationsprüfung und Neustart von Caddy die Anmeldung und Abmeldung unter `/admin` testen. Ein GitHub-Push allein richtet den laufenden Dienst oder Caddy nicht ein.

Für die lokale Entwicklung genügt eine Zeile in der (nicht eingecheckten) Datei `.env.local`, danach `npm run dev`:

```text
ADMIN_PASSWORD='<dein lokales Passwort>'
```

Ein separater Anmeldedienst ist lokal nicht nötig; Sitzungen enden beim Neustart des Dev-Servers. Ohne `ADMIN_PASSWORD` leitet Vite `/api/auth` an `127.0.0.1:3002` weiter, und ohne dort laufenden Dienst bleibt der Adminbereich geschlossen.

Die Website verwendet normale Pfade wie `/admin` und `/episode/<slug>`. Der Webserver muss für direkte Aufrufe dieser Routen `index.html` als SPA-Fallback ausliefern; vorhandene Dateien wie `feed.rss` und `/api/auth/*` dürfen dabei nicht überschrieben werden. Frühere `/#/...`-Links werden im Browser auf die neuen Pfade umgestellt.

**Sicherheitsgrenze:** Die App und ihre bisherigen Admin-Funktionen laufen vollständig im Browser; deren Code ist öffentlich und Änderungen bleiben nur lokal in der Sitzung. Die Anmeldung schützt daher keine serverseitigen Daten. Ein künftig hinzukommendes Backend muss jede geschützte Datenabfrage und Änderung selbst serverseitig autorisieren.

## Rechtliche Hinweise

Impressum, Datenschutz und Barrierefreiheit sind als Entwürfe angelegt. Vor der Veröffentlichung müssen insbesondere Datenschutzangaben und der tatsächliche Stand der Barrierefreiheit ergänzt und geprüft werden. Die Kontaktdaten stehen in `utils/legalInfo.ts`.
