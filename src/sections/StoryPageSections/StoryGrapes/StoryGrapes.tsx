import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import AnimatedText from '../../../components/AnimatedText/AnimatedText';

import './StoryGrapes.css';

const StoryGrapes = () => {
  const { t } = useTranslation();

  return (
    <section className="story-grapes mx-auto max-w-8xl overflow-hidden px-4 lg:px-8">
      {/* LEFT IMAGE */}
      <motion.div
        className="story-grapes-image-wrapper"
        initial={{ opacity: 0, x: -45 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{
          duration: 3,
          delay: 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}>
        <img
          src="/images/StoryPage/grapes/piedmont.webp"
          alt="Piedmont vineyards"
          className="story-grapes-image"
          loading="lazy"
        />
      </motion.div>

      {/* CENTER CONTENT */}
      <div className="story-grapes-content">
        <motion.h2
          className="story-grapes-title font-serif"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: 3.5,
            delay: 0.2,
            ease: [0.22, 1, 0.36, 1],
          }}>
          <span>
            <AnimatedText>{t('storyGrapes.title1')}</AnimatedText>
          </span>

          <span>
            <AnimatedText>{t('storyGrapes.title2')}</AnimatedText>
          </span>

          <span>
            <AnimatedText>
              <em>{t('storyGrapes.title3')}</em>
            </AnimatedText>
          </span>

          <span>
            <AnimatedText>{t('storyGrapes.title4')}</AnimatedText>
          </span>
        </motion.h2>

        <motion.p
          className="story-grapes-text"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{
            duration: 3,
            delay: 1,
            ease: [0.22, 1, 0.36, 1],
          }}>
          <AnimatedText>{t('storyGrapes.description')}</AnimatedText>
        </motion.p>
      </div>

      {/* RIGHT IMAGE */}
      <motion.div
        className="story-grapes-image-wrapper"
        initial={{ opacity: 0, x: 45 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{
          duration: 3,
          delay: 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}>
        <img
          src="/images/StoryPage/grapes/grapes.webp"
          alt="Moscato d'Asti grapes"
          className="story-grapes-image"
          loading="lazy"
        />
      </motion.div>
    </section>
  );
};

export default StoryGrapes;
