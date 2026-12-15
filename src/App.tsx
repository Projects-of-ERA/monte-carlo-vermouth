import { Routes, Route } from 'react-router-dom';
import './App.css';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import HomePage from './pages/HomePage/HomePage';
import StoryPage from './pages/StoryPage/StoryPage';
import ScrollToTop from './utils/ScrollToTop';
import VermouthPage from './pages/VermouthPage/VermouthPage';
import MixologyPage from './pages/MixologyPage/MixologyPage';
import ProductsPage from './pages/ProductsPage/ProductsPage';
import NewsPage from './pages/NewsPage/NewsPage';
import ProductsDetailPage from './pages/ProductsDetailPage/ProductsDetailPage';
import NewsDetailPage from './pages/NewsDetailPage/NewsDetailPage';
import LegalPage from './pages/LegalPage/LegalPage';
import SEO from './components/SEO/SEO';
import JsonLd from './components/SEO/JsonLd';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';

import OrderNowButton from './components/OrderNowButton/OrderNowButton';
import CartDrawer from './components/Cart/CartDrawer';
import AgeVerification from './components/AgeVerification/AgeVerification';
import { AgeVerificationProvider } from './context/AgeVerificationContext';

const languages = ['', '/fr', '/es'];

function App() {
  return (
    <div className="site-wrapper">
      <AgeVerificationProvider>
        <ScrollToTop />
        <SEO />
        <JsonLd />

        <Header />

        <Routes>
          {languages.map((prefix) => (
            <Route key={prefix} path={prefix || '/'}>
              <Route index element={<HomePage />} />
              <Route path="story" element={<StoryPage />} />
              <Route path="vermouth" element={<VermouthPage />} />
              <Route path="mixology" element={<MixologyPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="products/:productSlug" element={<ProductsDetailPage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="news/:newsId" element={<NewsDetailPage />} />
              <Route path="legal-notice" element={<LegalPage page="legalNotice" />} />
              <Route path="terms-and-conditions" element={<LegalPage page="terms" />} />
              <Route path="privacy-policy" element={<LegalPage page="privacy" />} />
              <Route path="cookies-policy" element={<LegalPage page="cookies" />} />
            </Route>
          ))}

          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <Footer />

        <OrderNowButton />

        <AgeVerification />

        <CartDrawer />
      </AgeVerificationProvider>
    </div>
  );
}

export default App;
