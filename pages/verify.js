// pages/verify.js — Farmer: Verify fertilizer authenticity via QR or manual batch ID
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import { getReadOnlyContract, timestampToDate, getTxExplorerUrl } from "../utils/contract";
import { NETWORK_ID, NETWORK_CONFIG } from "../utils/constants";
import { getIPFSUrl } from "../utils/ipfs";
import jsQR from "jsqr";

function CustodyStep({ record, index }) {
  const date = timestampToDate(record.transferredAt);
  return (
    <div className="custody-step">
      <div className="custody-dot" />
      <div className="custody-content">
        <div className="custody-name">{record.custodianName}</div>
        <div className="custody-location">📍 {record.location}</div>
        <div className="custody-date">🗓 {date}</div>
        {record.notes && <div className="custody-notes">"{record.notes}"</div>}
        <div className="custody-address">{record.custodian}</div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  const router = useRouter();
  const { batchId: queryBatchId } = router.query;

  const [batchId, setBatchId]       = useState("");
  const [status, setStatus]         = useState("idle");   // idle | loading | genuine | fake | expired | error
  const [batchData, setBatchData]   = useState(null);
  const [custodyChain, setCustodyChain] = useState([]);
  const [errorMsg, setErrorMsg]     = useState("");
  const [scanMode, setScanMode]     = useState("manual"); // manual | camera | upload
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef  = useRef(null);
  const streamRef = useRef(null);
  const animRef   = useRef(null);

  // Pre-fill from URL param (QR code redirect)
  useEffect(() => {
    if (queryBatchId) {
      setBatchId(queryBatchId);
      verifyBatch(queryBatchId);
    }
  }, [queryBatchId]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  async function verifyBatch(id) {
    const targetId = (id || batchId).trim();
    if (!targetId) { setErrorMsg("Please enter a batch ID."); return; }

    setStatus("loading");
    setErrorMsg("");
    setBatchData(null);
    setCustodyChain([]);

    try {
      const contract = getReadOnlyContract();

      const [isGenuine, isExpired, batch] = await contract.verifyBatch(targetId);

      if (!isGenuine) {
        setStatus("fake");
        return;
      }

      // Also fetch custody chain
      let chain = [];
      try {
        chain = await contract.getCustodyChain(targetId);
      } catch (_) {}

      setBatchData(batch);
      setCustodyChain(chain);
      setStatus(isExpired ? "expired" : "genuine");
    } catch (err) {
      setStatus("error");
      if (err.message.includes("Contract address not set")) {
        setErrorMsg("Contract address not configured. Check your .env.local file.");
      } else {
        setErrorMsg(err.message);
      }
    }
  }

  // ── Camera QR scanning ─────────────────────────────────────────────────────
  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
        scanFrames();
      }
    } catch (err) {
      setErrorMsg("Camera access denied or not available: " + err.message);
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    setCameraActive(false);
  }

  function scanFrames() {
    animRef.current = requestAnimationFrame(() => {
      const video = videoRef.current;
      if (!video || !streamRef.current) return;

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        stopCamera();
        extractBatchIdFromQR(code.data);
      } else {
        scanFrames(); // Keep scanning
      }
    });
  }

  function extractBatchIdFromQR(qrText) {
    // QR encodes: https://yoursite.com/verify?batchId=XXXXX
    try {
      const url = new URL(qrText);
      const id = url.searchParams.get("batchId");
      if (id) {
        setBatchId(id);
        verifyBatch(id);
        return;
      }
    } catch (_) {}
    // Fallback: treat as plain batch ID
    setBatchId(qrText);
    verifyBatch(qrText);
  }

  // ── Image upload QR decode ─────────────────────────────────────────────────
  function handleQRImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width  = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code) {
          extractBatchIdFromQR(code.data);
        } else {
          setErrorMsg("No QR code detected in the image. Try a clearer photo.");
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  return (
    <Layout title="Verify Fertilizer">
      <h1 className="page-title">🔍 Verify Fertilizer Authenticity</h1>
      <p className="page-subtitle">
        Scan the QR code on the fertilizer bag or enter the batch ID manually.
      </p>

      {/* Mode selector */}
      <div className="mode-tabs card" style={{ marginBottom: "1.25rem" }}>
        {[
          { key: "manual", icon: "⌨️", label: "Type Batch ID" },
          { key: "camera", icon: "📷", label: "Scan QR (Camera)" },
          { key: "upload", icon: "🖼️", label: "Upload QR Image" },
        ].map((m) => (
          <button
            key={m.key}
            className={`mode-tab ${scanMode === m.key ? "active" : ""}`}
            onClick={() => {
              if (scanMode === "camera") stopCamera();
              setScanMode(m.key);
            }}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      {/* Manual input */}
      {scanMode === "manual" && (
        <div className="card" style={{ marginBottom: "1.25rem" }}>
          {errorMsg && <div className="alert alert-error" style={{ marginBottom: "0.75rem" }}>{errorMsg}</div>}
          <div className="form-group" style={{ marginBottom: "0.75rem" }}>
            <label className="form-label">Batch ID</label>
            <input
              className="form-input"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              placeholder="e.g. IFFCO-UREA-2024-4471"
              onKeyDown={(e) => e.key === "Enter" && verifyBatch()}
            />
          </div>
          <button
            className="btn btn-primary btn-full"
            onClick={() => verifyBatch()}
            disabled={status === "loading"}
          >
            {status === "loading" ? <><span className="spinner" /> Verifying…</> : "🔍 Verify Now"}
          </button>
        </div>
      )}

      {/* Camera scanner */}
      {scanMode === "camera" && (
        <div className="card" style={{ marginBottom: "1.25rem", textAlign: "center" }}>
          {errorMsg && <div className="alert alert-error" style={{ marginBottom: "0.75rem" }}>{errorMsg}</div>}
          {!cameraActive ? (
            <button className="btn btn-primary" onClick={startCamera}>
              📷 Start Camera Scanner
            </button>
          ) : (
            <>
              <div className="camera-container">
                <video ref={videoRef} className="camera-feed" muted playsInline />
                <div className="scan-overlay">
                  <div className="scan-box" />
                  <p className="scan-hint">Point camera at the QR code on the bag</p>
                </div>
              </div>
              <button className="btn btn-danger" style={{ marginTop: "0.75rem" }} onClick={stopCamera}>
                ✋ Stop Camera
              </button>
            </>
          )}
        </div>
      )}

      {/* Upload image */}
      {scanMode === "upload" && (
        <div className="card" style={{ marginBottom: "1.25rem" }}>
          {errorMsg && <div className="alert alert-error" style={{ marginBottom: "0.75rem" }}>{errorMsg}</div>}
          <div className="form-group">
            <label className="form-label">Upload QR Code Image</label>
            <input
              type="file"
              accept="image/*"
              className="form-input"
              onChange={handleQRImageUpload}
            />
          </div>
        </div>
      )}

      {/* ── Results ─────────────────────────────── */}
      {status === "loading" && (
        <div className="result-card card loading-card">
          <span className="spinner" style={{ width: 32, height: 32 }} />
          <p>Querying blockchain…</p>
        </div>
      )}

      {status === "fake" && (
        <div className="result-card card fake-card">
          <div className="result-icon">❌</div>
          <h2>COUNTERFEIT DETECTED</h2>
          <p>
            Batch ID <strong>{batchId}</strong> is NOT registered on the blockchain.
          </p>
          <p className="result-advice">
            ⚠️ Do NOT purchase this product. Report this to your nearest agriculture department.
          </p>
        </div>
      )}

      {(status === "genuine" || status === "expired") && batchData && (
        <div className={`result-card card ${status === "expired" ? "expired-card" : "genuine-card"}`}>
          <div className="result-icon">{status === "expired" ? "⚠️" : "✅"}</div>
          <h2>{status === "expired" ? "PRODUCT EXPIRED" : "VERIFIED — GENUINE PRODUCT"}</h2>

          {/* Batch details */}
          <div className="detail-grid">
            <DetailRow icon="🌾" label="Product"      value={batchData.productName} />
            <DetailRow icon="🧪" label="Grade"        value={batchData.chemicalGrade || "—"} />
            <DetailRow icon="🏭" label="Manufacturer" value={batchData.manufacturerName} />
            <DetailRow icon="📍" label="Plant"        value={batchData.plantLocation || "—"} />
            <DetailRow icon="📅" label="Manufactured" value={timestampToDate(batchData.mfgDate)} />
            <DetailRow icon="⏰" label="Expires"      value={timestampToDate(batchData.expiryDate)} />
          </div>

          {/* Lab certificate link */}
          {batchData.ipfsCID && (
            <a
              href={getIPFSUrl(batchData.ipfsCID)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ marginTop: "1rem" }}
            >
              📄 View Lab Certificate (IPFS)
            </a>
          )}

          {/* Supply chain */}
          {custodyChain.length > 0 && (
            <div className="custody-section">
              <h3>Supply Chain Journey</h3>
              <div className="custody-chain">
                {custodyChain.map((record, i) => (
                  <CustodyStep key={i} record={record} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* Explorer link */}
          <a
            href={`${(NETWORK_CONFIG && NETWORK_CONFIG[NETWORK_ID]) ? NETWORK_CONFIG[NETWORK_ID].explorerUrl : "https://amoy.polygonscan.com"}/address/${batchData.registeredBy}`}
            target="_blank"
            rel="noreferrer"
            className="explorer-link"
          >
            🔗 View on Polygon Explorer
          </a>
        </div>
      )}

      {status === "error" && (
        <div className="result-card card error-card">
          <div className="result-icon">⚠️</div>
          <h2>Verification Error</h2>
          <p>{errorMsg}</p>
        </div>
      )}

      <style jsx>{`
        .mode-tabs {
          display: flex;
          gap: 0.5rem;
          padding: 0.75rem;
          flex-wrap: wrap;
        }
        .mode-tab {
          flex: 1;
          padding: 0.6rem 0.75rem;
          border-radius: 8px;
          border: 1px solid #2d3748;
          background: #0d1117;
          color: #94a3b8;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
          white-space: nowrap;
        }
        .mode-tab:hover  { border-color: #4ade80; color: #e2e8f0; }
        .mode-tab.active { background: #0f3460; border-color: #4ade80; color: #4ade80; }

        /* Camera */
        .camera-container { position: relative; display: inline-block; width: 100%; max-width: 480px; }
        .camera-feed { width: 100%; border-radius: 8px; background: #000; display: block; }
        .scan-overlay {
          position: absolute; inset: 0;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          gap: 0.75rem;
        }
        .scan-box {
          width: 200px; height: 200px;
          border: 3px solid #4ade80;
          border-radius: 12px;
          box-shadow: 0 0 0 9999px rgba(0,0,0,.4);
        }
        .scan-hint { color: white; font-size: 0.8rem; font-weight: 600; text-shadow: 0 1px 4px #000; }

        /* Results */
        .result-card { text-align: center; padding: 2rem; }
        .result-icon { font-size: 3.5rem; margin-bottom: 0.75rem; }
        .result-card h2 { font-size: 1.5rem; font-weight: 900; margin-bottom: 0.75rem; }

        .loading-card { display: flex; align-items: center; justify-content: center; gap: 1rem; flex-direction: column; min-height: 160px; }

        .genuine-card { border-color: #166534; background: linear-gradient(135deg,#052e16,#1e2433); }
        .genuine-card h2 { color: #4ade80; }
        .expired-card  { border-color: #92400e; background: linear-gradient(135deg,#2d1b00,#1e2433); }
        .expired-card h2 { color: #fbbf24; }
        .fake-card     { border-color: #991b1b; background: linear-gradient(135deg,#2d0a0a,#1e2433); }
        .fake-card h2  { color: #f87171; }
        .error-card    { border-color: #334155; }
        .error-card h2 { color: #94a3b8; }

        .result-advice { color: #fca5a5; font-size: 0.875rem; margin-top: 0.5rem; }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          margin: 1rem 0;
          text-align: left;
        }
        @media(max-width:480px) { .detail-grid { grid-template-columns: 1fr; } }

        .custody-section { margin-top: 1.5rem; text-align: left; width: 100%; }
        .custody-section h3 { font-size: 0.95rem; font-weight: 700; margin-bottom: 0.75rem; color: #94a3b8; }
        .custody-chain { display: flex; flex-direction: column; gap: 0; }
        .custody-step {
          display: flex;
          gap: 0.75rem;
          padding: 0.75rem 0;
          border-bottom: 1px solid #2d3748;
          position: relative;
        }
        .custody-step:last-child { border-bottom: none; }
        .custody-dot {
          width: 10px; height: 10px;
          background: #4ade80; border-radius: 50%;
          margin-top: 5px; flex-shrink: 0;
        }
        .custody-name     { font-weight: 700; font-size: 0.875rem; }
        .custody-location { font-size: 0.78rem; color: #94a3b8; }
        .custody-date     { font-size: 0.78rem; color: #64748b; }
        .custody-notes    { font-size: 0.75rem; color: #60a5fa; font-style: italic; }
        .custody-address  { font-size: 0.65rem; color: #4a5568; word-break: break-all; margin-top: 0.2rem; }

        .explorer-link {
          display: inline-block;
          margin-top: 1rem;
          color: #60a5fa;
          font-size: 0.8rem;
          text-decoration: none;
        }
        .explorer-link:hover { text-decoration: underline; }
      `}</style>
    </Layout>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div style={{
      background: "rgba(0,0,0,0.3)",
      borderRadius: 8,
      padding: "0.6rem 0.85rem",
      border: "1px solid #2d3748",
    }}>
      <div style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.2rem" }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "#e2e8f0" }}>{value}</div>
    </div>
  );
}