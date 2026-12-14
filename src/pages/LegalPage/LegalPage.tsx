import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { useState } from 'react';

import AnimatedText from '../../components/AnimatedText/AnimatedText';
import { legalPages } from '../../data/legalPages';

import type { LegalPageType } from '../../data/legalPages';

import './LegalPage.css';
import LegalContent from './LegalContent/LegalContent';

interface LegalPageProps {
  page: LegalPageType;
}

const LegalPage = ({ page }: LegalPageProps) => {
  const { t } = useTranslation();
  const [isTitleAnimated, setIsTitleAnimated] = useState(false);

  const { accentHeadings } = legalPages[page];

  return (
    <main className={`legal-page ${accentHeadings ? 'legal-page--accent' : ''}`}>
      <div className="mx-auto max-w-8xl px-4 lg:px-8">
        {/* TITLE */}
        <motion.h1
          className="legal-page-title font-serif"
          initial={{ opacity: 0, y: 45 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1,
            ease: [0.22, 1, 0.36, 1],
          }}
          onAnimationComplete={() => setIsTitleAnimated(true)}>
          <AnimatedText>{t(`legalPages.${page}.title`)}</AnimatedText>
        </motion.h1>

        {/* CONTENT */}
        <LegalContent page={page} isTitleAnimated={isTitleAnimated} />
      </div>
    </main>
  );
};

export default LegalPage;
