import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import './NotFoundPage.css';

const NotFoundPage = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const language = pathname.split('/')[1];
  const langPrefix = language === 'fr' || language === 'es' ? `/${language}` : '';

  return (
    <main className="not-found-page">
      <div className="not-found-content">
        <h1 className="not-found-title">404</h1>

        <p className="not-found-description">{t('notFound.description')}</p>

        <Link to={langPrefix || '/'} className="not-found-button">
          {t('notFound.backHome')}
        </Link>
      </div>
    </main>
  );
};

export default NotFoundPage;
