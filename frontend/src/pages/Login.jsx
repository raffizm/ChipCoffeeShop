
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';

import { useAuth } from '../hooks/useAuth';

function Login() {
  const navigate = useNavigate();
  const { login, user, isAuthenticated, authLoading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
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
    setLoading(true);

    try {
      const loggedInUser = await login(formData);

      if (loggedInUser.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        const firstError = Object.values(responseData.errors)[0];
        setError(firstError?.[0] || 'Login gagal.');
      } else {
        setError(
          responseData?.message || 'Email atau password salah.'
        );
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
        <div className="col-md-6 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-4">
                <h2 className="fw-bold">
                  Welcome Back!
                </h2>

                <p className="text-muted">
                  Login ke akun Chipshop kamu.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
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
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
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
                      placeholder="Masukkan password"
                      value={formData.password}
                      onChange={handleChange}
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
                      <FiLogIn className="me-2" />
                      Login
                    </>
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <span className="text-muted">
                  Belum punya akun?
                </span>{' '}
                <Link
                  to="/register"
                  className="text-decoration-none fw-semibold"
                >
                  Register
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

export default Login;
