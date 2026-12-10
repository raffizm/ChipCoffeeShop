
import { useEffect, useMemo, useState } from 'react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import { getProducts } from '../services/productService';

function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Products');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.error('Failed to fetch products:', err);

        setError(
          err.response?.data?.message ||
          'Unable to load our menu. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ];

    return ['All Products', ...uniqueCategories];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All Products' ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  return (
    <>
      <Hero />

      {/* About Coffee Shop */}
      <section className="container py-5">
        <div className="row align-items-center g-4">
          <div className="col-lg-6">
            <span className="section-label">WELCOME TO CHIPCOFFEE</span>

            <h2 className="fw-bold mt-2">
              Your Daily Coffee, <br />
              Made with Love.
            </h2>

            <p className="text-secondary mt-3">
              Welcome to ChipCoffee Shop, your cozy place to enjoy
              freshly brewed coffee and delicious treats. From classic
              espresso to creamy lattes, we serve your favorite drinks
              to make every moment special.
            </p>
          </div>

          <div className="col-lg-6">
            <div className="p-4 p-lg-5 bg-light rounded-4 text-center">
              <div className="display-3 mb-3">☕</div>

              <h4 className="fw-bold">A Perfect Cup, Every Time.</h4>

              <p className="text-secondary mb-0">
                Good coffee, good food, and good moments start here.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container py-5" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-label">FIND YOUR FAVORITE</span>
            <h2>Explore Our Menu</h2>
            <p className="text-secondary mt-2 mb-0">
              Discover your favorite coffee, refreshing drinks, and tasty bites.
            </p>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mt-4">
          {categories.map((category) => (
            <button
              className={`category-button ${
                selectedCategory === category ? 'active' : ''
              }`}
              key={category}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="container py-4 mb-5" id="products">
        <div className="section-heading">
          <div>
            <span className="section-label">FRESHLY MADE FOR YOU</span>
            <h2>Our Favorite Menu</h2>
            <p className="text-secondary mt-2 mb-0">
              Take a look at our selection of freshly prepared favorites.
            </p>
          </div>

          <span className="text-secondary">
            {filteredProducts.length} Menu Items
          </span>
        </div>

        <div className="mt-4 mb-4">
          <input
            type="search"
            className="form-control"
            placeholder="Search coffee, drinks, and food..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search menu"
          />
        </div>

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-dark" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>

            <p className="mt-3 text-secondary">
              Preparing our menu...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="alert alert-danger text-center">
            {error}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="text-center py-5">
            <div className="display-5 mb-3">☕</div>
            <h5>No menu items found</h5>
            <p className="text-secondary">
              Try another search keyword or category.
            </p>
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div className="col-6 col-lg-3" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Closing Section */}
      <section className="bg-dark text-white py-5">
        <div className="container text-center py-3">
          <span className="text-uppercase small">
            CHIPCOFFEE SHOP
          </span>

          <h2 className="fw-bold mt-3">
            Every Cup Tells a Story.
          </h2>

          <p className="text-white-50 mt-3 mb-4">
            Make your day better with a cup of your favorite coffee.
          </p>

          <a href="#products" className="btn btn-light">
            Order Your Favorite
          </a>
        </div>
      </section>
    </>
  );
}

export default Home;