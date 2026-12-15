import { useEffect } from 'react';
import { BRAND } from '../../config/brand';

interface DocumentMetaOptions {
  title: string;
  description: string;
}

export function useDocumentMeta({ title, description }: DocumentMetaOptions): void {
  useEffect(() => {
    const formattedTitle = title.includes(BRAND.name)
      ? title
      : `${title} | ${BRAND.meta.titleSuffix}`;
    document.title = formattedTitle;

    const setMeta = (selector: string, attrName: 'name' | 'property', attrVal: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', formattedTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  }, [title, description]);
}
