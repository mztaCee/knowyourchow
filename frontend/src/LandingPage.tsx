import './LandingPage.css'
import ThemeToggle, { type Theme } from './ThemeToggle'

type LandingPageProps = {
  onOperatorLogin: () => void
  theme: Theme
  onToggleTheme: () => void
}

export default function LandingPage({
  onOperatorLogin,
  theme,
  onToggleTheme,
}: LandingPageProps) {
  function handleTrace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const batchId = String(formData.get('batchId') ?? '').trim()

    if (!batchId) return

    window.location.href = `/?batch=${encodeURIComponent(batchId)}`
  }

  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="landing-brand" href="/">
  <img
    src="/assets/kurch-logo.png"
    alt="KURCH"
    className="landing-logo"
  />
</a>

        <nav className="landing-nav" aria-label="Primary navigation">
          <a href="#home">Home</a>
          <a href="#how-it-works">How it works</a>
          <a href="#trace">Trace food</a>
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
          <button onClick={onOperatorLogin}>
            Operator Login
          </button>
        </nav>
      </header>

      <section className="landing-hero" id="home">
        <div className="hero-content">
          <span className="hero-label">
            FOOD TRACEABILITY & SAFETY PLATFORM
          </span>

          <h1>
            Know what you eat.
            <br className="hero-heading-break" />
            <span>Know where it comes from.</span>
          </h1>

          <p>
            Follow your food from farm to table.
            Discover product origins, track supply-chain
            journeys and verify food history on Stellar.
          </p>

          <div className="hero-actions">
            <a href="#trace" className="primary-button">
              Trace a Product
            </a>

            <button
              className="secondary-button"
              onClick={onOperatorLogin}
            >
              Operator Dashboard
            </button>
          </div>

          <div className="hero-trust">
            <span>✓ Supply-chain transparency</span>
            <span>✓ Stellar verification</span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=1000"
            alt="Fresh tomatoes ready for distribution"
          />

          <div className="hero-image-caption">
            <strong>From farm to table</strong>
            <span>Every batch has a story.</span>
          </div>
        </div>
      </section>

      <section className="trace-section" id="trace">
        <div>
          <span className="section-label">PRODUCT PASSPORT</span>
          <h2>Where did your food come from?</h2>
          <p>
            Enter a product batch ID to explore its
            origin, journey and verification status.
          </p>
        </div>

        <form className="trace-form" onSubmit={handleTrace}>
          <label className="visually-hidden" htmlFor="batch-id">
            Product batch ID
          </label>
          <input
            id="batch-id"
            name="batchId"
            placeholder="Enter product batch ID"
            required
          />
          <button type="submit">Trace Product</button>
        </form>
      </section>

      <section className="how-section" id="how-it-works">
        <span className="section-label">HOW IT WORKS</span>
        <h2>Food transparency, from farm to table.</h2>

        <div className="how-grid">
          <article>
            <span aria-hidden="true">🌱</span>
            <h3>Register</h3>
            <p>Food batches are registered with their origin and harvest details.</p>
          </article>

          <article>
            <span aria-hidden="true">🚚</span>
            <h3>Track</h3>
            <p>Supply-chain operators record each movement and handover.</p>
          </article>

          <article>
            <span aria-hidden="true">🛡️</span>
            <h3>Verify</h3>
            <p>Product fingerprints can be checked against records on Stellar.</p>
          </article>

          <article>
            <span aria-hidden="true">📱</span>
            <h3>Discover</h3>
            <p>Consumers scan a QR code to view a product's public passport.</p>
          </article>
        </div>
      </section>

      <footer className="landing-footer">
        KnowYourChow (KURCH) · Powered by Stellar Testnet
      </footer>
    </main>
  )
}
