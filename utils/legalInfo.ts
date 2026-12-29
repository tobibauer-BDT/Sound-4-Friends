// Zentrale Angaben für Impressum, Datenschutz und Barrierefreiheit.
// Leere bzw. null-Werte werden auf den Rechtsseiten als offener Punkt markiert.
export const legalInfo = {
  name: 'Tobias Bauer',
  street: 'Ellingstr. 4',
  city: '90449 Nürnberg',
  country: 'Deutschland',
  email: 'office@bauer-dt.de',
  // Zweiter schneller Kontaktweg nach § 5 DDG (in der Regel Telefon) – noch eintragen.
  phone: '',
  // Redaktionell verantwortlich nach § 18 Abs. 2 MStV (Anschrift wie oben).
  redaktionellVerantwortlich: 'Tobias Bauer',
  siteDomain: 'sound4friends.de',
  mediaDomain: 's4f.bauer-dt.de',
  hosting: {
    name: 'Hetzner Online GmbH',
    address: 'Industriestr. 25, 91710 Gunzenhausen, Deutschland',
    privacyUrl: 'https://www.hetzner.com/de/legal/privacy-policy/',
  },
  // Speicherdauer der Server-Logs in Tagen – null, solange nicht geklärt.
  serverLogRetentionDays: null as number | null,
  aufsichtsbehoerde: {
    name: 'Bayerisches Landesamt für Datenschutzaufsicht (BayLDA)',
    address: 'Promenade 18, 91522 Ansbach',
    url: 'https://www.lda.bayern.de',
  },
};
