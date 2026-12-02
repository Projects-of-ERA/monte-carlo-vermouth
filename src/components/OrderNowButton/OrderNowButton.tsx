import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import AnimatedText from '../AnimatedText/AnimatedText';

import './OrderNowButton.css';

const OrderNowButton = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const language = pathname.split('/')[1];
  const langPrefix = language === 'fr' || language === 'es' ? `/${language}` : '';

  return (
    <Link to={`${langPrefix}/products`} className="order-now-button">
      <img
        src="/images/aside/order-now-icon.svg"
        alt=""
        aria-hidden="true"
        className="order-now-icon"
      />

      <span className="order-now-text">
        <AnimatedText>{t('orderNow.button')}</AnimatedText>
      </span>
    </Link>
  );
};

export default OrderNowButton;
