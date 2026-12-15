import { useParams } from 'react-router-dom';
import { products } from '../../data/products';
import ProductsDetail from './ProductsDetail/ProductsDetail';
import NotFoundPage from '../NotFoundPage/NotFoundPage';

import './ProductsDetail/ProductsDetail.css';

const ProductsDetailPage = () => {
  const { productSlug } = useParams();

  const product = products.find((item) => item.slug === productSlug);

  if (!product) {
    return <NotFoundPage />;
  }

  return (
    <main>
      <ProductsDetail key={product.id} product={product} />
    </main>
  );
};

export default ProductsDetailPage;
