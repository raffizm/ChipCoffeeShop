
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiMinus,
  FiPlus,
  FiShoppingBag,
} from 'react-icons/fi';

import { getProductById } from '../services/productService';
import { useCart } from '../hooks/useCart';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        setSuccessMessage('');

        const data = await getProductById(id);

        setProduct(data);
        setQuantity(1);
      } catch (err) {
        console.error('Failed to fetch product:', err);

        setError(
          err.response?.status === 404
            ? 'Product not found.'
            : 'Unable to load product details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const increaseQuantity = () => {
    if (quantity < Number(product.stock)) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (!product || Number(product.stock) <= 0) return;

    addToCart(product, quantity);

    setSuccessMessage(
      'Product successfully added to cart!'
    );
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-dark" role="status" />
        <p className="mt-3">Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5 text-center">
        <h4>{error}</h4>
        <Link to="/" className="btn btn-dark mt-3">
          Back to Products
        </Link>
      </div>
    );
  }

  if (!product) return null;

  const stock = Number(product.stock) || 0;

  return (
    <section className="container py-5">
      <Link to="/" className="text-decoration-none text-secondary">
        &larr; Back to Products
      </Link>

      <div className="row g-5 mt-3">
        <div className="col-lg-6">
          <div className="detail-image">
            <img
              src={
                product.image ||
                'https://placehold.co/800x800?text=No+Image'
              }
              alt={product.name}
              onError={(event) => {
                event.currentTarget.src =
                  'https://placehold.co/800x800?text=No+Image';
              }}
            />
          </div>
        </div>

        <div className="col-lg-6">
          <span className="section-label">
            {product.category}
          </span>

          <h1 className="detail-title mt-3">
            {product.name}
          </h1>

          <h3 className="detail-price mt-4">
            {formatPrice(product.price)}
          </h3>

          <hr className="my-4" />

          <h6>Product Description</h6>

          <p className="text-secondary detail-description">
            {product.description || 'No description available.'}
          </p>

          <div className="mt-4">
            <span className="fw-semibold">Availability: </span>

            {stock > 0 ? (
              <span className="text-success">
                In Stock ({stock} available)
              </span>
            ) : (
              <span className="text-danger">
                Out of Stock
              </span>
            )}
          </div>

          {stock > 0 && (
            <>
              <div className="d-flex align-items-center gap-3 mt-4">
                <strong>Quantity:</strong>

                <div className="d-flex align-items-center border rounded">
                  <button
                    type="button"
                    className="btn"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                  >
                    <FiMinus />
                  </button>

                  <span className="px-3">{quantity}</span>

                  <button
                    type="button"
                    className="btn"
                    onClick={increaseQuantity}
                    disabled={quantity >= stock}
                  >
                    <FiPlus />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-dark px-4 py-3 mt-4 w-100"
                onClick={handleAddToCart}
              >
                <FiShoppingBag className="me-2" />
                Add to Cart
              </button>
            </>
          )}

          {stock <= 0 && (
            <button
              type="button"
              className="btn btn-secondary mt-4 w-100"
              disabled
            >
              Out of Stock
            </button>
          )}

          {successMessage && (
            <div className="alert alert-success mt-3">
              {successMessage}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetail;
