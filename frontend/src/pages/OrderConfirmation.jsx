
import { Link, useLocation, Navigate } from 'react-router-dom';
import { FiCheckCircle, FiPackage } from 'react-icons/fi';

function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  // Halaman ini membutuhkan data order dari proses checkout.
  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5 text-center">
              <FiCheckCircle
                size={70}
                className="text-success mb-3"
              />

              <h2 className="fw-bold">
                Order Successfully Placed!
              </h2>

              <p className="text-secondary mb-4">
                Thank you for your purchase. Your order has
                been successfully recorded.
              </p>

              <div className="bg-light rounded p-3 mb-4">
                <small className="text-secondary d-block mb-1">
                  Order Number
                </small>

                <h5 className="fw-bold mb-0">
                  {order.order_number}
                </h5>
              </div>

              <div className="text-start">
                <h5 className="fw-bold mb-3">
                  <FiPackage className="me-2" />
                  Order Details
                </h5>

                {order.items?.map((item) => (
                  <div
                    key={item.id}
                    className="d-flex justify-content-between gap-3 mb-3"
                  >
                    <div>
                      <div className="fw-semibold">
                        {item.product_name}
                      </div>

                      <small className="text-secondary">
                        {item.quantity} x {formatPrice(item.price)}
                      </small>
                    </div>

                    <strong>
                      {formatPrice(item.subtotal)}
                    </strong>
                  </div>
                ))}

                <hr />

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary">
                    Order Status
                  </span>

                  <span className="badge bg-warning text-dark">
                    {order.status}
                  </span>
                </div>

                <div className="d-flex justify-content-between">
                  <strong>Total</strong>

                  <strong className="fs-5">
                    {formatPrice(order.total)}
                  </strong>
                </div>
              </div>

              <div className="alert alert-info text-start mt-4">
                No payment is required at this stage.
                Please keep your order number for reference.
              </div>

              <Link
                to="/"
                className="btn btn-dark w-100 py-3 mt-2"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrderConfirmation;
