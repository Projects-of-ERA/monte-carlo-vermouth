import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import AnimatedText from '../../../components/AnimatedText/AnimatedText';
import { instagramPosts } from '../../../data/instagramPosts';

import './Instagram.css';

const MotionLink = motion.create('a');

const Instagram = () => {
  const { t } = useTranslation();

  return (
    <section className="instagram-section overflow-hidden">
      <div className="mx-auto max-w-8xl px-4 lg:px-8">
        {/* PROFILE */}
        <MotionLink
          href="https://www.instagram.com/montecarlo_vermouth/"
          target="_blank"
          rel="noopener noreferrer"
          className="instagram-profile"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{
            duration: 3,
            delay: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}>
          <div className="instagram-logo-wrapper">
            <img
              src="/images/HomePage/instagram/insta-logo.webp"
              alt="Monte Carlo Vermouth"
              className="instagram-logo"
            />

            <div className="instagram-logo-overlay">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="instagram-icon">
                <path
                  fill="currentColor"
                  d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5Zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5ZM17.25 6.5a1.25 1.25 0 1 1-1.25 1.25 1.25 1.25 0 0 1 1.25-1.25Z"
                />
              </svg>
            </div>
          </div>

          <div className="instagram-profile-copy">
            <h2 className="instagram-username">montecarlo_vermouth</h2>

            <p className="instagram-description">
              <AnimatedText>
                {t('instagram.description1')}
                <br className="instagram-description-break" /> {t('instagram.description2')}
              </AnimatedText>
            </p>
          </div>
        </MotionLink>

        {/* POSTS */}
        <div className="instagram-grid">
          {instagramPosts.map((post, index) => (
            <MotionLink
              key={post.id}
              href={post.href}
              target="_blank"
              rel="noopener noreferrer"
              className="instagram-post"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{
                duration: 2.5,
                delay: index * 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}>
              <img src={post.image} alt={post.alt} className="instagram-post-image" />
            </MotionLink>
          ))}
        </div>

        {/* FOLLOW BUTTON */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: 3,
            delay: instagramPosts.length * 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}>
          <a
            href="https://www.instagram.com/montecarlo_vermouth/"
            target="_blank"
            rel="noopener noreferrer"
            className="instagram-follow-button">
            <AnimatedText>{t('instagram.button')}</AnimatedText>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default Instagram;
