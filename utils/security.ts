import DOMPurify from 'dompurify';

/**
 * BEREINIGUNG (SANITIZATION)
 * Schützt vor Cross-Site-Scripting (XSS) Attacken, indem gefährlicher HTML-Code entfernt wird.
 */

/**
 * Bereinigt HTML-Content und erlaubt nur sichere Tags.
 * Wird für Show Notes und lange Beschreibungen verwendet.
 * @param content Der unsichere HTML-String
 * @returns Bereinigter HTML-String
 */
export const sanitizeHTML = (content: string): string => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'b', 'i', 'em', 'strong', 'ul', 'ol', 'li', 'a', 'h2', 'h3', 'h4', 'blockquote'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'title'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onload', 'onclick', 'onerror']
  });
};

/**
 * Entfernt jegliches HTML aus einem String.
 * Wichtig für Titel, Slugs und Meta-Tags.
 * @param text Der String mit potenziellem HTML
 * @returns Reiner Text
 */
export const stripHTML = (text: string): string => {
   return text.replace(/<[^>]*>?/gm, '');
};


/**
 * VALIDIERUNG
 * Prüft Eingaben auf Korrektheit.
 */

/**
 * Prüft, ob ein String eine gültige URL ist.
 * @param url Die zu prüfende URL
 */
export const isValidURL = (url: string): boolean => {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch (_) {
    return false;
  }
};

/**
 * Prüft, ob ein Slug nur aus erlaubten Zeichen besteht (a-z, 0-9, -).
 * @param slug Der URL-Slug
 */
export const isValidSlug = (slug: string): boolean => {
  const regex = /^[a-z0-9-]+$/;
  return regex.test(slug);
};
