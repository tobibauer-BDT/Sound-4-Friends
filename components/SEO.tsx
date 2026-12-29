import React, { useEffect } from 'react';
import { usePodcast } from '../contexts/PodcastContext';

interface SEOProps {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
  slug?: string;
  path?: string;
  jsonLd?: Record<string, any>;
}

export const SEO: React.FC<SEOProps> = ({ title, description, image, type = 'website', slug = '', path, jsonLd }) => {
  const { meta } = usePodcast();
  const siteUrl = meta.siteUrl.replace(/\/$/, ''); // remove trailing slash
  
  // Construct absolute URL for the page
  const fullUrl = path ? `${siteUrl}${path}` : slug ? `${siteUrl}/episode/${slug}` : siteUrl;
  
  // Resolve image url (handle relative paths)
  let imageUrl = image || meta.imageUrl;
  if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
      imageUrl = `${siteUrl}/${imageUrl.replace(/^\//, '')}`;
  }

  useEffect(() => {
    // 1. Title
    document.title = title;

    // 2. Helper to set/create meta tags
    const setMeta = (name: string, content: string, attribute = 'name') => {
        if (!content) return;
        let element = document.querySelector(`meta[${attribute}="${name}"]`);
        if (!element) {
            element = document.createElement('meta');
            element.setAttribute(attribute, name);
            document.head.appendChild(element);
        }
        element.setAttribute('content', content);
    };

    // Standard Description
    setMeta('description', description);
    
    // Open Graph
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:type', type, 'property');
    setMeta('og:url', fullUrl, 'property');
    setMeta('og:locale', 'de_DE', 'property');
    if (imageUrl) setMeta('og:image', imageUrl, 'property');
    setMeta('og:image:type', 'image/jpeg', 'property');
    setMeta('og:image:alt', `${title} – sound4friends`, 'property');
    setMeta('og:site_name', meta.title, 'property');

    // Twitter
    setMeta('twitter:card', 'summary_large_image', 'name');
    setMeta('twitter:url', fullUrl, 'name');
    setMeta('twitter:title', title, 'name');
    setMeta('twitter:description', description, 'name');
    if (imageUrl) setMeta('twitter:image', imageUrl, 'name');
    setMeta('twitter:image:alt', `${title} – sound4friends`, 'name');

    // Canonical
    let linkCanon = document.querySelector('link[rel="canonical"]');
    if (!linkCanon) {
        linkCanon = document.createElement('link');
        linkCanon.setAttribute('rel', 'canonical');
        document.head.appendChild(linkCanon);
    }
    linkCanon.setAttribute('href', fullUrl);

    // 3. JSON-LD Structured Data
    if (jsonLd) {
        let script = document.querySelector('script[id="json-ld-data"]');
        if (!script) {
            script = document.createElement('script');
            script.setAttribute('type', 'application/ld+json');
            script.setAttribute('id', 'json-ld-data');
            document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(jsonLd);
    } else {
        document.getElementById('json-ld-data')?.remove();
    }

  }, [title, description, image, type, fullUrl, imageUrl, jsonLd, meta.title]);

  return null;
};
