// pages/index.js  — Home Page
import Layout from "../components/Layout";
import Link from "next/link";

const features = [
  {
    icon: "📋",
    title: "Register Batch",
    desc: "Manufacturers register fertilizer batches on-chain with lab certificate proof.",
    href: "/register",
    cta: "Register Now",
  },
  {
    icon: "🔍",
    title: "Verify Authenticity",
    desc: "Scan a QR code or enter a batch ID to instantly verify fertilizer authenticity.",
    href: "/verify",
    cta: "Verify Product",
  },
  {
    icon: "🚚",
    title: "Track Supply Chain",
    desc: "Every custodian — distributor, retailer — logs their step for full transparency.",
    href: "/transfer",
    cta: "Transfer Custody",
  },
  {
    icon: "📱",
    title: "QR Code Generator",
    desc: "After registration, generate a printable QR code to attach to your fertilizer bag.",
    href: "/qrcode",
    cta: "Generate QR",
  },
];

const stats = [
  { label: "Fake Fertilizers in India", value: "~40%", sub: "of the market" },
  { label: "Farmer Loss per Acre", value: "₹50,000", sub: "from counterfeit inputs" },
  { label: "States Most Affected", value: "5+", sub: "UP, Bihar, MP, Raj, MH" },
  { label: "Annual Farmer Debt", value: "Millions", sub: "due to crop failure" },
];

const steps = [
  { n: "01", role: "Manufacturer", action: "Registers batch on blockchain + uploads lab certificate to IPFS" },
  { n: "02", role: "Distributor",  action: "Scans & verifies authenticity, then logs custody transfer" },
  { n: "03", role: "Retailer",     action: "Verifies batch before stocking. Logs another custody step." },
  { n: "04", role: "Farmer",       action: "Scans QR code on bag → sees VERIFIED ✅ or FAKE ❌ instantly" },
];

export default function Home() {
  return (
    <Layout title="Home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">🇮🇳 Protecting Indian Farmers</div>
        <h1>Blockchain-Verified<br />Fertilizer Authentication</h1>
        <p className="hero-sub">
          Every bag of fertilizer can now carry a cryptographic proof of authenticity.
          Manufacturers register, retailers verify, farmers trust — all in one scan.
        </p>
        <div className="hero-cta">
          <Link href="/register" className="btn btn-primary">📋 Register a Batch</Link>
          <Link href="/verify"   className="btn btn-secondary">🔍 Verify a Product</Link>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-row">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="section">
        <h2 className="section-title">What You Can Do</h2>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <Link href={f.href} className="btn btn-secondary" style={{ marginTop: "auto" }}>
                {f.cta} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <h2 className="section-title">How It Works</h2>
        <div className="steps">
          {steps.map((s, i) => (
            <div key={s.n} className="step">
              <div className="step-number">{s.n}</div>
              <div className="step-content">
                <div className="step-role">{s.role}</div>
                <div className="step-action">{s.action}</div>
              </div>
              {i < steps.length - 1 && <div className="step-arrow">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner card">
        <div className="cta-text">
          <h2>Ready to protect farmers?</h2>
          <p>Connect your MetaMask wallet and start registering your first batch today.</p>
        </div>
        <Link href="/register" className="btn btn-primary">Get Started →</Link>
      </section>

      <style jsx>{`
        /* Hero */
        .hero {
          text-align: center;
          padding: 3rem 1rem 2.5rem;
          max-width: 720px;
          margin: 0 auto 2.5rem;
        }
        .hero-badge {
          display: inline-block;
          background: #052e16;
          color: #4ade80;
          border: 1px solid #166534;
          border-radius: 20px;
          padding: 0.3rem 0.85rem;
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 1.25rem;
          letter-spacing: 0.05em;
        }
        .hero h1 {
          font-size: clamp(1.8rem, 4vw, 3rem);
          font-weight: 900;
          line-height: 1.2;
          background: linear-gradient(135deg, #4ade80 0%, #60a5fa 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1rem;
        }
        .hero-sub { color: #94a3b8; font-size: 1rem; line-height: 1.65; margin-bottom: 1.75rem; }
        .hero-cta { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }

        /* Stats */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 1rem;
          margin-bottom: 2.5rem;
        }
        .stat-card {
          background: #1e2433;
          border: 1px solid #2d3748;
          border-radius: 10px;
          padding: 1.25rem;
          text-align: center;
        }
        .stat-value { font-size: 1.6rem; font-weight: 900; color: #4ade80; }
        .stat-label { font-size: 0.8rem; font-weight: 600; color: #e2e8f0; margin: 0.25rem 0 0.15rem; }
        .stat-sub { font-size: 0.72rem; color: #64748b; }

        /* Section */
        .section { margin-bottom: 2.5rem; }
        .section-title { font-size: 1.35rem; font-weight: 800; margin-bottom: 1.25rem; color: #e2e8f0; }

        /* Features */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
        }
        .feature-card {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .feature-icon { font-size: 2rem; }
        .feature-card h3 { font-size: 1rem; font-weight: 700; }
        .feature-card p { color: #64748b; font-size: 0.85rem; line-height: 1.55; flex: 1; }

        /* Steps */
        .steps {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          align-items: flex-start;
        }
        .step {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          background: #1e2433;
          border: 1px solid #2d3748;
          border-radius: 10px;
          padding: 1rem;
          flex: 1;
          min-width: 200px;
        }
        .step-number {
          font-size: 1.5rem;
          font-weight: 900;
          color: #4ade80;
          opacity: 0.6;
          line-height: 1;
          min-width: 2rem;
        }
        .step-role { font-size: 0.8rem; font-weight: 700; color: #60a5fa; margin-bottom: 0.2rem; }
        .step-action { font-size: 0.82rem; color: #94a3b8; line-height: 1.5; }
        .step-arrow { display: none; }

        /* CTA Banner */
        .cta-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          flex-wrap: wrap;
          background: linear-gradient(135deg, #0f3460 0%, #1a1a2e 100%);
          border-color: #1a4a80;
        }
        .cta-text h2 { font-size: 1.1rem; font-weight: 800; margin-bottom: 0.3rem; }
        .cta-text p { color: #64748b; font-size: 0.85rem; }
      `}</style>
    </Layout>
  );
}
