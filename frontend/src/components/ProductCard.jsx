import { Link } from 'react-router-dom';

function ProductCard({ product }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="text-decoration-none text-dark"
    >
      <div className="product-card">
        <div className="product-image">
          <img
            src={
              product.image ||
              'https://placehold.co/600x600?text=No+Image'
            }
            alt={product.name}
            onError={(event) => {
              event.currentTarget.src =
                'https://placehold.co/600x600?text=No+Image';
            }}
          />
        </div>

        <div className="pt-3">
          <p className="product-category">
            {product.category}
          </p>

          <h6 className="product-name">
            {product.name}
          </h6>

          <p className="product-price">
            {formatPrice(product.price)}
          </p>

          <small className="text-secondary">
            Stock: {product.stock}
          </small>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;