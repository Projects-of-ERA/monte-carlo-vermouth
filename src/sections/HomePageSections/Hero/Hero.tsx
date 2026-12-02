import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import AnimatedText from '../../../components/AnimatedText/AnimatedText';
import { useAgeVerification } from '../../../context/AgeVerificationContext';

import './Hero.css';

const MotionLink = motion.create(Link);

type PosterType = 'mobile' | 'laptop' | 'desktop';

const getPosterType = (): PosterType => {
  if (window.innerWidth <= 768) return 'mobile';
  if (window.innerWidth <= 1536) return 'laptop';
  return 'desktop';
};

const posters: Record<PosterType, string> = {
  mobile: '/images/HomePage/hero/hero-poster_mob.webp',
  laptop: '/images/HomePage/hero/hero-poster_laptop.webp',
  desktop: '/images/HomePage/hero/hero-poster_desk.webp',
};

const Hero = () => {
  const { isAgeVerified } = useAgeVerification();
  const [posterType, setPosterType] = useState<PosterType>(getPosterType);
  const { t } = useTranslation();

  const { pathname } = useLocation();

  const language = pathname.split('/')[1];
  const langPrefix = language === 'fr' || language === 'es' ? `/${language}` : '';

  const titleLines = [
    <>
      <em>{t('hero.title1')}</em> {t('hero.title1Accent')}
    </>,
    <>
      <em>{t('hero.title2')}</em> {t('hero.title2Accent')}
    </>,
    t('hero.title3'),
  ];

  useEffect(() => {
    const handleResize = () => {
      setPosterType(getPosterType());
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <section className="hero relative h-[min(100vh,1080px)] overflow-hidden bg-black text-white">
      <video
        className="hero-video"
        poster={posters[posterType]}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata">
        <source src="/images/HomePage/hero/monte-carlo-vermouth.mp4" type="video/mp4" />
      </video>

      <div className="hero-overlay" />

      <div className="relative z-[2] mx-auto flex h-full max-w-[1450px] items-center px-8">
        <div className="hero-content">
          <motion.h1
            className="hero-title font-serif"
            initial={{ opacity: 0, y: 45 }}
            animate={isAgeVerified ? { opacity: 1, y: 0 } : { opacity: 0, y: 45 }}
            transition={{
              duration: 3.5,
              delay: isAgeVerified ? 0.2 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}>
            {titleLines.map((line, index) => (
              <span
                key={index}
                className={
                  index === 1 ? 'hero-title-offset' : index === 2 ? 'hero-title-last' : ''
                }>
                <AnimatedText>{line}</AnimatedText>
              </span>
            ))}
          </motion.h1>

          <MotionLink
            to={`${langPrefix}/products`}
            className="hero-shop-button"
            initial={{ opacity: 0, y: 30 }}
            animate={isAgeVerified ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{
              duration: 3,
              delay: isAgeVerified ? 1 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}>
            <AnimatedText>{t('hero.button')}</AnimatedText>
          </MotionLink>
        </div>
      </div>
    </section>
  );
};

export default Hero;
