import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

// Remonte en haut à chaque changement de chemin. Une ancre qui disparaît sur
// place (page suivante des commentaires, ouverts par `#comments`) ne compte
// pas : la liste gère elle-même sa position.
const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  const previousPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    const isSamePath = previousPathnameRef.current === pathname;
    previousPathnameRef.current = pathname;

    if (!hash && !isSamePath) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
