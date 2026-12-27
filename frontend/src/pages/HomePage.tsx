import { BrandMark } from "../components/BrandMark";

export function HomePage() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="My Little Savings home">
          <BrandMark />
          <span>My Little Savings</span>
        </a>
        <span className="header-note">A fresh start</span>
      </header>

      <main className="welcome" aria-labelledby="welcome-title">
        <section className="welcome-copy">
          <p className="eyebrow">A LITTLE ROOM TO GROW</p>
          <h1 id="welcome-title">My Little Savings</h1>
          <p className="welcome-description">
            A thoughtful place for your savings story to begin.
          </p>
        </section>

        <div className="welcome-art" aria-hidden="true">
          <span className="art-caption">little by little</span>
          <BrandMark />
          <span className="art-sparkle">✳</span>
        </div>
      </main>

      <footer className="site-footer">
        <span>Made for your next little milestone.</span>
      </footer>
    </div>
  );
}
