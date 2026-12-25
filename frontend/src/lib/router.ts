import { useEffect, useState } from 'react';

/** Routes are real URLs (`#/sumber/SRC-KODAM4-RTR`), so any view is shareable. */
export type Route = { path: string; segments: string[] };

const read = (): Route => {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const path = raw.split('?')[0].replace(/\/+$/, '');
  return { path, segments: path ? path.split('/') : [] };
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export function navigate(path: string) {
  const next = `#/${path.replace(/^\/+/, '')}`;
  if (window.location.hash === next) return;
  window.location.hash = next;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
