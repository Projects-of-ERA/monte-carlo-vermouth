import { Trans, useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

import AnimatedText from '../../../components/AnimatedText/AnimatedText';

import type { LegalPageType } from '../../../data/legalPages';

interface LegalBlock {
  type: 'heading' | 'subheading' | 'paragraph' | 'list';
  text?: string;
  items?: string[];
}

interface LegalContentProps {
  page: LegalPageType;
  isTitleAnimated: boolean;
}

const getAnimation = (isTitleAnimated: boolean) => ({
  initial: { opacity: 0, y: 15 },
  whileInView: isTitleAnimated ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 },
  viewport: { once: true, amount: 0.4 },
  transition: {
    duration: 1.5,
    ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  },
});

const LegalContent = ({ page, isTitleAnimated }: LegalContentProps) => {
  const { t } = useTranslation();

  const { pathname } = useLocation();

  const language = pathname.split('/')[1];
  const langPrefix = language === 'fr' || language === 'es' ? `/${language}` : '';

  const animation = getAnimation(isTitleAnimated);

  const blocks = t(`legalPages.${page}.blocks`, {
    returnObjects: true,
  }) as LegalBlock[];

  if (!Array.isArray(blocks)) return null;

  const renderText = (key: string) => (
    <AnimatedText>
      <Trans
        i18nKey={key}
        components={{
          site: (
            <a href="https://montecarlovermouth.com/" target="_blank" rel="noopener noreferrer" />
          ),
          email: <a href="mailto:info@montecarlovermouth.com" />,
          strong: <strong />,
          privacyPolicy: <Link to={`${langPrefix}/privacy-policy`} />,
          generator: (
            <a
              href="https://www.freeprivacypolicy.com/free-cookies-policy-generator/"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          privacyGuide: (
            <a
              href="https://www.freeprivacypolicy.com/blog/sample-privacy-policy-template/#Use_Of_Cookies_And_Tracking"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          chrome: (
            <a
              href="https://support.google.com/accounts/answer/32050"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          microsoft: (
            <a
              href="http://support.microsoft.com/kb/278835"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          firefox: (
            <a
              href="https://support.mozilla.org/en-US/kb/delete-cookies-remove-info-websites-stored"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          safari: (
            <a
              href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          cookiesGuide: (
            <a
              href="https://www.freeprivacypolicy.com/blog/cookies/"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
        }}
      />
    </AnimatedText>
  );

  return (
    <div className="legal-page-body">
      {blocks.map((block, index) => {
        const key = `legalPages.${page}.blocks.${index}`;

        switch (block.type) {
          case 'heading':
            return (
              <motion.h2 key={index} className="legal-page-heading" {...animation}>
                {renderText(`${key}.text`)}
              </motion.h2>
            );

          case 'subheading':
            return (
              <motion.h3 key={index} className="legal-page-subheading" {...animation}>
                {renderText(`${key}.text`)}
              </motion.h3>
            );

          case 'paragraph':
            return (
              <motion.p key={index} className="legal-page-paragraph" {...animation}>
                {renderText(`${key}.text`)}
              </motion.p>
            );

          case 'list':
            return (
              <motion.ul key={index} className="legal-page-list" {...animation}>
                {block.items?.map((_, itemIndex) => (
                  <li key={itemIndex}>{renderText(`${key}.items.${itemIndex}`)}</li>
                ))}
              </motion.ul>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};

export default LegalContent;
