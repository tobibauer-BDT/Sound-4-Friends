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

## Rechtliche Hinweise

Impressum, Datenschutz und Barrierefreiheit sind als Entwürfe angelegt. Vor der Veröffentlichung müssen insbesondere Datenschutzangaben und der tatsächliche Stand der Barrierefreiheit ergänzt und geprüft werden. Die Kontaktdaten stehen in `utils/legalInfo.ts`.
