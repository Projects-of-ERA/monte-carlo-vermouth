import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import MixologyDrinks from '../../sections/MixologyPageSections/MixologyDrinks/MixologyDrinks';
import MixologyHero from '../../sections/MixologyPageSections/MixologyHero/MixologyHero';

const MixologyPage = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    const id = decodeURIComponent(hash.slice(1));
    const element = document.getElementById(id);

    if (!element) return;

    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, [hash]);

  return (
    <main>
      <MixologyHero />
      <MixologyDrinks />
    </main>
  );
};

export default MixologyPage;
