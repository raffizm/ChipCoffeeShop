
function Hero() {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-6">
            <span className="hero-label">
              WELCOME TO CHIPCOFFEE SHOP
            </span>

            <h1 className="hero-title">
              Your Perfect
              <br />
              Coffee <span>Moment.</span>
            </h1>

            <p className="hero-description">
              More than just coffee. Discover freshly brewed drinks,
              delicious treats, and a cozy place to enjoy every moment.
            </p>

            <div className="d-flex flex-wrap align-items-center gap-3">
              <a href="#products" className="btn btn-dark px-4 py-3">
                Explore Our Menu
              </a>

              <span className="small text-secondary">
                Freshly Brewed. Made with Love.
              </span>
            </div>
          </div>

          <div className="col-lg-6 mt-5 mt-lg-0">
            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1000&q=85"
                alt="Freshly brewed coffee at ChipCoffee Shop"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;