// pages/register.js — Manufacturer: Register a fertilizer batch
import { useState } from "react";
import Layout from "../components/Layout";
import { getWriteContract, getGasOverrides, dateToTimestamp, getTxExplorerUrl } from "../utils/contract";
import { uploadFileToIPFS } from "../utils/ipfs";
import Link from "next/link";

const INITIAL_FORM = {
  batchId: "",
  productName: "",
  chemicalGrade: "",
  manufacturerName: "",
  plantLocation: "",
  mfgDate: "",
  expiryDate: "",
};

export default function RegisterPage() {
  const [form, setForm]         = useState(INITIAL_FORM);
  const [file, setFile]         = useState(null);
  const [status, setStatus]     = useState("idle"); // idle | uploading | registering | done | error
  const [txHash, setTxHash]     = useState("");
  const [ipfsCid, setIpfsCid]   = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleFile(e) {
    const f = e.target.files[0];
    if (f && f.type !== "application/pdf") {
      setErrorMsg("Only PDF files are allowed for lab certificates.");
      return;
    }
    setErrorMsg("");
    setFile(f || null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setTxHash("");
    setIpfsCid("");

    // ── Validation ──────────────────────────────
    if (!form.batchId.trim())          return setErrorMsg("Batch ID is required.");
    if (!form.productName.trim())      return setErrorMsg("Product name is required.");
    if (!form.manufacturerName.trim()) return setErrorMsg("Manufacturer name is required.");
    if (!form.mfgDate)                 return setErrorMsg("Manufacturing date is required.");
    if (!form.expiryDate)              return setErrorMsg("Expiry date is required.");
    if (new Date(form.expiryDate) <= new Date(form.mfgDate))
      return setErrorMsg("Expiry date must be after manufacturing date.");

    try {
      // ── Step 1: Upload PDF to IPFS ────────────
      let cid = "";
      if (file) {
        setStatus("uploading");
        cid = await uploadFileToIPFS(file, form.batchId);
        setIpfsCid(cid);
      }

      // ── Step 2: Register on blockchain ───────
      setStatus("registering");
      const contract     = await getWriteContract();
      const gasOverrides = await getGasOverrides(); // ✅ Amoy gas fix

      const mfgTimestamp    = dateToTimestamp(form.mfgDate);
      const expiryTimestamp = dateToTimestamp(form.expiryDate);

      const tx = await contract.registerBatch(
        form.batchId.trim(),
        form.productName.trim(),
        form.chemicalGrade.trim(),
        form.manufacturerName.trim(),
        form.plantLocation.trim(),
        mfgTimestamp,
        expiryTimestamp,
        cid,
        gasOverrides  // ✅ passes 30 Gwei gas tip — required by Polygon Amoy
      );

      await tx.wait(); // Wait for block confirmation
      setTxHash(tx.hash);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      if (err.message.includes("MetaMask not installed")) {
        setErrorMsg("MetaMask not found. Install it from https://metamask.io");
      } else if (err.message.includes("already registered")) {
        setErrorMsg(`Batch ID "${form.batchId}" is already registered on the blockchain.`);
      } else if (err.message.includes("user rejected")) {
        setErrorMsg("Transaction was rejected in MetaMask.");
      } else if (err.message.includes("insufficient funds")) {
        setErrorMsg("Insufficient POL for gas. Get test POL from https://faucet.polygon.technology/");
      } else if (err.message.includes("Contract address not set")) {
        setErrorMsg("Contract address missing. Add NEXT_PUBLIC_CONTRACT_ADDRESS to .env.local");
      } else if (err.message.includes("gas price below minimum")) {
        setErrorMsg("Gas price too low for Amoy network. Please try again — the gas fix should handle this automatically.");
      } else {
        setErrorMsg(err.message);
      }
    }
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setFile(null);
    setStatus("idle");
    setTxHash("");
    setIpfsCid("");
    setErrorMsg("");
  }

  const isLoading = status === "uploading" || status === "registering";

  return (
    <Layout title="Register Batch">
      <h1 className="page-title">📋 Register Fertilizer Batch</h1>
      <p className="page-subtitle">
        Manufacturers: permanently record your batch on the Polygon Amoy blockchain.
      </p>

      {/* ── Success State ── */}
      {status === "done" && (
        <div className="success-panel card">
          <div className="success-icon">✅</div>
          <h2>Batch Successfully Registered!</h2>
          <p>Your batch <strong>{form.batchId}</strong> is now permanently on the blockchain.</p>

          <div className="success-details">
            <div className="detail-row">
              <span className="detail-label">Transaction Hash</span>
              <a href={getTxExplorerUrl(txHash)} target="_blank" rel="noreferrer" className="detail-link">
                {txHash.slice(0, 20)}…{txHash.slice(-10)}
              </a>
            </div>
            {ipfsCid && (
              <div className="detail-row">
                <span className="detail-label">IPFS CID (Lab Certificate)</span>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${ipfsCid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="detail-link"
                >
                  {ipfsCid.slice(0, 20)}…
                </a>
              </div>
            )}
          </div>

          <div className="success-actions">
            <Link href={`/qrcode?batchId=${encodeURIComponent(form.batchId)}`} className="btn btn-primary">
              📱 Generate QR Code
            </Link>
            <button onClick={handleReset} className="btn btn-secondary">
              Register Another Batch
            </button>
          </div>
        </div>
      )}

      {/* ── Form ── */}
      {status !== "done" && (
        <form onSubmit={handleSubmit} className="card">
          {errorMsg && <div className="alert alert-error" style={{ marginBottom: "1rem" }}>{errorMsg}</div>}

          {/* Progress indicator */}
          {isLoading && (
            <div className="alert alert-info" style={{ marginBottom: "1rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <span className="spinner" />
              {status === "uploading"
                ? "Uploading lab certificate to IPFS…"
                : "Sending transaction to blockchain… confirm in MetaMask"}
            </div>
          )}

          <div className="form-grid form-grid-2">
            {/* Batch ID */}
            <div className="form-group">
              <label className="form-label">Batch ID *</label>
              <input
                name="batchId"
                value={form.batchId}
                onChange={handleChange}
                placeholder="e.g. IFFCO-UREA-2026-0001"
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            {/* Product Name */}
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                name="productName"
                value={form.productName}
                onChange={handleChange}
                placeholder="e.g. Urea (46% Nitrogen)"
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            {/* Chemical Grade */}
            <div className="form-group">
              <label className="form-label">Chemical Grade</label>
              <input
                name="chemicalGrade"
                value={form.chemicalGrade}
                onChange={handleChange}
                placeholder="e.g. 46% N, 18-46-0"
                className="form-input"
                disabled={isLoading}
              />
            </div>

            {/* Manufacturer */}
            <div className="form-group">
              <label className="form-label">Manufacturer Name *</label>
              <input
                name="manufacturerName"
                value={form.manufacturerName}
                onChange={handleChange}
                placeholder="e.g. IFFCO"
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            {/* Plant Location */}
            <div className="form-group">
              <label className="form-label">Plant Location</label>
              <input
                name="plantLocation"
                value={form.plantLocation}
                onChange={handleChange}
                placeholder="e.g. Phulpur, Uttar Pradesh"
                className="form-input"
                disabled={isLoading}
              />
            </div>

            {/* Mfg Date */}
            <div className="form-group">
              <label className="form-label">Manufacturing Date *</label>
              <input
                type="date"
                name="mfgDate"
                value={form.mfgDate}
                onChange={handleChange}
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            {/* Expiry Date */}
            <div className="form-group">
              <label className="form-label">Expiry Date *</label>
              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            {/* Lab Certificate */}
            <div className="form-group">
              <label className="form-label">Lab Certificate (PDF)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFile}
                className="form-input"
                disabled={isLoading}
              />
              {file && (
                <span style={{ fontSize: "0.75rem", color: "#4ade80" }}>
                  ✅ {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </span>
              )}
              <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                Optional — uploaded to IPFS, CID stored on blockchain
              </span>
            </div>
          </div>

          {/* Gas notice */}
          <div className="alert alert-warning" style={{ marginTop: "1.25rem", marginBottom: "1.25rem" }}>
            ⛽ This transaction requires a small amount of POL for gas (~0.001 POL on Amoy).
            Get free test POL from{" "}
            <a href="https://faucet.polygon.technology/" target="_blank" rel="noreferrer" style={{ color: "#fcd34d" }}>
              faucet.polygon.technology
            </a>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isLoading}>
            {isLoading ? <><span className="spinner" /> Processing…</> : "🔗 Register on Blockchain"}
          </button>
        </form>
      )}

      <style jsx>{`
        .success-panel {
          text-align: center;
          padding: 2.5rem;
          border-color: #166534;
          background: linear-gradient(135deg, #052e16 0%, #1e2433 100%);
        }
        .success-icon { font-size: 3rem; margin-bottom: 0.75rem; }
        .success-panel h2 { font-size: 1.5rem; font-weight: 800; margin-bottom: 0.5rem; color: #4ade80; }
        .success-panel > p { color: #94a3b8; margin-bottom: 1.5rem; }
        .success-details {
          background: #0d1117;
          border: 1px solid #2d3748;
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1.5rem;
          text-align: left;
        }
        .detail-row {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          padding: 0.5rem 0;
          border-bottom: 1px solid #1e2433;
        }
        .detail-row:last-child { border-bottom: none; }
        .detail-label { font-size: 0.72rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .detail-link { color: #60a5fa; font-size: 0.85rem; word-break: break-all; }
        .success-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
      `}</style>
    </Layout>
  );
}