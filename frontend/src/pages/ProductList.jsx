
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';

import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/productService';

// Konfigurasi notifikasi SweetAlert2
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

const initialForm = {
  name: '',
  description: '',
  price: '',
  image: null,
  category: '',
  stock: '',
};

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [previewImage, setPreviewImage] = useState('');
  const [reload, setReload] = useState(0);

  // Mengambil daftar produk
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);

      try {
        const response = await getAdminProducts({
          search,
          page: currentPage,
          per_page: 10,
        });

        setProducts(response.data ?? []);
        setPagination(response.meta ?? null);
      } catch (err) {
        Toast.fire({
          icon: 'error',
          title:
            err.response?.data?.message ||
            'Gagal mengambil data produk',
        });
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [search, currentPage, reload]);

  // Membersihkan preview URL ketika modal ditutup atau preview berubah
  useEffect(() => {
    return () => {
      if (previewImage?.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  // Format Rupiah
  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Membuka modal tambah produk
  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(initialForm);
    setPreviewImage('');
    setFormError('');
    setShowModal(true);
  };

  // Membuka modal edit produk
  const openEditModal = (product) => {
    setEditingProduct(product);

    setForm({
      name: product.name ?? '',
      description: product.description ?? '',
      price: product.price ?? '',
      image: null,
      category: product.category ?? '',
      stock: product.stock ?? '',
    });

    setPreviewImage(product.image ?? '');
    setFormError('');
    setShowModal(true);
  };

  // Menutup modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingProduct(null);
    setForm(initialForm);
    setPreviewImage('');
    setFormError('');
  };

  // Mengubah nilai input form
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'image') {
      const file = files?.[0];

      if (!file) return;

      // Validasi ukuran maksimal 2 MB
      if (file.size > 2 * 1024 * 1024) {
        setFormError('Ukuran gambar maksimal 2 MB.');
        e.target.value = '';
        return;
      }

      // Validasi tipe gambar
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
      ];

      if (!allowedTypes.includes(file.type)) {
        setFormError(
          'Format gambar harus JPG, JPEG, PNG, atau WEBP.'
        );
        e.target.value = '';
        return;
      }

      setFormError('');

      setForm((prev) => ({
        ...prev,
        image: file,
      }));

      setPreviewImage(URL.createObjectURL(file));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menyimpan produk baru atau perubahan produk
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      image: form.image,
      category: form.category.trim(),
      stock: Number(form.stock),
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);

        Toast.fire({
          icon: 'success',
          title: 'Produk berhasil diperbarui',
        });
      } else {
        await createProduct(productData);

        Toast.fire({
          icon: 'success',
          title: 'Produk berhasil ditambahkan',
        });
      }

      setShowModal(false);
      setEditingProduct(null);
      setForm(initialForm);
      setPreviewImage('');
      setCurrentPage(1);
      setReload((prev) => prev + 1);
    } catch (err) {
      if (err.response?.status === 422) {
        const errors = err.response.data.errors;
        const firstError = Object.values(errors ?? {})[0]?.[0];

        setFormError(
          firstError || 'Periksa kembali data produk.'
        );
      } else {
        Toast.fire({
          icon: 'error',
          title:
            err.response?.data?.message ||
            'Gagal menyimpan produk',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  // Menghapus produk
  const handleDelete = async (product) => {
    const result = await Swal.fire({
      title: 'Hapus Produk?',
      text: `Apakah kamu yakin ingin menghapus "${product.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await deleteProduct(product.id);

      Toast.fire({
        icon: 'success',
        title: 'Produk berhasil dihapus',
      });

      if (products.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        setReload((prev) => prev + 1);
      }
    } catch (err) {
      Toast.fire({
        icon: 'error',
        title:
          err.response?.data?.message ||
          'Gagal menghapus produk',
      });
    }
  };

  // Pencarian produk
  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="container-fluid py-4 admin-page admin-products-page">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Manajemen Produk</h3>
          <p className="text-muted mb-0">
            Kelola data produk ChipCoffee Shop.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Tambah Produk
        </button>
      </div>

      {/* Pencarian */}
      <div className="card admin-panel-card mb-4">
        <div className="card-body">
          <form
            onSubmit={handleSearch}
            className="d-flex gap-2"
          >
            <input
              type="text"
              className="form-control"
              placeholder="Cari nama atau kategori produk..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />

            <button
              type="submit"
              className="btn btn-primary"
            >
              Cari
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setCurrentPage(1);
              }}
            >
              Reset
            </button>
          </form>
        </div>
      </div>

      {/* Tabel Produk */}
      <div className="card admin-panel-card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle admin-table">
              <thead className="table-light">
                <tr>
                  <th width="60">No</th>
                  <th width="100">Gambar</th>
                  <th>Nama Produk</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Stok</th>
                  <th width="150">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">
                          Loading...
                        </span>
                      </div>
                      <p className="text-muted mt-2 mb-0">
                        Memuat data produk...
                      </p>
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center text-muted py-5"
                    >
                      Produk tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  products.map((product, index) => (
                    <tr key={product.id}>
                      <td>
                        {(currentPage - 1) * 10 + index + 1}
                      </td>

                      <td>
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            style={{
                              width: '65px',
                              height: '65px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div
                            className="bg-light rounded d-flex align-items-center justify-content-center"
                            style={{
                              width: '65px',
                              height: '65px',
                            }}
                          >
                            <i className="bi bi-image text-muted fs-4"></i>
                          </div>
                        )}
                      </td>

                      <td>
                        <div className="fw-semibold">
                          {product.name}
                        </div>
                        <small className="text-muted">
                          {product.description || '-'}
                        </small>
                      </td>

                      <td>{product.category}</td>

                      <td className="text-nowrap">
                        {formatRupiah(product.price)}
                      </td>

                      <td>{product.stock}</td>

                      <td>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-warning"
                            title="Edit produk"
                            onClick={() => openEditModal(product)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            title="Hapus produk"
                            onClick={() => handleDelete(product)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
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
                {pagination.last_page}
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

      {/* Modal Tambah / Edit Produk */}
      {showModal && createPortal((
        <div
          className="modal show d-block admin-modal"
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content admin-modal-content">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {editingProduct
                      ? 'Edit Produk'
                      : 'Tambah Produk'}
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModal}
                    disabled={saving}
                  ></button>
                </div>

                <div className="modal-body">
                  {formError && (
                    <div className="alert alert-danger">
                      {formError}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label">
                      Nama Produk
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Masukkan nama produk"
                      maxLength="255"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Deskripsi
                    </label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows="3"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Masukkan deskripsi produk"
                    ></textarea>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Harga
                      </label>
                      <input
                        type="number"
                        name="price"
                        className="form-control"
                        value={form.price}
                        onChange={handleChange}
                        placeholder="Contoh: 25000"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Stok
                      </label>
                      <input
                        type="number"
                        name="stock"
                        className="form-control"
                        value={form.stock}
                        onChange={handleChange}
                        placeholder="Masukkan stok"
                        min="0"
                        step="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Kategori
                    </label>
                    <input
                      type="text"
                      name="category"
                      className="form-control"
                      value={form.category}
                      onChange={handleChange}
                      placeholder="Contoh: Minuman"
                      maxLength="255"
                      required
                    />
                  </div>

                  {/* Upload Gambar */}
                  <div className="mb-3">
                    <label className="form-label">
                      Gambar Produk
                    </label>

                    <input
                      type="file"
                      name="image"
                      className="form-control"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleChange}
                    />

                    <small className="text-muted">
                      Format JPG, JPEG, PNG, atau WEBP. Maksimal 2 MB.
                    </small>
                  </div>

                  {/* Preview Gambar */}
                  {previewImage && (
                    <div className="mb-3">
                      <label className="form-label">
                        Preview Gambar
                      </label>

                      <div>
                        <img
                          src={previewImage}
                          alt="Preview produk"
                          style={{
                            width: '150px',
                            height: '150px',
                            objectFit: 'cover',
                            borderRadius: '10px',
                            border: '1px solid #dee2e6',
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Menyimpan...
                      </>
                    ) : editingProduct ? (
                      'Simpan Perubahan'
                    ) : (
                      'Tambah Produk'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  );
}

export default ProductList;