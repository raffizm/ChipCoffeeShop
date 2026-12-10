
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiLock,
  FiUserPlus,
} from 'react-icons/fi';

import { useAuth } from '../hooks/useAuth';

function Register() {
  const navigate = useNavigate();
  const { register, isAuthenticated, authLoading, user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (formData.password !== formData.password_confirmation) {
      setError('Konfirmasi password tidak sesuai.');
      return;
    }

    setLoading(true);

    try {
      await register(formData);

      setSuccess('Registrasi berhasil. Silakan login.');

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1000);
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        const firstError = Object.values(responseData.errors)[0];
        setError(firstError?.[0] || 'Registrasi gagal.');
      } else {
        setError(responseData?.message || 'Registrasi gagal.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="container py-5 text-center">
        Memeriksa autentikasi...
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === 'admin' ? '/admin/dashboard' : '/'}
        replace
      />
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-4">
                <h2 className="fw-bold">
                  Create Account
                </h2>

                <p className="text-muted">
                  Daftar akun baru Chipshop.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success" role="alert">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label
                    htmlFor="name"
                    className="form-label fw-semibold"
                  >
                    Nama Lengkap
                  </label>

                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <FiUser />
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      id="name"
                      name="name"
                      placeholder="Masukkan nama lengkap"
                      value={formData.name}
                      onChange={handleChange}
                      maxLength={255}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="email"
                    className="form-label fw-semibold"
                  >
                    Email
                  </label>

                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <FiMail />
                    </span>

                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      placeholder="Masukkan email"
                      value={formData.email}
                      onChange={handleChange}
                      maxLength={255}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="password"
                    className="form-label fw-semibold"
                  >
                    Password
                  </label>

                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <FiLock />
                    </span>

                    <input
                      type="password"
                      className="form-control"
                      id="password"
                      name="password"
                      placeholder="Minimal 8 karakter"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="password_confirmation"
                    className="form-label fw-semibold"
                  >
                    Konfirmasi Password
                  </label>

                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <FiLock />
                    </span>

                    <input
                      type="password"
                      className="form-control"
                      id="password_confirmation"
                      name="password_confirmation"
                      placeholder="Ulangi password"
                      value={formData.password_confirmation}
                      onChange={handleChange}
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-dark w-100 py-2"
                  disabled={loading}
                >
                  {loading ? (
                    'Memproses...'
                  ) : (
                    <>
                      <FiUserPlus className="me-2" />
                      Register
                    </>
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <span className="text-muted">
                  Sudah punya akun?
                </span>{' '}

                <Link
                  to="/login"
                  className="text-decoration-none fw-semibold"
                >
                  Login
                </Link>
              </div>

              <div className="text-center mt-3">
                <Link
                  to="/"
                  className="text-muted small text-decoration-none"
                >
                  Kembali ke Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
