
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiLogOut,
  FiGrid,
  FiLogIn,
  FiUserPlus,
  FiClipboard,
  FiCoffee,
} from 'react-icons/fi';

import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';

function Navbar() {
  const { cartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = isAuthenticated && user?.role === 'admin';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/', { replace: true });
    } catch {
      navigate('/', { replace: true });
    }
  };

  return (
    <nav className={`navbar navbar-expand-lg sticky-top ${
      isAdmin ? 'admin-navbar' : 'store-navbar'
    }`}>
      <div className="container py-2">
        <Link className="navbar-brand fw-bold fs-3" to="/">
          Chip<span className="brand-accent">Coffee Shop</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav mx-auto gap-lg-2">
            {!isAdmin ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/">Home</Link>
                </li>

                <li className="nav-item">
                  <a className="nav-link" href="/#categories">
                    Categories
                  </a>
                </li>

                <li className="nav-item">
                  <a className="nav-link" href="/#products">
                    Products
                  </a>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin/dashboard">
                    <FiGrid className="me-1" />
                    Dashboard
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/products">
                    <FiCoffee className="me-1" />
                    Products
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/orders">
                    <FiClipboard className="me-1" />
                    Orders
                  </Link>
                </li>
              </>
            )}
          </ul>

          <div className="navbar-actions d-flex align-items-center gap-3 mt-3 mt-lg-0">
            {!isAdmin && (
              <>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Search"
                >
                  <FiSearch size={19} />
                </button>

                <Link
                  to="/cart"
                  className="icon-button cart-link"
                  aria-label={`Shopping cart, ${cartCount} items`}
                >
                  <FiShoppingBag size={20} />

                  {cartCount > 0 && (
                    <span className="cart-badge">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {isAuthenticated ? (
              <div className="navbar-account">
                <div className="navbar-user">
                  <span className="navbar-user-icon">
                    <FiUser />
                  </span>
                  <span className="navbar-user-name">
                    {user?.name}
                  </span>
                </div>

                <button
                  type="button"
                  className="navbar-logout"
                  onClick={handleLogout}
                >
                  <FiLogOut />
                  Logout
                </button>
              </div>
            ) : (
              <div className="navbar-auth">
                <Link to="/login" className="navbar-login">
                  <FiLogIn />
                  Login
                </Link>

                <Link to="/register" className="navbar-register">
                  <FiUserPlus />
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;