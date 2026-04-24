// components/Layout.js
import Navbar from "./Navbar";
import Head from "next/head";

export default function Layout({ children, title = "AgriInputChain" }) {
  return (
    <>
      <Head>
        <title>{title} | Blockchain Fertilizer Authentication</title>
        <meta name="description" content="Protecting Indian farmers from counterfeit fertilizers using blockchain technology." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">{children}</main>
        <footer className="footer">
          <p>🌾 AgriInputChain — Built for Indian Farmers · Powered by Polygon Blockchain</p>
        </footer>
      </div>

      <style jsx global>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #0d1117;
          color: #e2e8f0;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          min-height: 100vh;
        }

        .app-shell { display: flex; flex-direction: column; min-height: 100vh; }

        .main-content {
          flex: 1;
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
          padding: 2rem 1.5rem;
        }

        .footer {
          background: #1a1a2e;
          border-top: 1px solid #16213e;
          text-align: center;
          padding: 1rem;
          color: #64748b;
          font-size: 0.8rem;
        }

        /* ── Shared card ── */
        .card {
          background: #1e2433;
          border: 1px solid #2d3748;
          border-radius: 12px;
          padding: 1.75rem;
        }

        /* ── Shared form styles ── */
        .form-grid { display: grid; gap: 1rem; }
        .form-grid-2 { grid-template-columns: 1fr 1fr; }
        @media (max-width: 600px) { .form-grid-2 { grid-template-columns: 1fr; } }

        .form-group { display: flex; flex-direction: column; gap: 0.35rem; }
        .form-label { font-size: 0.8rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
        .form-input, .form-select {
          background: #0d1117;
          border: 1px solid #2d3748;
          color: #e2e8f0;
          padding: 0.65rem 0.85rem;
          border-radius: 8px;
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.15s;
          width: 100%;
        }
        .form-input:focus, .form-select:focus { border-color: #4ade80; }
        .form-input::placeholder { color: #4a5568; }

        /* ── Buttons ── */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.7rem 1.4rem;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          border: none;
          transition: opacity 0.15s, transform 0.1s;
        }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn:not(:disabled):active { transform: scale(0.97); }
        .btn-primary { background: #4ade80; color: #1a1a2e; }
        .btn-primary:hover:not(:disabled) { opacity: 0.88; }
        .btn-secondary { background: #0f3460; color: #e2e8f0; }
        .btn-secondary:hover:not(:disabled) { background: #1a4a80; }
        .btn-danger  { background: #f87171; color: #1a1a2e; }
        .btn-full { width: 100%; }

        /* ── Alerts ── */
        .alert {
          padding: 0.85rem 1rem;
          border-radius: 8px;
          font-size: 0.875rem;
          border-left: 4px solid;
        }
        .alert-success { background: #052e16; border-color: #4ade80; color: #86efac; }
        .alert-error   { background: #2d0a0a; border-color: #f87171; color: #fca5a5; }
        .alert-warning { background: #2d1b00; border-color: #fbbf24; color: #fcd34d; }
        .alert-info    { background: #0a1628; border-color: #60a5fa; color: #93c5fd; }

        /* ── Page header ── */
        .page-title { font-size: 1.75rem; font-weight: 800; margin-bottom: 0.35rem; }
        .page-subtitle { color: #64748b; font-size: 0.9rem; margin-bottom: 1.75rem; }

        /* ── Spinner ── */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          display: inline-block;
          width: 18px; height: 18px;
          border: 3px solid rgba(255,255,255,.2);
          border-top-color: currentColor;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
      `}</style>
    </>
  );
}
