// components/Navbar.js
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { connectWallet, shortenAddress } from "../utils/contract";

export default function Navbar() {
  const [account, setAccount] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Auto-reconnect if already connected
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
        if (accounts.length > 0) setAccount(accounts[0]);
      });

      // Listen for account changes
      window.ethereum.on("accountsChanged", (accounts) => {
        setAccount(accounts[0] || null);
      });
    }
  }, []);

  async function handleConnect() {
    setConnecting(true);
    setError("");
    try {
      const { address } = await connectWallet();
      setAccount(address);
    } catch (err) {
      setError(err.message);
    } finally {
      setConnecting(false);
    }
  }

  const navLinks = [
    { href: "/", label: "🏠 Home" },
    { href: "/register", label: "📋 Register Batch" },
    { href: "/verify", label: "🔍 Verify" },
    { href: "/transfer", label: "🚚 Transfer Custody" },
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Logo */}
        <Link href="/" className="nav-logo">
          🌾 <span>AgriInputChain</span>
        </Link>

        {/* Links */}
        <ul className="nav-links">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={router.pathname === link.href ? "active" : ""}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Wallet */}
        <div className="nav-wallet">
          {error && <span className="nav-error">{error}</span>}
          {account ? (
            <div className="wallet-badge">
              <span className="wallet-dot" />
              {shortenAddress(account)}
            </div>
          ) : (
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="btn-connect"
            >
              {connecting ? "Connecting…" : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .navbar {
          background: #1a1a2e;
          border-bottom: 2px solid #16213e;
          position: sticky;
          top: 0;
          z-index: 100;
          padding: 0 1.5rem;
        }
        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
          gap: 1rem;
        }
        .nav-logo {
          font-size: 1.25rem;
          font-weight: 800;
          color: #4ade80;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          white-space: nowrap;
        }
        .nav-logo span { color: #e2e8f0; }
        .nav-links {
          display: flex;
          list-style: none;
          gap: 0.25rem;
          margin: 0;
          padding: 0;
        }
        .nav-links a {
          color: #94a3b8;
          text-decoration: none;
          padding: 0.4rem 0.75rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.15s;
        }
        .nav-links a:hover,
        .nav-links a.active {
          background: #0f3460;
          color: #4ade80;
        }
        .nav-wallet { display: flex; align-items: center; gap: 0.75rem; }
        .nav-error { color: #f87171; font-size: 0.75rem; max-width: 180px; }
        .wallet-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #0f3460;
          color: #4ade80;
          padding: 0.4rem 0.85rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }
        .wallet-dot {
          width: 8px; height: 8px;
          background: #4ade80;
          border-radius: 50%;
          display: inline-block;
        }
        .btn-connect {
          background: #4ade80;
          color: #1a1a2e;
          border: none;
          padding: 0.45rem 1rem;
          border-radius: 20px;
          font-weight: 700;
          cursor: pointer;
          font-size: 0.875rem;
          transition: opacity 0.15s;
        }
        .btn-connect:hover { opacity: 0.88; }
        .btn-connect:disabled { opacity: 0.5; cursor: not-allowed; }

        @media (max-width: 768px) {
          .nav-links { display: none; }
        }
      `}</style>
    </nav>
  );
}
