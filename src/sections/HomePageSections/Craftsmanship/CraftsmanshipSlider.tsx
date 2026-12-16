import { Link, useLocation } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import './CraftsmanshipSlider.css';

const cocktails = [
  {
    id: 'monte-carlo-spritz',
    title: 'Monte-Carlo Spritz',
    image: '/images/HomePage/craftsmanship/spritz.webp',
  },
  {
    id: 'cherry-blossom',
    title: 'Cherry Blossom',
    image: '/images/HomePage/craftsmanship/cherry.webp',
  },
  {
    id: 'cote-dazur-cobbler',
    title: 'Côte d’Azur Cobbler',
    image: '/images/HomePage/craftsmanship/cobbler.webp',
  },
  {
    id: 'parlour-game',
    title: 'Parlour Game',
    image: '/images/HomePage/craftsmanship/parlour.webp',
  },
  {
    id: 'pear-drop',
    title: 'Pear Drop',
    image: '/images/HomePage/craftsmanship/pear.webp',
  },
];

const CraftsmanshipSlider = () => {
  const { pathname } = useLocation();

  const language = pathname.split('/')[1];
  const langPrefix = language === 'fr' || language === 'es' ? `/${language}` : '';

  return (
    <div className="craftsmanship-slider">
      <Swiper
        modules={[Navigation]}
        navigation
        loop
        spaceBetween={24}
        slidesPerView={1}
        speed={1200}
        breakpoints={{
          768: {
            slidesPerView: 2,
            spaceBetween: 24,
          },
          1200: {
            slidesPerView: 3,
            spaceBetween: 24,
          },
        }}>
        {cocktails.map((cocktail) => (
          <SwiperSlide key={cocktail.id}>
            <Link to={`${langPrefix}/mixology#${cocktail.id}`} className="cocktail-card">
              <div className="cocktail-image-wrapper">
                <img src={cocktail.image} alt={cocktail.title} className="cocktail-image" />
              </div>

              <h3 className="cocktail-title">{cocktail.title}</h3>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default CraftsmanshipSlider;
