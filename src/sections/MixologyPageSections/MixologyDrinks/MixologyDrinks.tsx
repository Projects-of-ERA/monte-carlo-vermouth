import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import AnimatedText from '../../../components/AnimatedText/AnimatedText';
import { cocktails } from '../../../data/cocktails';

import './MixologyDrinks.css';

const MixologyDrinks = () => {
  const { t, i18n } = useTranslation();

  return (
    <section className="mixology-drinks overflow-hidden">
      <div className="mx-auto max-w-8xl px-4 lg:px-8">
        {/* HEADER */}
        <div className="mixology-drinks-header">
          <motion.h2
            className="mixology-drinks-title font-serif"
            initial={{ opacity: 0, y: 45 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{
              duration: 3.5,
              ease: [0.22, 1, 0.36, 1],
            }}>
            <span>
              <AnimatedText>
                <em>{t('mixologyDrinks.title1')}</em>
                {i18n.language === 'fr' ? '' : ' '}
                {t('mixologyDrinks.title1Accent')}
              </AnimatedText>
            </span>

            <span>
              <AnimatedText>
                <em>{t('mixologyDrinks.title2')}</em> {t('mixologyDrinks.title2Accent')}
              </AnimatedText>
            </span>
          </motion.h2>
        </div>

        {/* DRINKS CONTENT */}
        <div className="mixology-drinks-list">
          {cocktails.map((cocktail, index) => {
            const isReversed = index % 2 !== 0;

            return (
              <div
                key={cocktail.id}
                id={cocktail.id}
                className={`mixology-drink ${isReversed ? 'is-reversed' : ''}`}>
                {/* DRINK TITLE */}
                <motion.h3
                  className="mixology-drink-name font-serif"
                  initial={{ opacity: 0, y: 45 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 3,
                    delay: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}>
                  {cocktail.title}
                </motion.h3>

                {/* DRINK CONTENT */}
                <div className="mixology-drink-grid">
                  {/* TEXT */}
                  <motion.div
                    className="mixology-drink-content"
                    initial={{ opacity: 0, y: 45 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 3,
                      delay: 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    }}>
                    <p className="mixology-drink-description">
                      <AnimatedText>{t(cocktail.descriptionKey)}</AnimatedText>
                    </p>

                    {/* RECIPE */}
                    <div className="mixology-drink-info">
                      <h4 className="mixology-drink-info-title">
                        <AnimatedText>{t('mixologyDrinks.recipeTitle')}</AnimatedText>
                      </h4>

                      <ul className="mixology-drink-recipe">
                        {cocktail.recipeKeys.map((ingredientKey) => (
                          <li key={ingredientKey}>
                            <AnimatedText>{t(ingredientKey)}</AnimatedText>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* METHOD */}
                    <div className="mixology-drink-info">
                      <h4 className="mixology-drink-info-title">
                        <AnimatedText>{t('mixologyDrinks.methodTitle')}</AnimatedText>
                      </h4>

                      <p className="mixology-drink-method">
                        <AnimatedText>{t(cocktail.methodKey)}</AnimatedText>
                      </p>
                    </div>
                  </motion.div>

                  {/* IMAGE */}
                  <motion.div
                    className="mixology-drink-image-wrapper"
                    initial={{ opacity: 0, y: 45 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 3,
                      delay: 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    }}>
                    <img
                      src={cocktail.image}
                      alt={cocktail.title}
                      className="mixology-drink-image"
                      loading="lazy"
                    />
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MixologyDrinks;
