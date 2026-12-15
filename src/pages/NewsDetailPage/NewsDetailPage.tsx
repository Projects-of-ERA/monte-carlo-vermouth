import { useLocation, useParams } from 'react-router-dom';
// import { useTranslation } from 'react-i18next';
import NotFoundPage from '../NotFoundPage/NotFoundPage';
import NewsDetail from './NewsDetails/NewsDetail';

import { news } from '../../data/news';
import './NewsDetails/NewsDetail.css';

const NewsDetailPage = () => {
  const { newsId } = useParams();
  const { pathname } = useLocation();
  // const { t } = useTranslation();

  const language = pathname.split('/')[1];
  const langPrefix = language === 'fr' || language === 'es' ? `/${language}` : '';

  const currentIndex = news.findIndex((item) => item.id === newsId);
  const article = news[currentIndex];

  if (!article) {
    return <NotFoundPage />;
  }

  const previousArticle = news[currentIndex - 1] ?? null;
  const nextArticle = news[currentIndex + 1] ?? null;

  return (
    <main>
      <NewsDetail
        key={article.id}
        article={article}
        previousArticle={previousArticle}
        nextArticle={nextArticle}
        langPrefix={langPrefix}
      />
    </main>
  );
};

export default NewsDetailPage;
