
import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/dashboard');
      const result = response.data.data ?? response.data;

      setDashboard(result);
    } catch (err) {
      console.error('Gagal mengambil data dashboard:', err);

      setError(
        err.response?.data?.message ||
        'Gagal mengambil data dashboard. Silakan coba kembali.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard');

        if (!cancelled) {
          const result = response.data.data ?? response.data;
          setDashboard(result);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Gagal mengambil data dashboard:', err);

          setError(
            err.response?.data?.message ||
            'Gagal mengambil data dashboard. Silakan coba kembali.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value || 0);
  };

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="container py-5 text-center admin-page admin-dashboard-page">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Memuat dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-4 admin-page admin-dashboard-page">
        <div className="alert alert-danger">
          {error}

          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchDashboard}
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="container py-4 admin-page admin-dashboard-page">
        <p>Data dashboard tidak tersedia.</p>
      </div>
    );
  }

  const summaryCards = [
    {
      title: 'Total Produk',
      value: dashboard.total_products,
      icon: 'bi-box-seam',
      color: 'primary',
    },
    {
      title: 'Total Pesanan',
      value: dashboard.total_orders,
      icon: 'bi-cart-check',
      color: 'success',
    },
    {
      title: 'Total Customer',
      value: dashboard.total_customers,
      icon: 'bi-people',
      color: 'info',
    },
  ];

  return (
    <div className="container-fluid py-4 admin-page admin-dashboard-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Admin Dashboard</h2>
          <p className="text-muted mb-0">
            Ringkasan aktivitas toko Chipshop.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={fetchDashboard}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="row g-3 mb-4">
        {summaryCards.map((card) => (
          <div className="col-12 col-sm-6 col-xl-4" key={card.title}>
            <div className="card admin-stat-card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-2">{card.title}</p>
                    <h3 className="fw-bold mb-0">
                      {card.value ?? 0}
                    </h3>
                  </div>

                  <div
                    className={`bg-${card.color} bg-opacity-10 text-${card.color} rounded p-3`}
                  >
                    <i className={`${card.icon} fs-3`}></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT ORDERS */}
      <div className="card admin-panel-card">
        <div className="card-header admin-panel-header py-3">
          <h5 className="fw-bold mb-0">Pesanan Terbaru</h5>
        </div>

        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 admin-table">
              <thead className="table-light">
                <tr>
                  <th className="ps-3">Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Tanggal</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recent_orders?.length > 0 ? (
                  dashboard.recent_orders.map((order) => (
                    <tr key={order.id}>
                      <td className="ps-3 fw-semibold">
                        {order.order_number || `#${order.id}`}
                      </td>

                      <td>{order.customer_name || '-'}</td>

                      <td>{formatRupiah(order.total)}</td>

                      <td>{formatDate(order.created_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center py-4 text-muted"
                    >
                      Belum ada pesanan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;