
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';

import {
  getAdminOrders,
  getAdminOrderById,
} from '../services/orderService';

const Toast = Swal.mixin({
  toast: true,
  position: 'bottom-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  customClass: {
    popup: 'colored-toast',
  },
});

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [reload, setReload] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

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
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Mengambil daftar pesanan
  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);

      try {
        const response = await getAdminOrders({
          page: currentPage,
          per_page: 10,
        });

        setOrders(response.data ?? []);
        setPagination(response.meta ?? null);
      } catch (err) {
        Toast.fire({
          icon: 'error',
          title:
            err.response?.data?.message ||
            'Gagal mengambil data pesanan',
        });
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [currentPage, reload]);

  // Mengambil detail pesanan dan membuka modal
  const openDetailModal = async (id) => {
    setShowModal(true);
    setSelectedOrder(null);
    setDetailLoading(true);

    try {
      const response = await getAdminOrderById(id);
      setSelectedOrder(response);
    } catch (err) {
      setShowModal(false);

      Toast.fire({
        icon: 'error',
        title:
          err.response?.data?.message ||
          'Gagal mengambil detail pesanan',
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  return (
    <div className="container-fluid py-4 admin-page admin-orders-page">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Daftar Pesanan</h3>
          <p className="text-muted mb-0">
            Lihat seluruh pesanan pelanggan.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={() => setReload((prev) => prev + 1)}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Refresh
        </button>
      </div>

      {/* Tabel Pesanan */}
      <div className="card admin-panel-card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle admin-table">
              <thead className="table-light">
                <tr>
                  <th width="60">No</th>
                  <th>Nomor Pesanan</th>
                  <th>Jumlah Item</th>
                  <th>Total Pembayaran</th>
                  <th>Tanggal Pesanan</th>
                  <th width="110">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">
                          Loading...
                        </span>
                      </div>

                      <p className="text-muted mt-2 mb-0">
                        Memuat data pesanan...
                      </p>
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center text-muted py-5"
                    >
                      Belum ada pesanan.
                    </td>
                  </tr>
                ) : (
                  orders.map((order, index) => (
                    <tr key={order.id}>
                      <td>
                        {(currentPage - 1) * 10 + index + 1}
                      </td>

                      <td>
                        <span className="fw-semibold">
                          {order.order_number}
                        </span>
                      </td>

                      <td>
                        {order.items_count ?? 0} item
                      </td>

                      <td className="text-nowrap">
                        {formatRupiah(order.total)}
                      </td>

                      <td className="text-nowrap">
                        {formatDate(order.created_at)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => openDetailModal(order.id)}
                        >
                          <i className="bi bi-eye me-1"></i>
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && pagination && pagination.last_page > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <small className="text-muted">
                Halaman {pagination.current_page} dari{' '}
                {pagination.last_page} ({pagination.total} pesanan)
              </small>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setCurrentPage((prev) => prev - 1)
                  }
                >
                  Sebelumnya
                </button>

                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  disabled={currentPage >= pagination.last_page}
                  onClick={() =>
                    setCurrentPage((prev) => prev + 1)
                  }
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail Pesanan */}
      {showModal && createPortal((
        <div
          className="modal d-block admin-modal"
          tabIndex="-1"
          role="dialog"
          onClick={closeModal}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
            role="document"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content admin-modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Detail Pesanan
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeModal}
                ></button>
              </div>

              <div className="modal-body">
                {detailLoading ? (
                  <div className="text-center py-5">
                    <div
                      className="spinner-border text-primary"
                      role="status"
                    ></div>

                    <p className="text-muted mt-2 mb-0">
                      Memuat detail pesanan...
                    </p>
                  </div>
                ) : selectedOrder ? (
                  <>
                    {/* Informasi Pesanan */}
                    <h6 className="fw-bold mb-3">
                      Informasi Pesanan
                    </h6>

                    <div className="row mb-4">
                      <div className="col-md-6 mb-3">
                        <small className="text-muted">
                          Nomor Pesanan
                        </small>
                        <div className="fw-semibold">
                          {selectedOrder.order_number}
                        </div>
                      </div>

                      <div className="col-md-6 mb-3">
                        <small className="text-muted">
                          Tanggal Pesanan
                        </small>
                        <div className="fw-semibold">
                          {formatDate(selectedOrder.created_at)}
                        </div>
                      </div>
                    </div>

                    <hr />

                    {/* Informasi Customer */}
                    <h6 className="fw-bold mb-3">
                      Informasi Customer
                    </h6>

                    <div className="row mb-4">
                      <div className="col-md-6 mb-3">
                        <small className="text-muted">
                          Nama Customer
                        </small>
                        <div className="fw-semibold">
                          {selectedOrder.customer_name || '-'}
                        </div>
                      </div>

                      <div className="col-md-6 mb-3">
                        <small className="text-muted">
                          Email
                        </small>
                        <div className="fw-semibold">
                          {selectedOrder.customer_email || '-'}
                        </div>
                      </div>

                      <div className="col-md-6 mb-3">
                        <small className="text-muted">
                          Nomor Telepon
                        </small>
                        <div className="fw-semibold">
                          {selectedOrder.customer_phone || '-'}
                        </div>
                      </div>

                      <div className="col-md-6 mb-3">
                        <small className="text-muted">
                          Alamat Pengiriman
                        </small>
                        <div className="fw-semibold">
                          {selectedOrder.shipping_address || '-'}
                        </div>
                      </div>
                    </div>

                    <hr />

                    {/* Detail Produk */}
                    <h6 className="fw-bold mb-3">
                      Detail Produk
                    </h6>

                    <div className="table-responsive">
                      <table className="table table-bordered align-middle admin-table admin-detail-table">
                        <thead className="table-light">
                          <tr>
                            <th>Produk</th>
                            <th>Harga</th>
                            <th>Jumlah</th>
                            <th>Subtotal</th>
                          </tr>
                        </thead>

                        <tbody>
                          {selectedOrder.items?.length > 0 ? (
                            selectedOrder.items.map((item) => (
                              <tr key={item.id}>
                                <td>{item.product_name}</td>
                                <td className="text-nowrap">
                                  {formatRupiah(item.price)}
                                </td>
                                <td>{item.quantity}</td>
                                <td className="text-nowrap">
                                  {formatRupiah(item.subtotal)}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan="4"
                                className="text-center text-muted"
                              >
                                Tidak ada detail produk.
                              </td>
                            </tr>
                          )}
                        </tbody>

                        <tfoot>
                          <tr>
                            <th colSpan="3" className="text-end">
                              Total Pembayaran
                            </th>
                            <th className="text-nowrap">
                              {formatRupiah(selectedOrder.total)}
                            </th>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </>
                ) : (
                  <p className="text-center text-muted py-4">
                    Detail pesanan tidak tersedia.
                  </p>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  );
}

export default Orders;