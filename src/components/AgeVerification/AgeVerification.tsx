import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAgeVerification } from '../../context/AgeVerificationContext';

import './AgeVerification.css';

const languages = [
  {
    code: 'en',
    flag: '/images/header/languages/en.svg',
    label: 'English',
  },
  {
    code: 'fr',
    flag: '/images/header/languages/fr.svg',
    label: 'Français',
  },
  {
    code: 'es',
    flag: '/images/header/languages/es.svg',
    label: 'Español',
  },
] as const;

type Language = (typeof languages)[number]['code'];

// const COOKIE_NAME = 'montecarlo_age_verified';
// const COOKIE_DAYS = 30;

// const isAgeVerified = () =>
//   document.cookie.split('; ').some((cookie) => cookie === `${COOKIE_NAME}=yes`);

const AgeVerification = () => {
  const { t, i18n } = useTranslation();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  //   const [isVerified, setIsVerified] = useState(isAgeVerified);
  // const [isVerified, setIsVerified] = useState(false);
  const { isAgeVerified, confirmAge } = useAgeVerification();
  const [isRejected, setIsRejected] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);

  const pathLanguage = pathname.split('/')[1];
  const currentLanguage: Language =
    pathLanguage === 'fr' || pathLanguage === 'es' ? pathLanguage : 'en';

  const langPrefix = currentLanguage === 'en' ? '' : `/${currentLanguage}`;

  useEffect(() => {
    // if (isVerified) return;
    if (isAgeVerified) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    const focusableElements = dialog?.querySelectorAll<HTMLButtonElement>('button:not([disabled])');

    focusableElements?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialog) return;

      const buttons = Array.from(
        dialog.querySelectorAll<HTMLButtonElement>('button:not([disabled])'),
      );

      if (!buttons.length) return;

      const first = buttons[0];
      const last = buttons[buttons.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAgeVerified, isRejected]);

  // if (isVerified) return null;
  if (isAgeVerified) return null;

  const changeLanguage = (language: Language) => {
    const segments = pathname.split('/');
    const hasPrefix = segments[1] === 'fr' || segments[1] === 'es';

    const basePath = hasPrefix ? pathname.slice(segments[1].length + 1) || '/' : pathname;

    const nextPath =
      language === 'en' ? basePath : `/${language}${basePath === '/' ? '' : basePath}`;

    void i18n.changeLanguage(language);
    navigate(`${nextPath}${search}${hash}`, { replace: true });
  };

  //   const handleConfirm = () => {
  //     const secure = window.location.protocol === 'https:' ? '; Secure' : '';

  //     document.cookie = `${COOKIE_NAME}=yes; Max-Age=${COOKIE_DAYS * 24 * 60 * 60}; Path=/; SameSite=Lax${secure}`;

  //     setIsVerified(true);
  //   };
  // const handleConfirm = () => {
  //   setIsVerified(true);
  // };
  const handleConfirm = () => {
    confirmAge();
  };

  return (
    <div className="age-verification-overlay">
      <div
        ref={dialogRef}
        className="age-verification-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-verification-title"
        aria-describedby="age-verification-description">
        {/* LANGUAGES */}
        <div className="age-verification-languages" role="group" aria-label="Select language">
          {languages.map(({ code, flag, label }) => (
            <button
              key={code}
              type="button"
              className={`age-verification-language ${currentLanguage === code ? 'is-active' : ''}`}
              onClick={() => changeLanguage(code)}
              aria-label={label}
              aria-pressed={currentLanguage === code}>
              <img src={flag} alt="" aria-hidden="true" />
            </button>
          ))}
        </div>

        {isRejected ? (
          <div className="age-verification-content">
            <h2 id="age-verification-title" className="age-verification-title">
              {t('ageVerification.deniedTitle')}
            </h2>

            <p id="age-verification-description" className="age-verification-description">
              {t('ageVerification.deniedDescription')}
            </p>

            <button
              type="button"
              className="age-verification-back"
              onClick={() => setIsRejected(false)}>
              {t('ageVerification.back')}
            </button>
          </div>
        ) : (
          <div className="age-verification-content">
            <h2 id="age-verification-title" className="age-verification-title">
              {t('ageVerification.title')}
            </h2>

            <div className="age-verification-actions">
              <button
                type="button"
                className="age-verification-action age-verification-yes"
                onClick={handleConfirm}>
                {t('ageVerification.yes')}
              </button>

              <button
                type="button"
                className="age-verification-action age-verification-no"
                onClick={() => setIsRejected(true)}>
                {t('ageVerification.no')}
              </button>
            </div>

            <p id="age-verification-description" className="age-verification-description">
              <Trans
                i18nKey="ageVerification.description"
                components={{
                  legal: <Link to={`${langPrefix}/legal-notice`} />,
                  conditions: <Link to={`${langPrefix}/terms-and-conditions`} />,
                  privacy: <Link to={`${langPrefix}/privacy-policy`} />,
                  cookies: <Link to={`${langPrefix}/cookies-policy`} />,
                }}
              />
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgeVerification;
