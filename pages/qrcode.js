// pages/qrcode.js — Generate a printable QR code for a registered batch
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import QRCode from "qrcode";

export default function QRCodePage() {
  const router = useRouter();
  const { batchId: queryBatchId } = router.query;

  const [batchId, setBatchId]   = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [error, setError]       = useState("");
  const canvasRef               = useRef(null);

  // Pre-fill from query param (coming from register page)
  useEffect(() => {
    if (queryBatchId) {
      setBatchId(queryBatchId);
      generateQR(queryBatchId);
    }
  }, [queryBatchId]);

  async function generateQR(id) {
    const targetId = (id || batchId).trim();
    if (!targetId) {
      setError("Please enter a batch ID.");
      return;
    }
    setError("");

    // The QR code encodes a deep-link URL to the verify page
    const verifyUrl = `${window.location.origin}/verify?batchId=${encodeURIComponent(targetId)}`;

    try {
      const dataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 400,
        margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
        errorCorrectionLevel: "H",
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      setError("Failed to generate QR code: " + err.message);
    }
  }

  function handleDownload() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `AgriInputChain_QR_${batchId}.png`;
    link.click();
  }

  function handlePrint() {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code - ${batchId}</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 40px; }
            img { width: 300px; height: 300px; }
            h2 { margin-top: 20px; font-size: 18px; }
            p { color: #666; font-size: 13px; margin: 4px 0; }
            .box { border: 2px solid #000; display: inline-block; padding: 20px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="box">
            <img src="${qrDataUrl}" />
            <h2>🌾 AgriInputChain</h2>
            <p><strong>Batch ID:</strong> ${batchId}</p>
            <p>Scan to verify authenticity</p>
          </div>
          <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }

  function handleCopyBatchId() {
    navigator.clipboard.writeText(batchId).then(() => {
      alert("Batch ID copied to clipboard!");
    });
  }

  return (
    <Layout title="QR Code Generator">
      <h1 className="page-title">📱 QR Code Generator</h1>
      <p className="page-subtitle">
        Generate a printable QR code for any registered batch. Paste it on the fertilizer bag.
      </p>

      <div className="two-col">
        {/* Left: input */}
        <div className="card">
          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label className="form-label">Batch ID</label>
            <input
              className="form-input"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              placeholder="e.g. IFFCO-UREA-2024-4471"
              onKeyDown={(e) => e.key === "Enter" && generateQR()}
            />
          </div>
          {error && <div className="alert alert-error" style={{ marginBottom: "0.75rem" }}>{error}</div>}
          <button
            className="btn btn-primary btn-full"
            onClick={() => generateQR()}
            disabled={!batchId.trim()}
          >
            🔲 Generate QR Code
          </button>

          <div className="qr-info">
            <h3>About This QR Code</h3>
            <ul>
              <li>Encodes a direct link to the verification page</li>
              <li>Farmer scans it → immediately sees Genuine / Fake result</li>
              <li>Works with any smartphone camera or QR scanner app</li>
              <li>Uses high error-correction (H level) — readable even if partially damaged</li>
              <li>Print at minimum 3cm × 3cm for reliable scanning</li>
            </ul>
          </div>
        </div>

        {/* Right: QR preview */}
        <div className="card qr-preview-card">
          {qrDataUrl ? (
            <>
              <div className="qr-frame">
                <img src={qrDataUrl} alt="QR Code" className="qr-img" />
                <div className="qr-label">
                  <strong>🌾 AgriInputChain</strong>
                  <span>{batchId}</span>
                  <small>Scan to verify authenticity</small>
                </div>
              </div>

              <div className="qr-actions">
                <button className="btn btn-primary" onClick={handleDownload}>
                  ⬇️ Download PNG
                </button>
                <button className="btn btn-secondary" onClick={handlePrint}>
                  🖨️ Print
                </button>
                <button className="btn btn-secondary" onClick={handleCopyBatchId}>
                  📋 Copy Batch ID
                </button>
              </div>

              <div className="alert alert-success" style={{ marginTop: "1rem", textAlign: "center" }}>
                ✅ QR encodes the full verify URL. Anyone scanning this will be taken directly to the verification result.
              </div>
            </>
          ) : (
            <div className="qr-placeholder">
              <div className="qr-placeholder-icon">🔲</div>
              <p>Enter a batch ID and click "Generate QR Code"</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (max-width: 768px) { .two-col { grid-template-columns: 1fr; } }

        .qr-info {
          margin-top: 1.5rem;
          padding-top: 1.25rem;
          border-top: 1px solid #2d3748;
        }
        .qr-info h3 { font-size: 0.9rem; font-weight: 700; margin-bottom: 0.6rem; color: #94a3b8; }
        .qr-info ul { padding-left: 1.25rem; }
        .qr-info li { font-size: 0.8rem; color: #64748b; line-height: 1.7; }

        .qr-preview-card { text-align: center; }

        .qr-frame {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          border: 3px solid #4ade80;
          border-radius: 12px;
          padding: 1rem;
          background: white;
          margin-bottom: 1.25rem;
        }
        .qr-img { width: 200px; height: 200px; display: block; }
        .qr-label {
          margin-top: 0.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.15rem;
          color: #000;
          font-size: 0.8rem;
        }
        .qr-label strong { font-size: 0.9rem; }
        .qr-label small { font-size: 0.7rem; color: #555; }

        .qr-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .qr-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          min-height: 280px;
          color: #4a5568;
        }
        .qr-placeholder-icon { font-size: 4rem; opacity: 0.4; }
        .qr-placeholder p { font-size: 0.875rem; text-align: center; }
      `}</style>
    </Layout>
  );
}
