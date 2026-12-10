
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FiMinus,
  FiPlus,
  FiTrash2,
  FiShoppingBag,
} from 'react-icons/fi';

import { useCart } from '../hooks/useCart';
import { createOrder } from '../services/orderService';

function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationErrors((prev) => ({
      ...prev,
      [name]: null,
    }));
  };

  const handleCheckout = async (event) => {
    event.preventDefault();

    setLoading(true);
    setErrorMessage('');
    setValidationErrors({});

    const orderData = {
      ...formData,
      items: cartItems.map((item) => ({
        product_id: Number(item.id),
        quantity: Number(item.quantity),
      })),
    };

    try {
      const order = await createOrder(orderData);

      clearCart();

      navigate('/order-confirmation', {
        replace: true,
        state: { order },
      });
    } catch (error) {
      console.error('Checkout failed:', error);

      if (error.response?.status === 422) {
        const errors = error.response.data.errors ?? {};

        setValidationErrors(errors);
        setErrorMessage(
          error.response.data.message ||
          'Please check your checkout information.'
        );
      } else if (error.response?.data?.message) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage(
          'Unable to process your order. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (field) => {
    return validationErrors[field]?.[0] ?? '';
  };

  if (cartItems.length === 0) {
    return (
      <section className="container py-5 text-center">
        <FiShoppingBag
          size={60}
          className="text-secondary mb-3"
        />

        <h2>Your Cart is Empty</h2>

        <p className="text-secondary">
          Looks like you haven't added anything to your cart yet.
        </p>

        <Link to="/" className="btn btn-dark px-4 py-3 mt-3">
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="container py-5">
      <div className="mb-4">
        <h2 className="fw-bold">Shopping Cart</h2>

        <p className="text-secondary">
          You have {cartCount} item(s) in your cart.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="card border-0 shadow-sm mb-3"
            >
              <div className="card-body">
                <div className="row align-items-center g-3">
                  <div className="col-4 col-md-3">
                    <img
                      src={
                        item.image ||
                        'https://placehold.co/300x300?text=No+Image'
                      }
                      alt={item.name}
                      className="img-fluid rounded"
                      style={{
                        width: '100%',
                        aspectRatio: '1 / 1',
                        objectFit: 'cover',
                      }}
                      onError={(event) => {
                        event.currentTarget.src =
                          'https://placehold.co/300x300?text=No+Image';
                      }}
                    />
                  </div>

                  <div className="col-8 col-md-9">
                    <div className="d-flex justify-content-between gap-2">
                      <div>
                        <small className="text-secondary">
                          {item.category}
                        </small>

                        <h5 className="fw-semibold mt-1">
                          {item.name}
                        </h5>

                        <p className="mb-2">
                          {formatPrice(item.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        className="btn btn-link text-danger p-0 align-self-start"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        disabled={loading}
                      >
                        <FiTrash2 size={20} />
                      </button>
                    </div>

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-2">
                      <div className="d-flex align-items-center border rounded">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity - 1
                            )
                          }
                          disabled={
                            loading || item.quantity <= 1
                          }
                        >
                          <FiMinus />
                        </button>

                        <span className="px-3">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            )
                          }
                          disabled={
                            loading ||
                            item.quantity >= Number(item.stock)
                          }
                        >
                          <FiPlus />
                        </button>
                      </div>

                      <strong>
                        {formatPrice(
                          Number(item.price) * item.quantity
                        )}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <Link
            to="/"
            className="text-decoration-none text-dark"
          >
            &larr; Continue Shopping
          </Link>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">
                Order Summary
              </h5>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-secondary">
                  Total Items
                </span>
                <span>{cartCount}</span>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-secondary">
                  Subtotal
                </span>
                <span>{formatPrice(cartTotal)}</span>
              </div>

              <hr />

              <div className="d-flex justify-content-between mb-4">
                <strong>Total</strong>
                <strong className="fs-5">
                  {formatPrice(cartTotal)}
                </strong>
              </div>

              {!showCheckout && (
                <button
                  type="button"
                  className="btn btn-dark w-100 py-3"
                  onClick={() => setShowCheckout(true)}
                >
                  Proceed to Checkout
                </button>
              )}

              {showCheckout && (
                <button
                  type="button"
                  className="btn btn-outline-secondary w-100"
                  onClick={() => setShowCheckout(false)}
                  disabled={loading}
                >
                  Back to Cart
                </button>
              )}

              <small className="text-secondary d-block mt-3 text-center">
                No payment required. Your order will be recorded
                after checkout.
              </small>
            </div>
          </div>
        </div>
      </div>

      {showCheckout && (
        <div className="row mt-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-2">
                  Checkout Information
                </h4>

                <p className="text-secondary mb-4">
                  Please provide your contact and shipping details.
                </p>

                {errorMessage && (
                  <div
                    className="alert alert-danger"
                    role="alert"
                  >
                    {errorMessage}
                  </div>
                )}

                <form onSubmit={handleCheckout}>
                  <div className="mb-3">
                    <label
                      htmlFor="customer_name"
                      className="form-label"
                    >
                      Full Name
                    </label>

                    <input
                      type="text"
                      id="customer_name"
                      name="customer_name"
                      className={`form-control ${
                        getFieldError('customer_name')
                          ? 'is-invalid'
                          : ''
                      }`}
                      value={formData.customer_name}
                      onChange={handleInputChange}
                      required
                      maxLength={255}
                      disabled={loading}
                    />

                    <div className="invalid-feedback">
                      {getFieldError('customer_name')}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label
                      htmlFor="customer_email"
                      className="form-label"
                    >
                      Email Address
                    </label>

                    <input
                      type="email"
                      id="customer_email"
                      name="customer_email"
                      className={`form-control ${
                        getFieldError('customer_email')
                          ? 'is-invalid'
                          : ''
                      }`}
                      value={formData.customer_email}
                      onChange={handleInputChange}
                      required
                      maxLength={255}
                      disabled={loading}
                    />

                    <div className="invalid-feedback">
                      {getFieldError('customer_email')}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label
                      htmlFor="customer_phone"
                      className="form-label"
                    >
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      id="customer_phone"
                      name="customer_phone"
                      className={`form-control ${
                        getFieldError('customer_phone')
                          ? 'is-invalid'
                          : ''
                      }`}
                      value={formData.customer_phone}
                      onChange={handleInputChange}
                      required
                      maxLength={30}
                      disabled={loading}
                    />

                    <div className="invalid-feedback">
                      {getFieldError('customer_phone')}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label
                      htmlFor="shipping_address"
                      className="form-label"
                    >
                      Shipping Address
                    </label>

                    <textarea
                      id="shipping_address"
                      name="shipping_address"
                      className={`form-control ${
                        getFieldError('shipping_address')
                          ? 'is-invalid'
                          : ''
                      }`}
                      rows="4"
                      value={formData.shipping_address}
                      onChange={handleInputChange}
                      required
                      maxLength={2000}
                      disabled={loading}
                    />

                    <div className="invalid-feedback">
                      {getFieldError('shipping_address')}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-dark w-100 py-3"
                    disabled={loading}
                  >
                    {loading
                      ? 'Processing Order...'
                      : 'Place Order'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Cart;