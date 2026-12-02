import { useEffect } from 'react';

const SITE = 'Meesho';
const DEFAULT_TITLE = 'Online Shopping Site for Fashion, Electronics, Home & More | Meesho';
const DEFAULT_DESCRIPTION =
  'Meesho — shop fashion, home, beauty, jewellery and electronics online at great prices.';

function setMeta(name, content) {
  let tag = document.head.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/** Sets the document title and meta description for the current page. */
export function usePageMeta(title, description = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : DEFAULT_TITLE;
    setMeta('description', description);
  }, [title, description]);
}
